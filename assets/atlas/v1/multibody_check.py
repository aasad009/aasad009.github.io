"""Compare tracked motions to exact projected material-point displacements.

Run python -B multibody_check.py next to the shipped clip and JS solvers.
This reads the compressed video, without generating any files.
"""
import json
import math
from pathlib import Path
import subprocess

import numpy as np
from multibody import C, S, W, H, FPS, pose

ROOT = Path(__file__).resolve().parent
SCALE, STEP, FRAMES = 3, 8, FPS * 6
WORKER = """
const fs = require('node:fs');
const {create} = require('./flow.js');
require('./field_model.js');
const [w,h,step,n,fps] = process.argv.slice(1).map(Number);
const bytes = fs.readFileSync(0), stride = w*h*4;
if(bytes.length !== n*stride) throw Error('Unexpected frame count');
const tracker = create(w,h,step);
for(let j=0;j<n;j++){
    const rgba = bytes.subarray(j*stride,(j+1)*stride);
    const r = tracker.push(rgba,j/fps);
    AtlasField.apply(r,step,rgba,w,h);
    const points = r.points.map(({x,y,u,v})=>[x,y,u,v]);
    process.stdout.write(JSON.stringify([r.left,r.top,r.nx,r.ny,points])+'\\n');
}
"""


def tracks():
    w, h = W // SCALE, H // SCALE
    data = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-nostdin', '-i', 'multibody.mp4',
        '-vf', f'scale={w}:{h}:flags=bilinear', '-f', 'rawvideo',
        '-pix_fmt', 'rgba', '-'], cwd=ROOT)
    result = subprocess.check_output([
        'node', '-e', WORKER, *map(str, (w, h, STEP, FRAMES, FPS))],
        input=data, cwd=ROOT)
    return [json.loads(line) for line in result.splitlines()]


def truth(X, Y, now, previous):
    """Inverse-project a current source-pixel center and undo the material spin."""
    cx, base, _, z, a, h, spin, *_ = now
    px, pbase, _, pz, pa, ph, pspin, *_ = previous
    x, y = X-cx, base-C*z-Y
    if math.hypot(x/a, y/math.hypot(C*h, S*a)) >= .8:
        return None
    # Front intersection of the orthographic camera ray and current spheroid.
    A = C*C/a**2 + S*S/h**2
    B = y*S*C*(1/h**2-1/a**2)
    D = (x/a)**2 + y*y*(S*S/a**2+C*C/h**2)-1
    k = (math.sqrt(B*B-A*D)-B)/A
    u, v, w = x/a, (k*C-y*S)/a, (k*S+y*C)/h
    # The fixed tilt of the texture cancels between poses.
    c, s = math.cos(spin-pspin), math.sin(spin-pspin)
    pu, pw = c*u-s*w, s*u+c*w
    if z+h*w < 0 or pz+ph*pw < 0 or C*v/pa+S*pw/ph <= 0:
        return None
    return X-(px+pa*pu), Y-(pbase-C*(pz+ph*pw)+S*pa*v)


def main():
    rows = tracks()
    for body, name in enumerate(('Ochre', 'Teal')):
        errors, eligible, pairs = [], 0, 0
        for j, (left, top, nx, ny, points) in enumerate(rows[1:], 1):
            now, prev = pose(body, j/FPS), pose(body, (j-1)/FPS)
            accepted = {(x,y): (u*SCALE, v*SCALE) for x,y,u,v in points}
            before = len(errors)
            for y in range(top, top+ny*STEP, STEP):
                for x in range(left, left+nx*STEP, STEP):
                    ref = truth((x+.5)*SCALE, (y+.5)*SCALE, now, prev)
                    if ref is None:
                        continue
                    eligible += 1
                    if (x,y) in accepted:
                        u,v = accepted[x,y]
                        vector = math.hypot(u-ref[0], v-ref[1])
                        speed = FPS*abs(math.hypot(u,v)-math.hypot(*ref))
                        errors.append((vector, speed))
            pairs += len(errors) > before
        if not errors:
            raise RuntimeError(f'No accepted {name} tracks')
        print(f'{name}    {len(errors)}/{eligible} eligible tracks    {pairs}/{FRAMES-1} pairs')
        for values, label in zip(np.array(errors).T, ('vector px/frame', 'speed px/s')):
            q = np.percentile(values, [50,90,100])
            print(f'  {label}    median {q[0]:.4f}    P90 {q[1]:.4f}    max {q[2]:.4f}')


if __name__ == '__main__':
    main()
