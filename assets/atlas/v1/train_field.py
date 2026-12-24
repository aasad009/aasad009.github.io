"""Spatial transformer and weighted displacement gradient. Synthetic data only.
Run in a working copy with NumPy, torch, and field_model.js.
"""
from pathlib import Path
import numpy as np, torch, json
from torch import nn
ROOT=Path(__file__).parent
torch.set_num_threads(3)
SEED=7139
torch.manual_seed(SEED)
def examples(n,seed):
    g=torch.Generator().manual_seed(seed)
    def u(*s):return torch.rand((n,*s),generator=g)
    def z(*s):return torch.randn((n,*s),generator=g)
    x=torch.tensor([[i,j] for j in [-1.,0.,1.] for i in [-1.,0.,1.]]).repeat(n,1,1)
    # Derivatives of backward-matched forward displacement in current coordinates.
    G=z(2,2)*(.005+.038*u(1,1))
    rot=z(1,1)*.033
    G[:,0,1]-=rot[:,0,0];G[:,1,0]+=rot[:,0,0]
    G[::6]=0
    clean=x@G
    d=z(1,2);d/=d.norm(dim=2,keepdim=True).clamp(min=1e-6)
    other=((x*d).sum(2,keepdim=True)>u(1,1)*1.4+.10)&(u(1,1)<.60)
    outlier=u(9,1)<.08;outlier[:,4]=False
    quality=(.20+.8*u(9,1))*(1-.49*outlier.float())
    rgb=(z(9,3)*(.03+u(1,1)*.21)+other*z(1,3)*.4).clamp(-1,1)
    signal=clean+other*(z(1,2)*.24+x@(z(2,2)*.04))+outlier*z(9,2)*.20
    error=z(9,2)*(.002+.011*(1-quality))*(.35+u(1,1))
    Y=signal+error
    dc=(rgb-rgb[:,4:5]).abs().mean(-1,keepdim=True).clamp(0,1)
    dy=(Y-Y[:,4:5])/.08
    valid=u(9,1)>.11;valid[:,4]=True
    # Ensure at least two directions are observed.
    valid[:,1]=True;valid[:,3]=True
    feat=torch.cat([x,dy.clamp(-4,4),dy.norm(dim=2,keepdim=True).clamp(0,6),quality,dc,valid.float()],2)
    ref=(~(other|outlier)).float()
    return feat,Y,G,ref

class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.emb=nn.Linear(8,12)
        self.qkv=nn.Linear(12,36)
        self.proj=nn.Linear(12,12)
        self.ff=nn.Linear(12,16)
        self.out=nn.Linear(16,1)
    def forward(self,x):
        a=self.emb(x)
        q,k,v=self.qkv(a).reshape(-1,9,3,2,6).permute(2,0,3,1,4)
        A=(q@k.transpose(-1,-2)/6**.5).masked_fill(x[:,None,None,:,7]<.5,-1e4).softmax(-1)
        h=a+self.proj((A@v).transpose(1,2).flatten(2))
        return self.out(self.ff(h).tanh())

def fit(x,y,weights):
    w=x[:,:,7:]*weights
    xy=x[:,:,:2]
    weight=w.sum(1,keepdim=True).clamp(min=1e-6)
    t=xy-(w*xy).sum(1,keepdim=True)/weight
    b=t.transpose(1,2)*w.transpose(1,2)
    return torch.linalg.solve(b@t+torch.eye(2)[None]*.002,b@y)

def score(net):
    x,y,g,ref=examples(4096,SEED+1)
    with torch.no_grad():
        def err(w):return float((fit(x,y,w)-g).abs().mean())
        score=dict(training_neighborhoods=24576,test_neighborhoods=len(x),parameters=sum(p.numel() for p in net.parameters()),
                   units='mean absolute component error of 2x2 gradient in synthetic tracks',
                   transformer=err(net(x).sigmoid()**2),ordinary_fit=err(torch.ones_like(ref)),
                   confidence_fit=err(x[:,:,5:6]**2),zero=float(g.abs().mean()))
        print(score,flush=True)
        (ROOT/'field_scores.json').write_text(json.dumps(score,indent=2))
        return score

def export(net):
    w={k:v.detach().numpy().tolist() for k,v in net.state_dict().items()}
    info=json.dumps(w,separators=(',',':'))
    f=ROOT/'field_model.js'
    if f.exists():
        a=f.read_text().split('/*WEIGHTS*/')
        assert len(a)==3
        f.write_text(a[0]+'/*WEIGHTS*/'+info+'/*WEIGHTS*/'+a[2])
    else:(ROOT/'field_weights.json').write_text(info)

if __name__=='__main__':
    net=Model()
    x,y,g,truth=examples(24576,SEED)
    opt=torch.optim.AdamW(net.parameters(),lr=.004)
    for epoch in range(16):
        for ix in torch.randperm(len(x)).split(384):
            a,b=x[ix],y[ix]
            logits=net(a)
            w=logits.sigmoid()**2
            loss=(fit(a,b,w)-g[ix]).abs().mean()*100+nn.functional.binary_cross_entropy_with_logits(logits,truth[ix])*.21
            opt.zero_grad();loss.backward();torch.nn.utils.clip_grad_norm_(net.parameters(),1);opt.step()
        if epoch in [0,4,9,15]:print(epoch,flush=True);score(net);export(net)
