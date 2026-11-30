# Split each side-by-side "BEFORE -> AFTER" photo into its two photos.
import sys, json, os
from PIL import Image
import numpy as np
src_dir, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
names = ["2025-06-chimney-bna", "2025-06-fireplace-bna", "2025-06-patio-bna", "2025-06-pool-bna", "2025-06-steps-bna", "2025-06-walkway-bna", "2025-05-before-after-1", "2025-05-before-after-2", "2025-05-before-after-3"]
res = {}
for n in names:
    im = Image.open(f"{src_dir}/{n}.webp").convert("RGB"); a = np.asarray(im).astype(int); H, W, _ = a.shape
    nonwhite = (np.abs(a - 255).sum(axis=2) > 40)
    body = nonwhite[int(H * 0.09):, :]  # below the BEFORE / AFTER labels
    prof = body.mean(axis=0)
    mid0, mid1 = int(W * 0.4), int(W * 0.6)
    gap = mid0 + int(np.argmin(prof[mid0:mid1]))
    # photo edges: walk out from the gap until columns are mostly photo
    l = gap
    while l > 0 and prof[l] < 0.5: l -= 1
    r = gap
    while r < W - 1 and prof[r] < 0.5: r += 1
    x0a = int(np.argmax(prof > 0.5)); x1b = W - int(np.argmax(prof[::-1] > 0.5))
    runs = [(x0a, l + 1), (r, x1b)]
    pair = []
    for (x0, x1) in runs:
        rows = nonwhite[:, x0 + 20:x1 - 20].mean(axis=1) > 0.5
        ys = np.where(rows)[0]; ys = ys[ys > H * 0.05]
        y0, y1 = ys.min(), ys.max()
        inset = 18  # drop the rounded corners and the thin edge line
        pair.append(im.crop((x0 + inset, y0 + inset, x1 - inset, y1 - inset)))
    # same size for both halves
    w = min(p.size[0] for p in pair); h = min(p.size[1] for p in pair)
    files = []
    for side, p in zip(("before", "after"), pair):
        p = p.crop(((p.size[0] - w) // 2, (p.size[1] - h) // 2, (p.size[0] - w) // 2 + w, (p.size[1] - h) // 2 + h))
        f = f"{out_dir}/{n}-{side}.webp"; p.save(f, quality=86); files.append(f)
    res[n] = {"before": f"/images/site/ba/{n}-before.webp", "after": f"/images/site/ba/{n}-after.webp", "width": w, "height": h}
    print(n, runs, w, h)
json.dump(res, open(f"{out_dir}/pairs.json", "w"), indent=1)
