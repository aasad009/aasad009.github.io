"""Render the uniform cantilever benchmark in beam.webm. Requires NumPy and ffmpeg."""
from pathlib import Path
import numpy as np
import subprocess

WIDTH, HEIGHT, N = 640, 240, 60
X0, Y0, LENGTH, HALF = 64, 120, 512, 20


def loads(n):
    s = min(1.,max(0.,(n-5)/54))
    return 60*np.sin(2*np.pi*s), -13*np.sin(4*np.pi*s)


def deflection(n,t):
    D,M = loads(n)
    return .5*D*t*t*(3-t)+M*t*t


def top_strain(n,t):
    D,M = loads(n)
    return HALF/LENGTH**2*(3*D*(1-t)+2*M)


def frame(n):
    # Integrate vertical occupancy analytically at eight horizontal subpixel samples.
    x = np.arange(LENGTH)
    y = np.arange(HEIGHT)[:,None]
    acc = np.zeros((HEIGHT,LENGTH))
    for i in range(8):
        c = Y0+deflection(n,(x+(i+.5)/8)/LENGTH)
        acc += np.clip(np.minimum(y+1,c+HALF)-np.maximum(y,c-HALF),0.,1.)
    gray = np.full((HEIGHT,WIDTH),14,dtype='uint8')
    gray[:,X0:X0+LENGTH] = (14+202*acc/8).round().astype('uint8')
    return gray


if __name__=='__main__':
    cmd = ['ffmpeg','-v','error','-n','-f','rawvideo','-pix_fmt','gray','-s','640x240',
           '-framerate','24','-i','pipe:0','-an','-vf','scale=in_range=full:out_range=tv,format=yuv420p',
           '-c:v','libvpx-vp9','-lossless','1','-row-mt','1','-deadline','good','-cpu-used','4',
           'beam.webm']
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as encoder:
        for n in range(N):
            encoder.stdin.write(frame(n).tobytes())
    if encoder.returncode:
        raise SystemExit(encoder.returncode)
