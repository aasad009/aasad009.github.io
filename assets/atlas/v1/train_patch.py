"""Original training code and model parameters CC0 1.0.
Train the speckle patch transformer on synthetic images. Uses PyTorch CPU, NumPy and FFmpeg."""
import json
import math
import subprocess
import time
from pathlib import Path

import torch
import torch.nn as nn
import torch.nn.functional as F
import numpy as np

torch.set_num_threads(2)
torch.set_num_interop_threads(1)
torch.manual_seed(86185)
ROOT = Path(__file__).resolve().parent
T0 = time.time()
R=27
W=55
Y,X=torch.meshgrid(torch.arange(-R,R+1),torch.arange(-R,R+1),indexing='ij')
patch_centers=torch.tensor([y*W+x for y in range(-12,13,4) for x in (-14,14)])+W*R+R
offsets=torch.tensor([y*W+x for y in range(-5,6) for x in range(-5,6)])
shifts=torch.tensor([y*W+x for y in range(-3,4) for x in range(-8,9)])
index=(patch_centers[:,None]+offsets)[...,None]+shifts
def features(a,b):
    n=len(a)
    left=a.flatten(1)[:,patch_centers[:,None]+offsets]
    left=F.normalize(left-left.mean(2,keepdim=True),dim=2)
    right=b.flatten(1)[:,index]
    right=right-right.mean(2,keepdim=True)
    corr=(left[...,None]*right).sum(2)/right.square().sum(2).sqrt().clamp_min(1e-6)
    q,t=corr.max(-1)
    j=t%17-8
    l=corr.gather(-1,(t-1).clamp(min=0).unsqueeze(-1)).squeeze(-1)
    r=corr.gather(-1,(t+1).clamp(max=118).unsqueeze(-1)).squeeze(-1)
    d=((r-l)/((2*q-l-r).clamp_min(.0001))*.5).clamp(-.5,.5)
    d[j.abs()>=8]=0
    z=(j+d).reshape(n,7,2)
    d=d.reshape(n,7,2)
    q=q.reshape(n,7,2)
    return torch.stack([z[:,:,1]-z[:,:,0],d[:,:,1],d[:,:,0],q[:,:,0]*3-2.6,q[:,:,1]*3-2.6,
                       torch.sin(d[:,:,1]*math.tau),torch.sin(d[:,:,0]*math.tau),z.mean(2)/7,
                       torch.linspace(-1,1,7).expand(n,7)],-1)

def synth(n):
    def rand(lo,hi):
        return (hi-lo)*torch.rand(n,1,1)+lo
    e=rand(-.045,.045)
    ey=rand(-.018,.018)
    dx=rand(-6.1,6.1)+rand(-.01,.01)*Y
    dy=rand(-2,2)+rand(-.01,.01)*X
    texture=(torch.rand(n,1,W,W)<rand(.12,.42)[:,None]).float()
    k=torch.tensor([1.,3.,4.,3.,1.])/12
    a=F.conv2d(texture,(k[:,None]*k)[None,None],padding=2)
    a=(a-a.mean((2,3),keepdim=True))/a.std((2,3),keepdim=True)
    a=a+rand(0,.65)[:,None]*(texture-.3)
    grid=torch.stack([(X-dx)/(1+e)/R,(Y-dy)/(1+ey)/R],-1)
    b=F.grid_sample(a,grid,mode='bicubic',padding_mode='reflection',align_corners=True)[:,0]
    a=a[:,0]+torch.randn_like(b)*rand(.01,.16)
    b=b*rand(.8,1.2)+rand(-.4,.4)+torch.randn_like(b)*rand(.01,.16)
    return features(a,b), e.reshape(-1)*28

class Attention(nn.Module):
    def __init__(self):
        super().__init__()
        self.embed=nn.Linear(9,16)
        self.qkv=nn.Linear(16,48)
        self.proj=nn.Linear(16,16)
        self.ff=nn.Linear(16,24)
        self.out=nn.Linear(24,1)
    def forward(self,x):
        h=self.embed(x)
        q,k,v=self.qkv(h).chunk(3,dim=-1)
        a=(q@k.transpose(-1,-2)/4).softmax(-1)
        h=h+self.proj(a@v)
        return self.out(torch.relu(self.ff(h))).mean(1)[:,0]

def coupon():
    def read(frame):
        cmd=['ffmpeg','-threads','1','-v','error','-i',str(ROOT/'coupon.webm'),'-vf',
             f'select=eq(n\\,{frame}),scale=360:200:flags=bilinear','-frames:v','1','-f','rawvideo','-pix_fmt','rgba','-']
        z=np.frombuffer(subprocess.check_output(cmd),np.uint8).reshape(200,360,4)
        image=torch.tensor(z[:,:,:3]@np.array([.299,.587,.114]),dtype=torch.float32)
        return torch.stack([image[y-R:y+R+1,x-R:x+R+1] for y in range(81,122,8) for x in range(65,298,8)])
    a=read(3)
    return features(a,read(55))

if __name__=='__main__':
    torch.set_grad_enabled(False)
    batches=[]
    for i in range(128):
        batches.append(synth(32))
        if i%16==0:print('batch',i,'elapsed',time.time()-T0,flush=True)
    inputs,targets=map(torch.cat,zip(*batches))
    test=inputs[-512:]
    expected=targets[-512:]
    inputs,targets=inputs[:-512],targets[:-512]
    torch.set_grad_enabled(True)
    model=Attention()
    optimizer=torch.optim.AdamW(model.parameters(),lr=.004)
    for epoch in range(30):
        model.train()
        if epoch==22:optimizer.param_groups[0]['lr']=.0009
        for ids in torch.randperm(len(inputs)).split(128):
            optimizer.zero_grad()
            loss=F.smooth_l1_loss(model(inputs[ids]),targets[ids],beta=.06)
            loss.backward()
            optimizer.step()
    with torch.no_grad():
        model.eval()
        residual=(model(test)-expected).abs()/28
        print('N',len(inputs),'mean abs',residual.mean().item(),'median',residual.median().item(),'p95',residual.quantile(.95).item(),
              'direct mean abs',((test[:,:,0].mean(1)-expected)/28).abs().mean().item())
        weight={name.replace('.','_'):v.tolist() for name,v in model.state_dict().items()}
        encoded=json.dumps(weight,separators=(',',':'))
        path=ROOT/'patch.js'
        old=path.read_text()
        path.write_text(old.split('const weights=')[0]+'const weights='+encoded+';\n// Network runtime'+old.split('// Network runtime')[1])
        bench=coupon()
        pred=model(bench)/28
        print('movie',len(pred),'mean',pred.mean().item(),'median',pred.median().item(),'mae',(pred-.02).abs().mean().item(),'p05/95',pred.quantile(.05).item(),pred.quantile(.95).item(),'direct',bench[:,:,0].mean().item()/28)
        print('elapsed',time.time()-T0)
