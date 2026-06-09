import cv2
import pytesseract
import os
import re
from pathlib import Path

# =====================================================
# INPUT FOLDER
# Look recursively inside cut_output
# =====================================================

INPUT_FOLDER = "cut_output"

# =====================================================
# OUTPUT FOLDER
# =====================================================

OUTPUT_FOLDER = "renamed_images"
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

# =====================================================
# CLEAN FILENAME
# =====================================================

def clean_filename(text):

    text = text.strip()

    # remove weird symbols
    text = re.sub(r'[^a-zA-Z0-9\s\-_()]', '', text)

    # replace spaces
    text = text.replace(" ", "_")

    # remove duplicate underscores
    text = re.sub(r'_+', '_', text)

    return text[:80]

# =====================================================
# OCR EXERCISE TITLE
# =====================================================

def extract_title(image_path):

    img = cv2.imread(str(image_path))
    if img is None:
        return "exercise"

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    h, w = gray.shape

    # top title region only
    top_crop = gray[0:int(h * 0.22), :]

    # enlarge for better OCR
    top_crop = cv2.resize(
        top_crop,
        None,
        fx=2,
        fy=2,
        interpolation=cv2.INTER_CUBIC
    )

    # threshold
    _, thresh = cv2.threshold(
        top_crop,
        180,
        255,
        cv2.THRESH_BINARY
    )

    # OCR
    try:
        text = pytesseract.image_to_string(
            thresh,
            config="--psm 6"
        )
    except Exception as e:
        print(f"OCR Error: {e}")
        return "exercise"

    lines = text.split("\n")

    cleaned = []

    for line in lines:

        line = line.strip()

        if len(line) < 3:
            continue

        if "START" in line.upper():
            continue

        if "END" in line.upper():
            continue

        cleaned.append(line)

    if cleaned:
        return clean_filename(cleaned[0])

    return "exercise"

# =====================================================
# RENAME FILES
# =====================================================

used_names = {}

for ext in ("*.png", "*.jpg", "*.jpeg", "*.webp"):
    for file_path in Path(INPUT_FOLDER).rglob(ext):

        title = extract_title(file_path)

        # avoid duplicates
        if title in used_names:
            used_names[title] += 1
            title = f"{title}_{used_names[title]}"
        else:
            used_names[title] = 1

        new_filename = f"{title}{file_path.suffix}"

        output_path = os.path.join(
            OUTPUT_FOLDER,
            new_filename
        )

        img = cv2.imread(str(file_path))

        cv2.imwrite(output_path, img)

        print(f"{file_path.name}  -->  {new_filename}")

print("\nDONE — OCR renaming completed.")
