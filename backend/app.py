
from flask import Flask, request, jsonify
from flask_cors import CORS
from ultralytics import YOLO
import os
import tempfile
import cv2
import base64
import uuid

app = Flask(__name__)
CORS(app)

app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "models", "best.pt")

model = YOLO(MODEL_PATH)


@app.route("/")
def home():
    return "Cyst Detection API is running!", 200


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "online",
        "message": "Cyst Detection API is ready"
    }), 200


@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]

    if not file.filename or "." not in file.filename:
        return jsonify({"error": "Invalid image filename"}), 400

    extension = file.filename.rsplit(".", 1)[-1].lower()

    if extension not in ["jpg", "jpeg", "png", "webp"]:
        return jsonify({"error": "Invalid image format"}), 400

    filename = os.path.join(
        tempfile.gettempdir(),
        f"{uuid.uuid4()}.{extension}"
    )

    try:
        file.save(filename)

        results = model.predict(
            filename,
            conf=0.25,
            verbose=False
        )

        result = results[0]
        detections = []

        if result.boxes is not None:
            for box in result.boxes:
                class_id = int(box.cls[0])

                detections.append({
                    "class": model.names[class_id],
                    "confidence": round(
                        float(box.conf[0]) * 100, 2
                    )
                })

        annotated = result.plot()

        _, buffer = cv2.imencode(".jpg", annotated)

        image_data = base64.b64encode(
            buffer.tobytes()
        ).decode("utf-8")

        return jsonify({
            "success": True,
            "detections": detections,
            "count": len(detections),
            "annotated_image": image_data
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if os.path.exists(filename):
            os.remove(filename)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
