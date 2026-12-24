"""Recompute the beam benchmark from source. Also checks browser predictions via Node."""
import numpy as np
from train_beam import ROOT, load, top, pairs, dataset, demo, torch, SEED, json, subprocess
from beam_baseline import baseline

@torch.no_grad()
def main():
    net=load()
    def check(x,y):
        p=top(net(x)).numpy()
        q=baseline(x.numpy())
        y=y.numpy()
        e=np.abs(y-p)
        return dict(frame_pairs=len(y),top_edge_mae=float(e.mean()),p95_abs=float(np.quantile(e,.95)),
                    rmse=float(np.sqrt((e**2).mean())),worst=float(e.max()),
                    baseline_mae=float(np.mean(abs(y-q))),zero_mae=float(np.mean(abs(y))))
    results={'parameters':sum(x.numel() for x in net.parameters()),'training_movies':1600,'seed':SEED,
             'units':'Dimensionless strain across 16 top-edge locations, uniform weighting over frames and locations'}
    for seed,n,key in [(SEED+1,320,'validation'),(SEED+2,400,'independent_test')]:
        gray,edges=dataset(n,seed)
        x=pairs(gray);y=top(edges[:,1:].flatten(0,1))
        results[key]=check(x,y)
    disturbed=x.clone()
    disturbed[:,1]=disturbed[:,1].roll(1,dims=-2)
    results['test_with_1px_vertical_camera_motion']=check(disturbed,y)
    x,y=demo()
    results['webm']=check(x,y)
    code="""
    require('./beam_weights.js');require('./beam.js');
    const x=JSON.parse(require('fs').readFileSync(0,'utf8'));
    process.stdout.write(JSON.stringify(x.map(pair=>AtlasBeam.predict(pair[0].flat(),pair[1].flat()))))
    """
    checkjs=json.loads(subprocess.check_output(['node','-e',code],input=json.dumps(x.tolist()).encode(),cwd=ROOT))
    results['webm']['max_js_difference_on_same_pixels']=float(abs(np.asarray(checkjs)-net(x).numpy()).max())
    assert results['webm']['max_js_difference_on_same_pixels']<1e-6
    text=json.dumps(results,indent=2)
    (ROOT/'beam_scores.json').write_text(text+'\n')
    print(text)
if __name__=='__main__':main()
