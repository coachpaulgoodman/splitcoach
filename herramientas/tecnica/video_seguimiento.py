"""Video de control: brazo seguido (hombro-codo-muñeca), recorrido de la mano y ángulo del codo."""
import sys, json, cv2, subprocess, numpy as np
V, OUT = sys.argv[1], sys.argv[2]; tramos = [(sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]) for _ in [0]]
args = sys.argv[3:]; tramos = [(args[k], float(args[k + 1]), float(args[k + 2]), args[k + 3]) for k in range(0, len(args), 4)]
cap = cv2.VideoCapture(V); fps = cap.get(cv2.CAP_PROP_FPS)
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1280x720", "-r", str(fps / 2), "-i", "-",
                       "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22", OUT], stdin=subprocess.PIPE)
for js, a, b, tit in tramos:
    R = {round(r["t"], 2): r for r in json.load(open(js))["frames"]}
    trail = []; mn = 999
    for i in range(int(round(a * fps)), int(round(b * fps)) + 1):
        cap.set(cv2.CAP_PROP_POS_FRAMES, i); ok, fr = cap.read(); r = R.get(round(i / fps, 2))
        if r:
            P = [tuple(map(int, q)) for q in r["pts"]]; trail.append(P[2]); mn = min(mn, r["codo"])
            for p, q in zip(trail, trail[1:]): cv2.line(fr, p, q, (0, 200, 255), 5)
            cv2.line(fr, P[0], P[1], (0, 255, 255), 9); cv2.line(fr, P[1], P[2], (0, 255, 255), 9)
            for q in P: cv2.circle(fr, q, 16, (40, 220, 40), -1)
            cv2.putText(fr, f"{r['codo']:.0f}", (P[1][0] + 25, P[1][1] - 25), 0, 2.4, (255, 255, 255), 6)
        cv2.rectangle(fr, (0, 0), (1920, 120), (20, 30, 40), -1)
        cv2.putText(fr, f"{tit}   codo ahora {r['codo']:.0f}   minimo {mn:.0f}" if r else tit, (30, 80), 0, 2, (255, 255, 255), 4)
        cv2.putText(fr, "Experimental - angulo 2D aproximado", (30, 1050), 0, 1.3, (255, 255, 255), 3)
        ff.stdin.write(cv2.cvtColor(cv2.resize(fr, (1280, 720)), cv2.COLOR_BGR2RGB).tobytes())
ff.stdin.close(); ff.wait()
