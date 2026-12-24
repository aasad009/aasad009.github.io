"""Offline plane-stress example for image masks. Requires NumPy and SciPy.
Run python solid.py [case.json] [--out NEW_FOLDER]. The exported script embeds CASE.
Use only verified inputs. A projected silhouette cannot establish 3D anatomy,
material, hidden structure or load. Review solid_python.txt for limitations.
"""
import argparse
import base64
import csv
import json
import math
from pathlib import Path
import struct
import warnings

import numpy as np
from scipy.ndimage import label
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve, MatrixRankWarning

# In an exported script this is JSON data, never executable source.
_CASE_B64 = ""
CASE = json.loads(base64.b64decode(_CASE_B64)) if _CASE_B64 else None
SIDES = ("top", "right", "bottom", "left")


def _require(condition, reason):
    if not condition:
        raise ValueError(reason)


def _number(a):
    return type(a) in (int, float) and math.isfinite(a)


def _validate(p):
    _require(isinstance(p, dict), "Provide a case object")
    _require(all(type(p.get(k)) is int and 2 <= p[k] <= 80 for k in ("nx", "ny")),
             "nx and ny must be integers in [2,80]")
    nx, ny = p["nx"], p["ny"]
    seq = p.get("mask")
    _require(isinstance(seq, list) and len(seq) == nx * ny and
             all(type(x) is int and x in (0, 1) for x in seq), "Expected binary row-major mask")
    m = np.array(seq, dtype=bool).reshape(ny, nx)
    _require(label(m)[1] == 1, "Use one edge-connected component")
    a,b,c,d = m[:-1,:-1], m[:-1,1:], m[1:,:-1], m[1:,1:]
    _require(not ((a == d) & (b == c) & (a != b)).any(), "Point-only contact. Remesh the outline.")
    _require(p.get("mode") in ("force", "displacement"), "Invalid control mode")
    active = "force_N" if p["mode"] == "force" else "displacement_mm"
    for k in ("E_MPa", "thickness_mm", "dx_mm", active):
        _require(_number(p.get(k)) and p[k] > 0, f"Expected positive {k}")
    _require(_number(p.get("nu")) and -1 < p["nu"] < .5, "Expected -1 < nu < 0.5")
    _require(_number(p.get("angle_deg")), "Specify load angle in degrees")
    for k in ("support", "load"):
        xy = p.get(k+"_xy")
        if xy is None:
            _require(p.get(k) in SIDES, "Specify "+k+" side")
        else:
            _require(type(xy) is list and len(xy)==2 and all(_number(x) and 0<=x<=1 for x in xy),
                     "Invalid normalized "+k+" point")
    for name, key in (("E_MPa","E_range_MPa"),("thickness_mm","thickness_range_mm"),("force_N","force_range_N")):
        if key not in p or name == "force_N" and active != name:
            continue
        pair = p[key]
        _require(type(pair) is list and len(pair) == 2 and all(map(_number,pair)) and
                 pair[0] <= p[name] <= pair[1] and (pair[0]>=0 if name=="force_N" else pair[0]>0),
                 "Invalid "+key)
    return m


