"""Seguimiento de hombro, codo y muñeca con flujo óptico desde un cuadro marcado a mano."""
import sys, json, cv2, numpy as np, math
V, OUT = sys.argv[1], sys.argv[2]; t0 = float(sys.argv[3]); t1 = float(sys.argv[4]); t2 = float(sys.argv[5])
pts0 = np.array(json.loads(sys.argv[6]), np.float32)  # [[x,y] hombro, codo, muñeca] en px del original, en t0
cap = cv2.VideoCapture(V); fps = cap.get(cv2.CAP_PROP_FPS); clahe = cv2.createCLAHE(3, (8, 8))
def gray(i):
    cap.set(cv2.CAP_PROP_POS_FRAMES, i); ok, fr = cap.read()
    return fr, clahe.apply(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY))
lk = dict(winSize=(61, 61), maxLevel=4, criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 40, 0.01))
def run(a, b):
    step = 1 if b > a else -1; fr, g = gray(a); p = pts0.reshape(-1, 1, 2).copy(); out = {a: (p.reshape(-1, 2).tolist(), [1, 1, 1])}
    for i in range(a + step, b + step, step):
        fr2, g2 = gray(i)
        p2, st, _ = cv2.calcOpticalFlowPyrLK(g, g2, p, None, **lk)
        pb, st2, _ = cv2.calcOpticalFlowPyrLK(g2, g, p2, None, **lk)
        fb = np.linalg.norm((pb - p).reshape(-1, 2), axis=1)  # error ida y vuelta
        ok = [int(st[k][0] and st2[k][0] and fb[k] < 4) for k in range(3)]
        out[i] = (p2.reshape(-1, 2).tolist(), ok); p, g = p2, g2
    return out
f0, f1, f2 = (int(round(x * fps)) for x in (t0, t1, t2))
R = {**run(f0, f1), **run(f0, f2)}
def ang(s, e, w):
    v1 = (s[0] - e[0], s[1] - e[1]); v2 = (w[0] - e[0], w[1] - e[1]); n = math.hypot(*v1) * math.hypot(*v2)
    return round(math.degrees(math.acos(max(-1, min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / n)))), 1) if n else None
rows = [{"t": round(i / fps, 3), "pts": [[round(x, 1) for x in q] for q in R[i][0]], "ok": R[i][1], "codo": ang(*R[i][0])} for i in sorted(R)]
json.dump({"fps": fps, "frames": rows}, open(OUT + ".json", "w"))
# hoja de control
tiles = []
for i in sorted(R)[::max(1, len(R) // 9)][:9]:
    fr, _ = gray(i); P = R[i][0]
    hist = [R[j][0][2] for j in sorted(R) if j <= i]
    for a, b in zip(hist, hist[1:]): cv2.line(fr, tuple(map(int, a)), tuple(map(int, b)), (0, 200, 255), 4)
    cv2.line(fr, tuple(map(int, P[0])), tuple(map(int, P[1])), (0, 255, 255), 6); cv2.line(fr, tuple(map(int, P[1])), tuple(map(int, P[2])), (0, 255, 255), 6)
    for k, q in enumerate(P): cv2.circle(fr, tuple(map(int, q)), 14, (0, 255, 0) if R[i][1][k] else (0, 0, 255), -1)
    cv2.putText(fr, f"{i / fps:.2f}s  codo {ang(*P)}", (20, 70), 0, 2.2, (255, 255, 255), 5)
    tiles.append(cv2.resize(fr, (640, 360)))
cv2.imwrite(OUT + ".jpg", cv2.vconcat([cv2.hconcat(tiles[k:k + 3]) for k in range(0, len(tiles) - len(tiles) % 3, 3)]))
for r in rows[::3]: print(r["t"], r["codo"], r["ok"])
