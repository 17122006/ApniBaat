from flask import Flask, request, jsonify
from flask_cors import CORS
from ultralytics import YOLO
import os
import cv2
import base64
import tempfile
import uuid

app = Flask(__name__)
CORS(app)

BASE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(BASE, "models")

LAP_MODEL = YOLO(os.path.join(MODELS, "best.pt"))
US_MODEL = YOLO(os.path.join(MODELS, "ovarian_ultrasound.pt"))

@app.route("/")
def home():
    return "ApniBaat AI is running!"

@app.route("/health")
def health():
    return jsonify({
        "status": "online",
        "laparoscopic_model": "ready",
        "ultrasound_model": "ready"
    })

def encode_image(path):
    img = cv2.imread(path)
    if img is None:
        raise ValueError("Invalid image")
    _, buffer = cv2.imencode(".jpg", img)
    return base64.b64encode(buffer).decode("utf-8")

@app.route("/predict-ultrasound", methods=["POST"])
def predict_ultrasound():
    if "image" not in request.files:
        return jsonify({"success": False, "error": "Upload an image"}), 400

    file = request.files["image"]
    ext = os.path.splitext(file.filename)[1].lower()

    if ext not in [".jpg", ".jpeg", ".png", ".webp"]:
        return jsonify({"success": False, "error": "Invalid image format"}), 400

    path = os.path.join(tempfile.gettempdir(), str(uuid.uuid4()) + ext)

    try:
        file.save(path)

        results = US_MODEL.predict(path, verbose=False)
        result = results[0]

        if result.probs is None:
            return jsonify({
                "success": False,
                "error": "Loaded ultrasound model is not a classification model."
            }), 500

        names = US_MODEL.names
        class_id = int(result.probs.top1)
        prediction = names[class_id]
        confidence = round(float(result.probs.top1conf) * 100, 2)

        return jsonify({
            "success": True,
            "model_type": "classification",
            "prediction": prediction,
            "predicted_class": prediction,
            "confidence": confidence,
            "detections": [],
            "count": 0,
            "annotated_image": encode_image(path)
        })

    except Exception as e:
        print("Ultrasound error:", str(e))
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        if os.path.exists(path):
            os.remove(path)


@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"success": False, "error": "Upload an image"}), 400

    file = request.files["image"]
    ext = os.path.splitext(file.filename)[1].lower()

    if ext not in [".jpg", ".jpeg", ".png", ".webp"]:
        return jsonify({"success": False, "error": "Invalid image format"}), 400

    path = os.path.join(tempfile.gettempdir(), str(uuid.uuid4()) + ext)

    try:
        file.save(path)
        result = LAP_MODEL.predict(path, conf=0.25, verbose=False)[0]

        detections = []

        if result.boxes is not None:
            for box in result.boxes:
                cid = int(box.cls[0])
                detections.append({
                    "class": LAP_MODEL.names[cid],
                    "confidence": round(float(box.conf[0]) * 100, 2)
                })

        _, buffer = cv2.imencode(".jpg", result.plot())

        return jsonify({
            "success": True,
            "model_type": "detection",
            "detections": detections,
            "count": len(detections),
            "annotated_image": base64.b64encode(buffer).decode("utf-8")
        })

    except Exception as e:
        print("Detection error:", str(e))
        return jsonify({"success": False, "error": str(e)}), 500

    finally:
        if os.path.exists(path):
            os.remove(path)


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=False
    )