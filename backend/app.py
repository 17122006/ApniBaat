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

# YOLOv8 segmentation model
US_MODEL = YOLO(os.path.join(MODELS, "ovarian_ultrasound.pt"))

@app.route("/")
def home():
    return "ApniBaat AI is running!"

@app.route("/health")
def health():
    return jsonify({
        "status": "online",
        "laparoscopic_model": "ready",
        "ultrasound_model": "ready",
        "ultrasound_model_type": "segmentation"
    })

def encode_image(img):
    if img is None:
        raise ValueError("Invalid image")
    _, buffer = cv2.imencode(".jpg", img)
    return base64.b64encode(buffer).decode("utf-8")


@app.route("/predict-ultrasound", methods=["POST"])
def predict_ultrasound():

    if "image" not in request.files:
        return jsonify({
            "success": False,
            "error": "Upload an image"
        }), 400

    file = request.files["image"]
    ext = os.path.splitext(file.filename)[1].lower()

    if ext not in [".jpg", ".jpeg", ".png", ".webp"]:
        return jsonify({
            "success": False,
            "error": "Invalid image format"
        }), 400

    path = os.path.join(
        tempfile.gettempdir(),
        str(uuid.uuid4()) + ext
    )

    try:
        file.save(path)

        result = US_MODEL.predict(
            source=path,
            conf=0.25,
            verbose=False
        )[0]

        detections = []

        if result.boxes is not None:
            for box in result.boxes:
                class_id = int(box.cls[0])
                name = US_MODEL.names[class_id]
                confidence = round(float(box.conf[0]) * 100, 2)

                detections.append({
                    "class": name,
                    "confidence": confidence
                })

        # Highest-confidence prediction first
        detections.sort(
            key=lambda x: x["confidence"],
            reverse=True
        )

        annotated = result.plot()

        if len(detections) > 0:
            prediction = detections[0]["class"]
            confidence = detections[0]["confidence"]
            status = (
                "Normal ovary"
                if prediction == "Ovary_Normal"
                else "Abnormal region detected"
            )
        else:
            prediction = "No region detected"
            confidence = 0
            status = "No region detected by the model"

        return jsonify({
            "success": True,
            "model_type": "segmentation",
            "prediction": prediction,
            "predicted_class": prediction,
            "confidence": confidence,
            "status": status,
            "detections": detections,
            "count": len(detections),
            "annotated_image": encode_image(annotated),
            "message": "Please consult a gynaecologist for medical interpretation."
        })

    except Exception as e:
        print("Ultrasound error:", str(e))
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

    finally:
        if os.path.exists(path):
            os.remove(path)


@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({
            "success": False,
            "error": "Upload an image"
        }), 400

    file = request.files["image"]
    ext = os.path.splitext(file.filename)[1].lower()

    if ext not in [".jpg", ".jpeg", ".png", ".webp"]:
        return jsonify({
            "success": False,
            "error": "Invalid image format"
        }), 400

    path = os.path.join(
        tempfile.gettempdir(),
        str(uuid.uuid4()) + ext
    )

    try:
        file.save(path)

        result = LAP_MODEL.predict(
            path,
            conf=0.25,
            verbose=False
        )[0]

        detections = []

        if result.boxes is not None:
            for box in result.boxes:
                cid = int(box.cls[0])

                detections.append({
                    "class": LAP_MODEL.names[cid],
                    "confidence": round(
                        float(box.conf[0]) * 100, 2
                    )
                })

        return jsonify({
            "success": True,
            "model_type": "detection",
            "detections": detections,
            "count": len(detections),
            "annotated_image": encode_image(result.plot())
        })

    except Exception as e:
        print("Detection error:", str(e))
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

    finally:
        if os.path.exists(path):
            os.remove(path)


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=False
    )