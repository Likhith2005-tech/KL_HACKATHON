# EmotionSense AI - Technical Architecture
**Kiroween Hackathon Submission: Frankenstein Category**

## 1. Executive Summary
**EmotionSense AI** (formerly ChimeraForge) is a real-time, modular affective computing system. It fuses **Computer Vision** (Eye), **Event-Driven Architecture** (Nervous System), and **Large Language Models** (Brain) to create an AI that doesn't just "see" you—it "feels" and understands your emotional state in real-time.

---

## 2. Technology Stack

### **Frontend (The Face)**
*   **Framework**: React (Vite) + TypeScript
*   **Styling**: Tailwind CSS + Custom "Cyber-Organic" CSS Animations
*   **Real-Time Comms**: Server-Sent Events (SSE)
*   **Key Libraries**: `framer-motion` (Animations), `html5-qrcode` (Scanner), `react-webcam`

### **Backend (The Body)**
*   **Core**: Python 3.10+
*   **API Framework**: FastAPI (High-performance Async I/O)
*   **Concurrency**: usage of `asyncio` for non-blocking event loops + `threading` for heavy CV tasks.

### **The Eye Module (Computer Vision)**
*   **Library**: OpenCV (`cv2`) + PyTorch (`torch`)
*   **Face Detection**: Haar Cascade Classifiers (Optimized for speed)
*   **Emotion Recognition**: Custom ResNet18 Deep Learning Model (`.pth`)
*   **Preprocessing**: 224x224 Resolution, ImageNet Normalization

### **The Brain Module (Cognition)**
*   **LLM Provider**: Groq API (Llama 3 / Mixtral)
*   **Role**: Contextual analysis and verbal response generation based on the "emotional context" provided by the Eye.

---

## 3. System Architecture & Data Flow

 The system mimics a biological organism with a central "Nervous System" (Event Bus).

### **Step 1: Visual Perception (Frontend -> Backend)**
1.  **Capture**: The Frontend `WebcamPanel` captures video frames at **10 FPS** (every 100ms).
2.  **Transmission**: Frames are converted to Base64 and POSTed to `/api/vision/frame`.
3.  **Flood Protection**: The frontend uses a "Busy Flag" (`isProcessing`) to prevent sending new frames until the backend confirms receipt, preventing server freezing (DoS protection).

### **Step 2: Analysis (The Eye Module)**
1.  **Offloading**: The Backend receives the frame. To keep the API responsive, the heavy image processing is offloaded to a separate **background thread** (`asyncio.to_thread`).
2.  **Detection**:
    *   Image is converted to Grayscale.
    *   **Haar Cascade** attempts to locate a face.
    *   filter: `minNeighbors=5` and `minSize=(60,60)` are applied to ignore false positives (like hands or background noise).
3.  **Inference**:
    *   If a face is found, the ROI (Region of Interest) is cropped.
    *   It is normalized and passed to the **ResNet18 PyTorch Model**.
    *   The model outputs probabilities for: `['happy', 'neutral', 'angry', 'fear', 'sad', 'surprise']`.
4.  **Neutral Demotion**: A custom heuristic lowers the weight of "neutral" if a secondary emotion (like "happy") has >10% confidence, ensuring the AI is more sensitive to subtle expressions.

### **Step 3: The Nervous System (Event Bus)**
1.  The Eye Module publishes a `VISION_EVENT` or `FACIAL_EMOTION_DETECTED` event to the **Event Bus**.
2.  The Event Bus is the central hub; it doesn't know who is listening, it just broadcasts messages.

### **Step 4: Feedback Loop (Backend -> Frontend)**
1.  The Frontend maintains a persistent connection (`/api/events/stream`) via **Server-Sent Events (SSE)**.
2.  When the Event Bus receives the new emotion, it instantly pushes it down this stream.
3.  The Frontend receives the event, parses the JSON, and effectively "reacts" instantly by:
    *   Updating the "Current Emotion" overlay (Emoji + Confidence Bar).
    *   Triggering UI animations (e.g., Green for Happy, Red for Angry).

### **Step 5: Higher Thought (Brain Module)**
*   Simultaneously, the **Brain Module** (if active) listens for these events.
*   If it sees a significant emotional shift (e.g., user went from "Sad" to "Happy"), it composes a prompt for the **Groq LLM**.
*   The LLM generates a text response (e.g., *"I see you are smiling! Good to see you happy."*).
*   This text is published back to the Event Bus and displayed on the Frontend.

---

## 4. Key Innovations for Hackathon
1.  **Mock Brain Fallback**: The system handles missing API keys gracefully by switching to a "Mock Mode", ensuring the demo never crashes during judging.
2.  **Non-Blocking Pipeline**: Heavy Computer Vision tasks run without stopping the Web Server heartbeat, ensuring the UI remains smooth (60fps) even while the brain is crunching numbers.
3.  **Modular Event Bus**: New senses (e.g., "Hearing") can be added simply by creating a new Module file, without rewriting the core system.
