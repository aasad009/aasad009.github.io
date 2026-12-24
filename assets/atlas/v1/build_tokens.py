"""Regenerate the exact paired-frame inputs and labels for the coupon transformer.

Run next to train_transformer.py in an extracted copy. Requires NumPy and CPU PyTorch.
The gray image generator and the fixed intensity projection are in train_transformer.
"""
from train_transformer import prepare, SEED
from pathlib import Path
import numpy as np

if __name__ == "__main__":
    data = {}
    for split, count, seed in [("train", 2000, SEED), ("validation", 400, SEED+100000)]:
        ref, cur, e = prepare(count, seed)
        data[split+"_strips"] = np.concatenate([ref.numpy()[::4,None,:],cur.numpy().reshape(count,4,20)],axis=1)
        data[split+"_strain"] = e.numpy().reshape(count,4)
        assert np.isfinite(data[split+"_strips"]).all()
    path = Path(__file__).with_name("coupon_tokens.npz")
    np.savez_compressed(path, **data)
    print(path.name, path.stat().st_size, {k:v.shape for k,v in data.items()})
