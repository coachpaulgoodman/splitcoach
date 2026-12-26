import sys, json, cv2, numpy as np
V = sys.argv[1]
cap = cv2.VideoCapture(V); ys = []
while True:
    ok, fr = cap.read()
    if not ok: break
    g = cv2.cvtColor(cv2.resize(fr, (480, 270)), cv2.COLOR_BGR2GRAY).astype(np.float32)
    g = cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3)  # bordes horizontales
    best, by = -2, None
    for y in range(50, 221):
        k = min(45, y, 270 - y)
        a = g[y - k:y][::-1].ravel(); b = -g[y:y + k].ravel()  # gradiente vertical cambia de signo en espejo
        a = a - a.mean(); b = b - b.mean(); n = np.linalg.norm(a) * np.linalg.norm(b)
        c = float(a @ b / n) if n else -1
        if c > best: best, by = c, y
    ys.append([by * 4, round(best, 3)])
json.dump(ys, open(sys.argv[2], "w"))
arr = np.array(ys); print("linea espejo y (px de 1080): mediana", np.median(arr[:, 0]), "p10", np.percentile(arr[:, 0], 10), "p90", np.percentile(arr[:, 0], 90), "corr mediana", np.median(arr[:, 1]))
