# -----------------------------
# Imports
# -----------------------------

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from tensorflow.keras.models import load_model
from PIL import Image
import numpy as np
import io
import cv2


# -----------------------------
# Load ML Model
# -----------------------------

clothing_model = load_model("models/clothing_classifier.h5")


# -----------------------------
# FastAPI Setup
# -----------------------------

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------
# Class labels (Fashion-MNIST)
# -----------------------------

classes = [
    "tshirt",
    "trouser",
    "pullover",
    "dress",
    "coat",
    "sandal",
    "shirt",
    "sneaker",
    "bag",
    "boot"
]


# -----------------------------
# Preprocess Image for Model
# -----------------------------

def preprocess_for_model(image):

    # Convert to grayscale
    image = image.convert("L")

    # Resize to training size
    image = image.resize((28, 28))

    img = np.array(image)

    # Normalize
    img = img / 255.0

    # Add batch + channel dimensions
    img = img.reshape(1, 28, 28, 1)

    return img


# -----------------------------
# Clothing Prediction
# -----------------------------

def predict_clothing(image):

    img = preprocess_for_model(image)

    prediction = clothing_model.predict(img)

    class_id = np.argmax(prediction)

    return classes[class_id]


# -----------------------------
# Dominant Color Extraction
# -----------------------------

def get_dominant_color(image):

    image = np.array(image)

    image = cv2.cvtColor(image, cv2.COLOR_RGB2BGR)

    pixels = image.reshape((-1, 3))

    pixels = pixels[np.random.choice(
        pixels.shape[0],
        min(1000, pixels.shape[0]),
        replace=False
    )]

    from sklearn.cluster import KMeans

    kmeans = KMeans(n_clusters=3)

    kmeans.fit(pixels)

    labels = kmeans.labels_

    counts = np.bincount(labels)

    dominant = kmeans.cluster_centers_[counts.argmax()]

    return dominant


# -----------------------------
# Color Classification
# -----------------------------

def classify_color(color):

    b, g, r = color

    if r > 200 and g > 200 and b > 200:
        return "white"

    if b > r and b > g:
        return "blue"

    if r > 150 and g < 120:
        return "red"

    if g > r and g > b:
        return "green"

    if r < 80 and g < 80 and b < 80:
        return "black"

    return "neutral"


# -----------------------------
# Style Classification
# -----------------------------

def classify_style(clothing_type):

    if clothing_type in ["shirt", "coat"]:
        return "formal"

    if clothing_type in ["tshirt", "pullover"]:
        return "casual"

    return "daily"


# -----------------------------
# Recommendation Engine
# -----------------------------

def recommend_outfit(color, style):

    if style == "formal":

        return [
            f"{color.capitalize()} Shirt + Black Trousers",
            f"{color.capitalize()} Shirt + Grey Suit Pants"
        ]

    if style == "casual":

        return [
            f"{color.capitalize()} Shirt + Denim Jeans",
            f"{color.capitalize()} Shirt + Chinos"
        ]

    return [
        f"{color.capitalize()} Shirt + Jeans",
        f"{color.capitalize()} Shirt + Casual Pants"
    ]


# -----------------------------
# Root Endpoint
# -----------------------------

@app.get("/")
def home():

    return {
        "message": "AI Outfit Recommendation API running"
    }


# -----------------------------
# Analyze Image Endpoint
# -----------------------------

@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):

    contents = await file.read()

    image = Image.open(io.BytesIO(contents)).convert("RGB")

    # ML Model Prediction
    clothing_type = predict_clothing(image)

    # Color Detection
    dominant_color = get_dominant_color(image)

    color_name = classify_color(dominant_color)

    # Style
    style = classify_style(clothing_type)

    # Recommendations
    recommendations = recommend_outfit(color_name, style)

    return {

        "clothing_type": clothing_type,
        "color": color_name,
        "style": style,
        "recommendations": recommendations

    }