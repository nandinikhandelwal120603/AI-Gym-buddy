import cv2
import numpy as np
from PIL import Image
import os
from pathlib import Path

# =========================
# INPUT IMAGES
# =========================

image_paths = [
    r"Gemini_Generated_Image_8x7to58x7to58x7t.png",
    r"Gemini_Generated_Image_lyj9swlyj9swlyj9.png",
    r"Gemini_Generated_Image_vw1l5wvw1l5wvw1l.png",
    r"Gemini_Generated_Image_xfcwn1xfcwn1xfcw.png"
]

# =========================
# OUTPUT FOLDER
# =========================

output_root = "cut_output"
os.makedirs(output_root, exist_ok=True)


# =========================
# DETECT GRID PANELS
# =========================

def detect_cards(image_path):
    img = cv2.imread(image_path)
    original = img.copy()

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Blur slightly
    blur = cv2.GaussianBlur(gray, (5, 5), 0)

    # Edge detection
    edges = cv2.Canny(blur, 50, 150)

    # Dilate to connect borders
    kernel = np.ones((5, 5), np.uint8)
    dilated = cv2.dilate(edges, kernel, iterations=2)

    # Find contours
    contours, _ = cv2.findContours(
        dilated,
        cv2.RETR_EXTERNAL,
        cv2.CHAIN_APPROX_SIMPLE
    )

    cards = []

    for cnt in contours:
        x, y, w, h = cv2.boundingRect(cnt)

        area = w * h

        # Filter tiny detections
        if area < 30000:
            continue

        # Ignore full poster detection
        img_area = img.shape[0] * img.shape[1]
        if area > img_area * 0.9:
            continue

        cards.append((x, y, w, h))

    # Sort top-to-bottom, left-to-right
    cards = sorted(cards, key=lambda b: (b[1], b[0]))

    return original, cards


# =========================
# CROP + SAVE
# =========================

def crop_and_save(image_path):
    original, cards = detect_cards(image_path)

    image_name = Path(image_path).stem
    output_dir = os.path.join(output_root, image_name)
    os.makedirs(output_dir, exist_ok=True)

    print(f"\nProcessing: {image_name}")
    print(f"Detected cards: {len(cards)}")

    for idx, (x, y, w, h) in enumerate(cards):

        # Small padding
        pad = 8

        x1 = max(x - pad, 0)
        y1 = max(y - pad, 0)
        x2 = min(x + w + pad, original.shape[1])
        y2 = min(y + h + pad, original.shape[0])

        crop = original[y1:y2, x1:x2]

        output_path = os.path.join(
            output_dir,
            f"card_{idx+1}.png"
        )

        cv2.imwrite(output_path, crop)

    print(f"Saved to: {output_dir}")


# =========================
# RUN ALL
# =========================

for path in image_paths:
    crop_and_save(path)

print("\nDONE — all exercise cards were extracted.")
