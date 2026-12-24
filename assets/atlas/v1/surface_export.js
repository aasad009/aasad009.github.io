// Assemble the reviewed settings and mask separately from trusted local solver code.
window.AtlasSurfacePython = async function(settings,mask,path='/assets/atlas/v1/') {
  const {w,h,E_MPa:E,E_range_MPa:range,nu,patch,benchmark,beam=false}=settings;
  if (![w,h].every(n=>Number.isInteger(n)&&n>=19&&n<=1200) || w*h>400000 ||
      typeof beam!=='boolean'|| !Number.isFinite(E)||E<=0||
      (!beam&&(!Number.isFinite(nu)||nu<=-1||nu>=.5))||
      !Array.isArray(range)||range.length!==2||!range.every(Number.isFinite)||
      range[0]<=0||range[0]>E||range[1]<E||
      typeof patch!=='boolean'||typeof benchmark!=='boolean'||(beam&&(patch||benchmark))) throw Error('Invalid surface settings');
  if (!beam&&(!(mask instanceof Uint8Array)||mask.length!==w*h||!mask.some(Boolean))) throw Error('Select a reference mask');
  // The beam model sees the whole frame. Preserve aspect ratio when increasing resolution.
  const scale=beam?Math.max(1,320/w,120/h):1;
  const meta={w:Math.round(w*scale),h:Math.round(h*scale),E_MPa:E,E_range_MPa:[...range],patch,benchmark};
  if(beam) {
    if(meta.w*meta.h>400000)throw Error('Unexpected beam aspect ratio');
    meta.beam=true;
  } else meta.nu=nu;
  const encoded = bytes => {
    let binary='';
    for(let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(binary).match(/.{1,96}/g).join('\n');
  };
  const packed=beam?null:new Uint8Array(Math.ceil(mask.length/8));
  if(!beam) mask.forEach((v,i)=>{if(v)packed[i>>3]|=1<<(i%8)});
  const files=beam?['beam_weights.js','beam.js','movie.js']:['dic.js','transformer.js','patch.js','movie.js'];
  const scripts=await Promise.all(files.map(async name=>{
    const res=await fetch(path.replace(/\/?$/,'/')+name,{mode:'same-origin',redirect:'error'});
    if(!res.ok) throw Error('Cannot load '+name);
    const text=await res.text();
    if (!text.includes('Atlas')||/^\s*</.test(text))throw Error('Invalid '+name);
    return text;
  }));
  const worker=scripts.join('\n;\n')+`
const fs=require('node:fs');
const {settings,indices,times}=JSON.parse(fs.readFileSync('params.json','utf8'));
const pixels=settings.w*settings.h;
const mask=settings.beam?null:new Uint8Array(fs.readFileSync('mask.bin'));
const bytes=fs.readFileSync(0);
if(bytes.length!==indices.length*pixels*4) throw Error('Unexpected frame count');
const frames=indices.map((_,j)=>({time:times[j],data:{data:bytes.subarray(j*pixels*4,(j+1)*pixels*4)}}));
const results=frames.map((f,i)=>({frame:indices[i],...AtlasMovie.evaluate(frames[0],f,mask,settings)}));
process.stdout.write(JSON.stringify(results));
`;
  return `#!/usr/bin/env python3
"""Offline surface inference. Python 3.10+, Node.js 18+, FFmpeg and FFprobe.
${beam?'Use an initially straight bright left-clamped cantilever in a dark 8:3 frame.':'Run with a local video matching the exported first-frame mask.'}
Example: python surface.py ${beam?'beam':'coupon'}.webm > fields.json
Only trust exports generated from a reviewed local atlas installation.
"""

import argparse
import base64
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

SETTINGS = json.loads('${JSON.stringify(meta)}')
LIMITATIONS = (
    "${beam?'Illustrative axial bending stress proxy for a fixed camera and the specified cantilever geometry only.':'Surface estimate only. Assumes a fixed camera, a flat textured specimen and a valid reference mask.'} "
    "The modulus range excludes tracking and model uncertainty. Synthetic transformer results "
    "are experimental. No internal stress, clinical or safety interpretation."
)


def solve(path_to_video):
    """Return settings and up to 13 frame records, each relative to frame zero."""
    path = Path(path_to_video).resolve(strict=True)
    if not path.is_file():
        raise ValueError("A local regular video file is required")
    w, h = SETTINGS["w"], SETTINGS["h"]
    # Restrict demuxers to common local video containers. No shell or network protocols.
    source = ["-v", "error", "-protocol_whitelist", "file",
              "-format_whitelist", "matroska,webm,mov,mp4,m4a,3gp,3g2,mj2,avi", "-i", str(path)]
    times = json.loads(subprocess.check_output(
        ["ffprobe", *source, "-select_streams", "v:0", "-show_entries",
         "frame=best_effort_timestamp_time", "-of", "json"], timeout=120))["frames"]
    if len(times) < 2:
        raise ValueError("At least two decoded frames are required")
    count = min(13,len(times))
    indices = [round(j*(len(times)-1)/(count-1)) for j in range(count)]
    t0 = float(times[0]["best_effort_timestamp_time"])
    stamps = [float(times[i]["best_effort_timestamp_time"])-t0 for i in indices]
    selection = "+".join(f"eq(n\\\\,{i})" for i in indices)
    video_filter = f"select={selection},scale={w}:{h}:flags=bilinear"
    pixels = subprocess.check_output(
        ["ffmpeg", "-nostdin", *source, "-map", "0:v:0", "-vf", video_filter,
         "-vsync", "0", "-frames:v", str(count), "-pix_fmt", "rgba", "-f", "rawvideo", "pipe:1"],
        timeout=180)
    if len(pixels)!=count*w*h*4:
        raise ValueError("Decoder returned unexpected frame count")
    params=dict(settings=SETTINGS, indices=indices, times=stamps)
    with TemporaryDirectory(prefix="atlas-surface-") as temp:
        root=Path(temp)
        (root/"params.json").write_text(json.dumps(params,allow_nan=False),encoding="utf8")
        if MASK is not None:
            packed=base64.b64decode(MASK)
            (root/"mask.bin").write_bytes(bytes((packed[i//8]>>(i%8)) & 1 for i in range(w*h)))
        (root/"worker.cjs").write_bytes(base64.b64decode(WORKER))
        env={k:v for k,v in os.environ.items() if k.upper() not in ("NODE_OPTIONS","NODE_PATH")}
        frames=json.loads(subprocess.check_output(
            ["node","worker.cjs"],cwd=root,input=pixels,env=env,timeout=240))
    return dict(settings=SETTINGS, frames=frames, limitations=LIMITATIONS,
                quantity="${beam?'axial bending stress proxy':patch?'axial stress proxy':'maximum in-plane principal stress'}")


# Embedded ${files.join(', ')} and the Node adapter.
MASK = ${beam?'None':'b"""\n'+encoded(packed)+'\n"""'}
WORKER = b"""
${encoded(new TextEncoder().encode(worker))}
"""

if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video",type=Path)
    args=parser.parse_args()
    try:
        print(json.dumps(solve(args.video),allow_nan=False,separators=(",",":")))
    except (ValueError,KeyError,OSError,subprocess.SubprocessError) as err:
        parser.error(str(err))
`;
};