def _grid(m):
    ny, nx = m.shape
    yy, xx = np.nonzero(m)
    cell_ids = yy*nx + xx
    raw = (yy*(nx+1) + xx)[:,None] + [0, 1, nx+2, nx+1]
    used, reverse = np.unique(raw,return_inverse=True)
    corners = reverse.reshape(-1,4)
    nodes = np.column_stack((used%(nx+1), used//(nx+1))).astype(float)
    triangles = corners[:,[0,1,2,0,2,3]].reshape(-1,3)
    edges = []
    for idx, (y,x) in enumerate(zip(yy,xx)):
        for side, (j,i) in enumerate(((y-1,x),(y,x+1),(y+1,x),(y,x-1))):
            if 0<=i<nx and 0<=j<ny and m[j,i]:
                continue
            edges.append((idx, side, corners[idx,side], corners[idx,(side+1)%4]))
    return cell_ids, nodes, corners, triangles, np.array(edges, dtype=int)


def _patch(p, key, nodes, edges):
    size = np.array([p["nx"], p["ny"]])
    mid = nodes[edges[:,2:]].mean(1)
    xy = p.get(key+"_xy")
    if xy is not None:
        dist = np.linalg.norm(mid - np.array(xy)*size, axis=1)
        selected = dist <= dist.min()+max(1, .065*max(size))+1.e-10
    else:
        side = SIDES.index(p[key])
        score = mid[:,(side+1)%2] * (1 if side in (1,2) else -1)
        selected = (edges[:,1]==side) & (score >= score.max()-max(.25,.04*max(size))-1.e-10)
    chosen = edges[selected]
    _require(len(chosen), "Empty boundary condition")
    ids, n = np.unique(chosen[:,2:], return_counts=True)
    return ids, n/n.sum(), np.unique(chosen[:,0])


def _stiffness(p, nodes, tri):
    nu, E, t, h = (p[k] for k in ("nu","E_MPa","thickness_mm","dx_mm"))
    D = E/(1-nu*nu)*np.array([[1,nu,0],[nu,1,0],[0,0,(1-nu)/2]])
    xy = nodes[tri]
    # Signed double area is h**2 on the two counterclockwise local triangles.
    gradient = (xy[:,[1,2,0]]-xy[:,[2,0,1]])/h
    B = np.zeros((len(tri),3,6))
    B[:,0,::2] = B[:,2,1::2] = gradient[:,:,1]
    B[:,1,1::2] = B[:,2,::2] = -gradient[:,:,0]
    DB = D @ B
    elem = (.5*t*h*h)*(B.transpose(0,2,1) @ DB)
    dofs = (2*tri[:,:,None]+[0,1]).reshape(-1,6)
    rows = np.repeat(dofs,6,axis=1).ravel()
    cols = np.tile(dofs,(1,6)).ravel()
    K = coo_matrix((elem.ravel(),(rows,cols)),shape=(2*len(nodes),)*2).tocsr()
    return K, DB, dofs


def _solve(p, grid):
    ids,nodes,corners,tri,edges = grid
    support, _, sc = _patch(p, "support", nodes, edges)
    load, weights, lc = _patch(p, "load", nodes, edges)
    _require(not np.intersect1d(support,load).size,"Support overlaps the load patch")
    K,DB,dofs = _stiffness(p, nodes, tri)
    theta = math.radians(p["angle_deg"])
    direction = np.array([math.cos(theta),math.sin(theta)])
    free = np.ones(len(nodes),dtype=bool)
    free[support] = False
    U = np.zeros_like(nodes)
    F = np.zeros_like(nodes)
    if p["mode"] == "force":
        F[load] = p["force_N"] * weights[:,None] * direction
    else:
        U[load] = p["displacement_mm"] * direction
        free[load] = False
    sel = np.repeat(free,2)

    rhs = F.ravel() - K @ U.ravel()
    with warnings.catch_warnings():
        warnings.simplefilter("error", MatrixRankWarning)
        try:
            U.ravel()[sel] = spsolve(K[sel][:,sel],rhs[sel])
        except MatrixRankWarning as exc:
            raise ValueError("Singular system") from exc
    R = (K @ U.ravel()).reshape(-1,2) - F
    reaction = R[support].sum(0)
    magnitude = np.linalg.norm(reaction)
    residual = np.linalg.norm(R[free])/max(magnitude,1.e-30)
    _require(np.isfinite(U).all() and residual < 1.e-6, "Equilibrium check failed")
    sx,sy,txy = np.einsum("ijk,ik->ij",DB,U.ravel()[dofs]).T
    ex,ey,gxy = (sx-p["nu"]*sy)/p["E_MPa"], (sy-p["nu"]*sx)/p["E_MPa"], 2*(1+p["nu"])*txy/p["E_MPa"]
    max_strain = .5*np.max(np.abs(ex+ey)+np.hypot(ex-ey,gxy))
    vm = np.sqrt(sx**2 - sx*sy + sy**2 + 3*txy**2)
    stress = vm.reshape(-1,2).mean(1)
    ux,uy = U[corners].mean(1).T
    if p["mode"] == "force":
        f, t = p["force_N"], p["thickness_mm"]
        lo,hi = p.get("force_range_N",[f,f])
        a,b = p.get("thickness_range_mm",[t,t])
        coeff = np.array([lo*t/(f*b), hi*t/(f*a)])
    else:
        E = p["E_MPa"]
        coeff = np.array(p.get("E_range_MPa",[E,E]))/E
    def expand(values):
        full = np.zeros(len(p["mask"]))
        full[ids] = values
        return full.tolist()
    result = dict(stress_MPa=expand(stress), low_MPa=expand(stress*coeff[0]),
                  high_MPa=expand(stress*coeff[1]), ux_mm=expand(ux), uy_mm=expand(uy),
                  peak_MPa=float(stress.max()), peak_range_MPa=(stress.max()*coeff).tolist(),
                  work_displacement_mm=float(weights @ (U[load] @ direction)),
                  reaction_N=float(magnitude), support_vector_N=reaction.tolist(),
                  max_displacement_mm=float(np.linalg.norm(U,axis=1).max()),
                  residual=float(residual), support_cells=ids[sc].tolist(), load_cells=ids[lc].tolist(),
                  nodes=len(nodes), triangles=len(tri), case=p, max_abs_principal_strain=float(max_strain),
                  model="Homogeneous isotropic small-strain 2D plane stress. Two linear triangles per cell.",
                  limits="Static projection. Unknown depth and restraints. Scenario bounds are not probabilities. Check grid sensitivity near imposed boundaries and sharp corners.")
    return result, U, vm


def _surface(p, grid):
    _,nodes,_,tri,edges = grid
    xy = nodes*p["dx_mm"]
    n = len(xy)
    vb = np.column_stack((xy,np.zeros(n)))
    vertices = np.vstack((vb, vb+[0,0,p["thickness_mm"]]))
    a,b = edges[:,2:].T
    # Top, bottom and outward-facing side triangles, including internal holes.
    faces = np.vstack((tri+n,tri[:,::-1],np.column_stack((a,b,b+n)),np.column_stack((a,b+n,a+n))))
    owner = np.repeat(np.arange(len(tri)//2),2)
    return vertices,faces,np.concatenate([owner,owner,edges[:,0],edges[:,0]])


def _stl(path, vertices, faces):
    with path.open("xb") as f:
        f.write(struct.pack("<80sI",b"Projected object, uniform extrusion, mm. Atlas v1.",len(faces)))
        verts = vertices[faces]
        normal = np.cross(verts[:,1]-verts[:,0],verts[:,2]-verts[:,0])
        normal /= np.linalg.norm(normal,axis=1)[:,None]
        for vector,triangle in zip(normal,verts):
            f.write(struct.pack("<12fH",*vector,*triangle.ravel(),0))


def _dxf(path, nodes, edges):
    with path.open("x",encoding="ascii") as f:
        print("0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES",file=f)
        for _,_,u,v in edges:
            x,y = nodes[u]
            x1,y1 = nodes[v]
            print(f"0\nLINE\n8\nPROFILE\n10\n{x}\n20\n{y}\n30\n0\n11\n{x1}\n21\n{y1}\n31\n0",file=f)
        print("0\nENDSEC\n0\nEOF",file=f)


def _glb(path, vertices, faces, owner, ids, result):
    # Convert camera coordinates to a glTF right-handed y-up scene in metres.
    # Two sign flips preserve winding. Face attributes are flat, not averaged.
    pos = vertices[faces].reshape(-1,3) * [.001,-.001,-.001]
    pos = np.asarray(pos, dtype="<f4")
    cell = np.repeat(ids[owner],3)
    vm = np.asarray(result["stress_MPa"], dtype="<f4")[cell]
    f = vm/max(result["peak_MPa"],1.e-30)
    colors = np.array([[.01,.04,.14],[.01,.38,.52],[.08,.88,.56],[1,.73,.1],[.95,.07,.035]])
    rgb = np.column_stack([np.interp(f,np.linspace(0,1,len(ch)),ch) for ch in colors.T]).astype("<f4")
    boundary = np.isin(cell,result["support_cells"]).astype("<f4") + 2*np.isin(cell,result["load_cells"])
    chunks,views,accessors,attrs = [],[],[],{}
    for name,arr in (("POSITION",pos),("COLOR_0",rgb),("_ATLAS_CELL",cell.astype("<f4")),
                     ("_STRESS_MPA",vm),("_BOUNDARY",boundary.astype("<f4"))):
        idx = len(chunks)
        views.append(dict(buffer=0,byteOffset=sum(map(len,chunks)),byteLength=arr.nbytes,target=34962))
        chunks.append(arr.tobytes())
        attrs[name] = idx
        accessor = dict(bufferView=idx,componentType=5126,count=len(arr),type="VEC3" if arr.ndim==2 else "SCALAR")
        if name=="POSITION":
            accessor.update(min=arr.min(0).tolist(),max=arr.max(0).tolist())
        accessors.append(accessor)
    mesh = dict(name="Atlas projection",primitives=[dict(attributes=attrs,material=0,mode=4)],
                extras=dict(peak_MPa=result["peak_MPa"],boundary="0 interior, 1 support, 2 loaded"))
    buf = b"".join(chunks)
    mat = dict(name="von Mises stress",pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.85))
    scene = dict(asset=dict(version="2.0",generator="Human Mechanical Atlas"),
                 scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name="Stress in MPa")],
                 meshes=[mesh],buffers=[dict(byteLength=len(buf))],materials=[mat],
                 bufferViews=views,accessors=accessors)
    raw = json.dumps(scene,allow_nan=False,separators=(",",":")).encode("ascii")
    raw += b" "*(-len(raw)%4)
    with path.open("xb") as f:
        f.write(struct.pack("<4sII",b"glTF",2,28+len(raw)+len(buf)))
        f.write(struct.pack("<I4s",len(raw),b"JSON")+raw)
        f.write(struct.pack("<I4s",len(buf),b"BIN\x00")+buf)


def _export(folder, result, grid, U, vm):
    ids,nodes,corners,tri,edges = grid
    p = result["case"]
    xy = nodes*p["dx_mm"]
    vertices,faces,owner = _surface(p,grid)
    folder.mkdir(exist_ok=False)
    with (folder/"result.json").open("x",encoding="utf-8") as f:
        json.dump(result,f,allow_nan=False,indent=2)
    _stl(folder/"object.stl",vertices,faces)
    _dxf(folder/"profile.dxf",xy,edges)
    _glb(folder/"stress.glb",vertices,faces,owner,ids,result)
    support,load = map(set,(result["support_cells"],result["load_cells"]))
    with (folder/"cells.csv").open("x",newline="",encoding="utf-8") as f:
        writer = csv.writer(f)
        keys = ("ux_mm","uy_mm","stress_MPa","low_MPa","high_MPa")
        writer.writerow(["cell","column","row","x_mm","y_mm","support","load",*keys])
        for k,pt in zip(ids,xy[corners].mean(1)):
            writer.writerow([k,k%p["nx"],k//p["nx"],*pt,int(k in support),int(k in load),
                             *(result[n][k] for n in keys)])
    with (folder/"stress.vtk").open("x", encoding="ascii") as f:
        print("# vtk DataFile Version 3.0\nAtlas projected triangles in mm\nASCII\nDATASET UNSTRUCTURED_GRID",file=f)
        print("POINTS",len(xy),"double",file=f)
        for x,y in xy:
            print(x,y,0,file=f)
        print("CELLS",len(tri),4*len(tri),file=f)
        for t in tri:
            print(3,*t,file=f)
        print("CELL_TYPES",len(tri),file=f)
        f.write("5\n"*len(tri))
        print("POINT_DATA",len(U),"\nVECTORS displacement_mm double",file=f)
        for x,y in U:
            print(x,y,0,file=f)
        print("CELL_DATA",len(tri),file=f)
        for key,values in (("von_Mises_MPa",vm),("cell",np.repeat(ids,2)),
                           ("support",np.repeat(np.isin(ids,list(support)).astype(int),2)),
                           ("load",np.repeat(np.isin(ids,list(load)).astype(int),2))):
            print("SCALARS",key,"double 1\nLOOKUP_TABLE default",file=f)
            f.writelines(str(v)+"\n" for v in values)


def validate(case):
    """Check geometry and patches without simulation. All metadata is inert JSON."""
    _require(type(case) is dict, "Expected case object")
    _require(type(case.get("metadata",{})) is dict,"Expected metadata object")
    _require(len(json.dumps(case,allow_nan=False))<=2_000_000, "Case is too large")
    m = _validate(case)
    _, nodes, _, _, edges = _grid(m)
    a,b = (_patch(case,key,nodes,edges)[0] for key in ("support","load"))
    _require(not np.intersect1d(a,b).size, "Support overlaps the load patch")
    if case["mode"] == "displacement":
        _require(len(a)+len(b)<len(nodes), "No free nodes")
    return case


def solve(case=CASE, out=None):
    """Return arrays in image order. If out is set, create it and write exports."""
    validate(case)
    grid = _grid(np.array(case["mask"],bool).reshape(case["ny"],case["nx"]))
    with np.errstate(over="raise",invalid="raise",divide="raise"):
        result,U,vm = _solve(case,grid)
        json.dumps(result,allow_nan=False)
        if out is not None:
            _export(Path(out),result,grid,U,vm)
    return result


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("case_json",nargs="?",type=Path)
    cli.add_argument("--out",type=Path,help="New output folder")
    args=cli.parse_args()
    try:
        data = CASE
        if args.case_json is not None:
            _require(args.case_json.is_file(),"Pass a case JSON file")
            with args.case_json.open("rb") as f:
                payload = f.read(2_000_001)
            _require(len(payload)<=2_000_000,"Case exceeds 2 MB")
            data = json.loads(payload)
        if isinstance(data,dict) and "action" in data:
            _require(data.get("action")=="solve" and set(data)=={"action","case"}, "Expected a solve request")
            data=data["case"]
        if isinstance(data,dict) and "kind" in data:
            _require(data["kind"]=="plane_stress" and data.get("version")=="1.0" and
                     "parameters" in data, "Expected a plane_stress case v1.0")
            data=data["parameters"]
        solution = solve(data,args.out)
        print(json.dumps(solution,allow_nan=False))
    except (OSError, ValueError, TypeError, ArithmeticError, RecursionError) as e:
        cli.error(str(e))
