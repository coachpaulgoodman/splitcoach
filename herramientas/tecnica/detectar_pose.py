"""Detección solo bajo la línea de reflejo, imagen girada, contraste local, modo video."""
import sys, json, cv2, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
V, MODEL, ESP, OUT = sys.argv[1:5]
esp = np.array(json.load(open(ESP)), dtype=float)
# suavizar la línea: mediana ponderada en ventana de 1 s, solo con correlación decente
ys = esp[:, 0].copy(); cs = esp[:, 1]
line = []
for i in range(len(ys)):
    a, b = max(0, i - 12), min(len(ys), i + 13)
    w = cs[a:b]; v = ys[a:b]; m = w > 0.15
    line.append(float(np.median(v[m])) if m.sum() >= 3 else None)
for i in range(len(line)):  # rellenar huecos con el vecino válido más cercano
    if line[i] is None:
        js = [j for j in range(len(line)) if line[j] is not None]
        line[i] = line[min(js, key=lambda j: abs(j - i))]
opt = vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=MODEL),
      running_mode=vision.RunningMode.VIDEO, num_poses=1,
      min_pose_detection_confidence=0.3, min_pose_presence_confidence=0.3, min_tracking_confidence=0.3)
det = vision.PoseLandmarker.create_from_options(opt)
clahe = cv2.createCLAHE(clipLimit=2.5, tileGridSize=(8, 8))
cap = cv2.VideoCapture(V); fps = cap.get(cv2.CAP_PROP_FPS); i = 0; res = []
while True:
    ok, fr = cap.read()
    if not ok: break
    H, W = fr.shape[:2]; y0 = int(max(0, line[i] - 30))
    lab = cv2.cvtColor(fr, cv2.COLOR_BGR2LAB); lab[:, :, 0] = clahe.apply(lab[:, :, 0]); fr2 = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
    can = np.empty_like(fr2); can[:] = np.median(fr2[y0:], axis=(0, 1)).astype(np.uint8)
    can[y0:] = fr2[y0:]  # tapa el reflejo con el color del agua
    rot = cv2.rotate(can, cv2.ROTATE_90_COUNTERCLOCKWISE)  # nadadora "de pie"
    rgb = np.ascontiguousarray(cv2.cvtColor(rot, cv2.COLOR_BGR2RGB))
    r = det.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb), int(i * 1000 / fps))
    rec = {"f": i, "t": round(i / fps, 3), "linea": round(line[i]), "pts": None}
    if r.pose_landmarks:
        # volver a coordenadas de la imagen original (px): rot CCW => x_rot = y, y_rot = W - 1 - x
        rec["pts"] = [[round(W - 1 - p.y * W, 1), round(p.x * H, 1), round(p.visibility, 3)] for p in r.pose_landmarks[0]]
    res.append(rec); i += 1
json.dump({"fps": fps, "W": W, "H": H, "frames": res}, open(f"{OUT}/puntos.json", "w"))
print("cuadros", len(res), "con pose", sum(1 for r in res if r["pts"]))
