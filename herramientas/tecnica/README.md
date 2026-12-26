# Técnica (experimental): scripts de prueba

Prototipos para el análisis de técnica con video subacuático. No contienen datos de nadadores: los videos y resultados se guardan en el repo privado del equipo.

- `seguir_brazo.py VIDEO SALIDA T0 T_FIN T_INICIO '[[x,y] hombro,[x,y] codo,[x,y] muñeca]'`: sigue los tres puntos con flujo óptico desde un cuadro marcado a mano y calcula el ángulo del codo por cuadro.
- `video_seguimiento.py VIDEO SALIDA.mp4 datos.json T0 T1 "Título" ...`: video de control con el brazo, el recorrido de la mano y el ángulo.
- `detectar_pose.py`, `linea_reflejo.py`: detección automática de 33 puntos (MediaPipe) con la imagen girada y sin el reflejo de la superficie.

Requiere Python con `mediapipe` y `opencv-python-headless`. Es una herramienta de apoyo al entrenador, sin validación profesional.
