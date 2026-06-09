# 💪 Gym Bro — AI-Powered Real-Time Workout Trainer

Gym Bro is a modern, high-performance web application designed to be your virtual personal trainer. Using your device's camera, it leverages state-of-the-art computer vision to analyze your form, count your reps, guide you with real-time audio coaching, and sync your workout data to the cloud.

---

## 🌟 Key Features

*   **Real-time Pose Estimation:** Powered by Google MediaPipe’s Pose Landmarker.
*   **Form Analytics & Rep Counting:** Advanced geometry-based state machines tracking joint angles in real time.
*   **Interactive Voice Coaching (TTS):** Auditory cues for rep count, motivational phrases, and calibration instructions.
*   **Calibration Engine:** Automatic screen lock and verification that the user's full body is visible before starting the session.
*   **Offline-First Sync:** Telemetry queue in `localStorage` that seamlessly flushes to Supabase when network connectivity is established.
*   **Wake Lock API Integration:** Keeps the browser window active, preventing your device screen from sleeping mid-workout.
*   **Automation Asset Pipelines:** Python scripts powered by OpenCV and Tesseract OCR to crop and categorize custom exercise visual aid cards.

---

## 🛠️ Technology Stack

| Technology / Library | Purpose | Key Details |
| :--- | :--- | :--- |
| **MediaPipe Tasks Vision** | Core pose estimation | WebAssembly-based landmark detection running on GPU/CPU |
| **Supabase** | Backend & Database | Remote workout session logging and telemetry analytics |
| **Vite** | Frontend tooling | High-speed ESM-based development server and production builds |
| **Web Speech API (TTS)** | Audio guide | Client-side Text-To-Speech for feedback & motivation |
| **Wake Lock API** | Device optimization | Prevents OS-level display dimming during active sets |
| **OpenCV & PyTesseract** | Asset processing pipeline | Python scripts for automated layout cutting and OCR renaming |

---

## 📐 Deep Dive: How the AI & Geometry Works

### 1. MediaPipe Landmarking
The app initializes the MediaPipe `PoseLandmarker` using WebAssembly files served via CDN. In `src/detector.js`, frames are captured at a stabilized rate (~15 FPS). MediaPipe returns a 33-point skeletal landmark model of the human body. Each point contains normalized `x`, `y`, `z` coordinates and a `visibility` confidence score.

```
                  0 - Nose
              1/2/3 - Left Eye      4/5/6 - Right Eye
               7/8 - Left Ear        9/10 - Right Ear
                 11 - Left Shoulder    12 - Right Shoulder
                 13 - Left Elbow       14 - Right Elbow
                 15 - Left Wrist       16 - Right Wrist
                 23 - Left Hip         24 - Right Hip
                 25 - Left Knee        26 - Right Knee
                 27 - Left Ankle       28 - Right Ankle
```

### 2. Geometry & Angle Detection
To determine your movement (e.g., how deep you squat or how high you curl), Gym Bro measures the angle of specific joints. In `src/repCounter.js`, the `calculateAngle` function calculates the angle formed by three landmarks ($A \rightarrow B \rightarrow C$), where $B$ represents the joint pivot:

```
      A (Shoulder)
       \
        \
         B (Elbow)  <--- Angle calculated here
        /
       /
      C (Wrist)
```

The mathematical formula computes two vectors $BA$ and $BC$, finds their relative angle using `Math.atan2`, converts it to degrees, and normalizes it to a $[0, 180]$ range:

```javascript
export function calculateAngle(a, b, c) {
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)
  let angle = Math.abs((radians * 180) / Math.PI)
  if (angle > 180) angle = 360 - angle
  return angle
}
```

### 3. Noise Mitigation & Jitter Smoothing
Raw camera feeds suffer from coordinate jitter due to lighting or fast movements. Gym Bro resolves this using a **rolling average filter** (`smoothAngle`) with a window size of 3, ensuring smooth angle transitions without introducing noticeable input lag:

```javascript
export function smoothAngle(newAngle, buffer, windowSize = 3) {
  buffer.push(newAngle)
  if (buffer.length > windowSize) buffer.shift()
  return buffer.reduce((sum, v) => sum + v, 0) / buffer.length
}
```

### 4. State Machine Rep Counting
Instead of using basic threshold checks (which cause duplicate reps when coordinates oscillate around a single value), Gym Bro implements a **Finite State Machine (FSM)**.

The state transitions between `idle` $\rightarrow$ `down` $\rightarrow$ `up`.
*   **Standard Exercises (e.g., Squats: Up: 165°, Down: 90°)**:
    *   State changes from `idle/up` to `down` when the knee angle goes below 90°.
    *   State changes from `down` to `up` (and increments rep count) when the knee angle extends back past 165°.
*   **Reverse Exercises (e.g., Bicep Curls: Down: 150°, Up: 40°)**:
    *   State changes from `idle/up` to `down` when elbow angle extends past 150°.
    *   State changes from `down` to `up` (counting a rep) when elbow angle flexes below 40°.

```
        Standard (Squat, Pushup)             Reverse (Bicep Curl)
        
            [  Idle / Up  ]                     [  Idle / Up  ]
                   │                                   │
             Angle < 90° (Flexion)               Angle > 150° (Extension)
                   ▼                                   ▼
              [  Down  ]                          [  Down  ]
                   │                                   │
             Angle > 165° (Extension)            Angle < 40° (Flexion)
                   ▼                                   ▼
          Rep++ ➔ [  Up  ]                    Rep++ ➔ [  Up  ]
```

### 5. Automated Asset Processing Pipelines
Gym Bro features a secondary automation stack (`cut_cards.py` and `rename_cards.py`) designed to quickly generate clean UI cards:
- **`cut_cards.py`**: Uses OpenCV contour detection (`cv2.Canny`, `cv2.dilate`, `cv2.findContours`) to locate individual cards on large grid sheets generated by AI, automatically cropping them out.
- **`rename_cards.py`**: Crops the title header of each card, processes it (resizing, thresholding), runs Tesseract OCR (`pytesseract.image_to_string`) to extract the exercise name, and renames the file automatically.

---

## 🗄️ Database Architecture

Gym Bro connects to a Supabase PostgreSQL instance. Running the following schema enables database tracking:

```sql
create table if not exists sessions (
  id               uuid primary key default gen_random_uuid(),
  device_id        text not null,
  started_at       timestamptz not null default now(),
  ended_at         timestamptz,
  exercises        jsonb,
  total_reps       integer default 0,
  duration_seconds integer default 0,
  completed        boolean default false
);

create index on sessions (device_id);

-- Enable anonymous access policies for the MVP client
alter table sessions enable row level security;

create policy "anon insert" on sessions for insert with check (true);
create policy "anon update own" on sessions for update using (true);
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- (Optional) Python 3 & Tesseract OCR (for asset generation scripts)

### Installation

1. Clone the repository and navigate to the directory:
   ```bash
   git clone https://github.com/nandinikhandelwal120603/AI-Gym-buddy.git
   cd "gym bro"
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables. Duplicate the `.env.example` file to `.env`:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Start the local Vite server:
   ```bash
   npm run dev
   ```

5. Open the local address in your web browser (make sure camera permissions are enabled).

---

## 🔒 License
Distributed under the MIT License. See `LICENSE` for more information.
