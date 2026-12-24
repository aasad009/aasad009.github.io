/* Only fetch the bundled same-origin inference modules. Media stays local. */
globalThis.AtlasVideoPython = async function(settings,path='/assets/atlas/v1/'){
  const {metric,opacity=.68,E=1000,nu=.3,limit,stabilize=false,fps=20,step=8}=settings;
  if(!['speed','acceleration','principal','minor','shear','divergence','rotation','confidence','vm'].includes(metric)||
      ![opacity,E,nu,limit,fps,step].every(Number.isFinite)||opacity<0||opacity>1||E<=0||nu<=-1||nu>=.5||
      limit<=0||typeof stabilize!=='boolean'||fps<=0||fps>120||!Number.isInteger(step)||step<3||step>64)
    throw Error('Invalid video export settings');
  const config={metric,opacity,E,nu,limit,stabilize,fps,step};
  const modules=await Promise.all(['flow.js','field_model.js'].map(async name=>{
    const resp=await fetch(path.replace(/\/?$/,'/')+name,{mode:'same-origin',redirect:'error'});
    if(!resp.ok)throw Error('Missing '+name);
    const source=await resp.text();
    if(!source.includes(name==='flow.js'?'AtlasFlow':'AtlasField')||/^\s*</.test(source))
      throw Error('Unexpected '+name);
    return source;
  }));
  const worker=modules.join('\n;\n')+String.raw`
;(async function(){
  const [w,h,step,fps]=process.argv.slice(2).map(Number);
  const flow=globalThis.AtlasFlow.create(w,h,step);
  const n=w*h*4;
  let pos=0,index=0,rgba=new Uint8Array(n);
  for await(const chunk of process.stdin){
    for(let j=0;j<chunk.length;){
      const count=Math.min(n-pos,chunk.length-j);
      rgba.set(chunk.subarray(j,j+count),pos);pos+=count;j+=count;
      if(pos!==n)continue;
      const r=flow.push(rgba,index++/fps)||{points:[],valid:0,total:0};
      if(r.points.length)globalThis.AtlasField.apply(r,step,rgba,w,h);
      process.stdout.write(JSON.stringify(r)+'\n');
      rgba=new Uint8Array(n);pos=0;
    }
  }
  if(pos)throw Error('Incomplete RGBA frame');
})().catch(e=>{console.error(e.message);process.exit(1)});
`;
  const bytes=new TextEncoder().encode(worker);
  let bin='';
  for(let j=0;j<bytes.length;j+=8192)bin+=String.fromCharCode(...bytes.subarray(j,j+8192));
  return `#!/usr/bin/env python3
"""Local video overlay. See video_export.txt. Use a trusted atlas export only.
python overlay.py input.webm output.mp4 --jsonl data.jsonl
Requires Python 3.10+, NumPy, Pillow, FFmpeg, FFprobe and Node.js 18+.
"""
import argparse, base64, json, math, os, subprocess as sp
from contextlib import ExitStack
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SETTINGS = json.loads('${JSON.stringify(config)}')
LABELS = {
    "speed": ("Apparent speed","px/s"), "acceleration": ("Apparent acceleration","px/s^2"),
    "principal": ("Inter-frame major principal strain","%"),
    "minor": ("Inter-frame minor principal strain","%"),
    "shear": ("Inter-frame shear","%"), "divergence": ("Inter-frame dilation","%"),
    "rotation": ("Inter-frame rotation","deg"), "confidence": ("Match confidence","%"),
    "vm": ("Inter-frame von Mises proxy","MPa")}
SIGNED={"principal","minor","divergence","rotation"}
SEQ=[[37,44,130],[20,143,242],[15,210,185],[249,224,68],[242,62,30]]
DIV=[[38,84,224],[74,184,251],[242,241,237],[255,159,63],[214,33,42]]


def value(p, r, s, scale):
    """Map one tracked sample to display units. Missing samples remain null."""
    m=s["metric"]
    if m=="vm":
        x,y,z=(p.get(k) for k in ("exx","eyy","exy"))
        if None in (x,y,z):return None
        nu=s["nu"]
        k=s["E"]/(1-nu*nu)
        sx,sy,tau=k*(x+nu*y),k*(y+nu*x),k*(1-nu)*z
        return math.sqrt(sx*sx-sx*sy+sy*sy+3*tau*tau)
    if m=="speed" and s["stabilize"]:
        dt=r.get("dt")
        if not dt or dt<=0 or None in (p.get("u"),p.get("v"),r.get("camera_u"),r.get("camera_v")):
            return None
        return scale*math.hypot(p["u"]-r["camera_u"],p["v"]-r["camera_v"])/dt
    n=p.get("q" if m=="confidence" else m)
    if n is None:return None
    if m in ("speed","acceleration"):return scale*n
    if m=="rotation":return math.degrees(n)
    return 100*n


def solve(video, output, jsonl=None):
    """Process a local video, retaining a bounded number of frames at once."""
    s=SETTINGS.copy()
    video,output=Path(video).resolve(strict=True),Path(output).absolute()
    if not video.is_file() or output.suffix.lower()!=".mp4":
        raise ValueError("Expected a local video file and a new .mp4 destination")
    if os.path.lexists(output) or (jsonl and (os.path.lexists(jsonl) or Path(jsonl).absolute()==output)):
        raise FileExistsError("Choose fresh output paths")
    source=["-v","error","-protocol_whitelist","file","-format_whitelist",
            "matroska,webm,mov,mp4,m4a,3gp,3g2,mj2,avi","-i",str(video)]
    probe=json.loads(sp.check_output(["ffprobe",*source,"-select_streams","v:0",
        "-show_entries","stream=width,height:stream_side_data=rotation","-of","json"],timeout=45))
    if not probe["streams"]:raise ValueError("No video stream")
    stream=probe["streams"][0]
    W,H=stream["width"],stream["height"]
    if any(abs(d.get("rotation",0))%180==90 for d in stream.get("side_data_list",[])):
        W,H=H,W
    scale=max(1,max(W,H)/320)
    w,h=round(W/scale),round(H/scale)
    if min(w,h)<32:raise ValueError("Video too small or narrow")
    resize=max(1,max(W,H)/1920)
    vw,vh=(2*round(v/resize/2) for v in (W,H))
    cw=max(560,vw)
    fps,step,m=s["fps"],s["step"],s["metric"]
    label,unit=LABELS[m]
    if m=="speed" and s["stabilize"]:label+=" (camera corrected)"
    hi=s["limit"]
    lo=-hi if m in SIGNED else 0
    palette=np.array(DIV if m in SIGNED else SEQ)
    lut=np.stack([np.interp(np.linspace(0,4,256),np.arange(5),c) for c in palette.T],axis=1).astype(np.uint8)
    font=ImageFont.load_default(size=15)
    bar=Image.fromarray(lut[None]).resize((180,10))
    header=dict(settings=s,original_wh=[W,H],tracking_wh=[w,h],pixel_scale=scale,
                label=label,unit=unit,limits=[lo,hi],notice="Provisional 2D estimate. No clinical or safety inference.")
    with TemporaryDirectory(prefix="atlas-video-") as folder, ExitStack() as stack:
        def launch(cmd,**kwargs):
            child=sp.Popen(cmd,**kwargs)
            def cleanup():
                if child.poll() is None:child.kill()
                child.wait()
                for f in (child.stdin,child.stdout):
                    if f:f.close()
            stack.callback(cleanup)
            return child
        worker=Path(folder)/"worker.cjs"
        worker.write_bytes(base64.b64decode(MODULES))
        env={k:v for k,v in os.environ.items() if k.upper() not in ("NODE_OPTIONS","NODE_PATH")}
        js=launch(["node",str(worker),str(w),str(h),str(step),str(fps)],
                  stdin=sp.PIPE,stdout=sp.PIPE,env=env)
        read=launch(["ffmpeg","-nostdin",*source,"-map","0:v:0","-vf",
                     f"fps={fps},scale={vw}:{vh}:flags=bilinear","-pix_fmt","rgb24",
                     "-f","rawvideo","pipe:1"],stdout=sp.PIPE)
        data=stack.enter_context(open(jsonl,"x",encoding="utf8")) if jsonl else None
        if data:data.write(json.dumps(header)+"\\n")
        write=launch(["ffmpeg","-v","error","-nostdin","-n","-f","rawvideo",
                      "-pix_fmt","rgb24","-s",f"{cw}x{vh+64}","-r",str(fps),"-i","pipe:0",
                      "-an","-c:v","libx264","-threads","2","-preset","veryfast","-crf","18",
                      "-pix_fmt","yuv420p","-movflags","+faststart",str(output)],stdin=sp.PIPE)
        index=0
        while True:
            buf=read.stdout.read(vw*vh*3)
            if not buf:break
            frame=Image.frombytes("RGB",(vw,vh),buf)
            small=frame.resize((w,h),Image.Resampling.BILINEAR).convert("RGBA")
            js.stdin.write(small.tobytes())
            js.stdin.flush()
            line=js.stdout.readline()
            if not line:raise RuntimeError("Tracking worker stopped")
            r=json.loads(line)
            # One RGBA pixel per tracking node. The transparent rim prevents edge extrapolation.
            pad=4
            layer=Image.new("RGBA",(r["nx"]+2*pad,r["ny"]+2*pad))
            left,top=r["left"],r["top"]
            valid=0
            for point in r["points"]:
                v=value(point,r,s,scale)
                if v is None or not math.isfinite(v):
                    point["display"]=None
                    continue
                point["display"]=v
                valid+=1
                j=round(255*max(0,min(1,(v-lo)/(hi-lo))))
                x=pad+round((point["x"]-left)/step)
                y=pad+round((point["y"]-top)/step)
                layer.putpixel((x,y),(*map(int,lut[j]),round(255*s["opacity"])))
            if valid:
                # Align pixel centers. Interpolate premultiplied colors and support together.
                x0=pad+.5-(left+.5)/step
                y0=pad+.5-(top+.5)/step
                crop=(x0,y0,x0+w/step,y0+h/step)
                layer=layer.convert("RGBa").resize((vw,vh),Image.Resampling.BILINEAR,box=crop).convert("RGBA")
                frame.paste(layer,(0,0),layer)
            result=Image.new("RGB",(cw,vh+64),"#091525")
            result.paste(frame,((cw-vw)//2,0))
            g=ImageDraw.Draw(result)
            g.text((14,vh+8),f"Provisional | {label} ({unit})",font=font,fill="white")
            g.text((cw-14,vh+8),f"{index/fps:.2f} s",font=font,anchor="ra",fill="white")
            g.text((70,vh+35),f"{lo:g}",font=font,anchor="ra",fill="#ceddeb")
            result.paste(bar,(78,vh+39))
            g.text((266,vh+35),f"{hi:g}",font=font,fill="#ceddeb")
            g.text((cw-14,vh+35),f"{valid} samples" if valid else "No estimate",
                   font=font,anchor="ra",fill="#ceddeb")
            write.stdin.write(result.tobytes())
            if data:
                data.write(json.dumps(dict(r,frame=index,time_s=index/fps,display_count=valid),
                                      allow_nan=False,separators=(",",":"))+"\\n")
            index+=1
        js.stdin.close()
        write.stdin.close()
        if read.wait() or write.wait() or js.wait() or not index:
            raise RuntimeError("Empty input or video processing failed")
    return dict(header,frames=index)


# Embedded flow.js, field_model.js and a streaming Node adapter.
MODULES=b"""
${btoa(bin).match(/.{1,96}/g).join('\n')}
"""

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video")
    parser.add_argument("output")
    parser.add_argument("--jsonl")
    args=parser.parse_args()
    try:
        print(json.dumps(solve(args.video,args.output,args.jsonl)))
    except (ValueError,OSError,RuntimeError,sp.SubprocessError) as error:
        parser.error(str(error))
`;
};
