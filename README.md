# EmotionSense AI 🧠👁️

**Kiroween Hackathon Submission: Frankenstein Category**

EmotionSense AI is a modular, real-time affective computing system that reads your emotions through your webcam and provides intelligent, contextual feedback using LLMs.

---

## 🚀 How to Run

### **Step 1: Backend Setup (The Body)**

1.  **Navigate to the backend folder**:
    ```bash
    cd backend
    ```

2.  **Install Python Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Configure API Key**:
    *   Open the `.env` file in the `backend` folder.
    *   Ensure your `GROQ_API_KEY` is set (or leave it blank to run in "Offline Demo Mode").

4.  **Start the Server (using Uvicorn)**:
    ```bash
    uvicorn app:app --reload --host 127.0.0.1 --port 8000
    ```
    *   You should see: `Uvicorn running on http://127.0.0.1:8000`

---

### **Step 2: Frontend Setup (The Face)**

1.  **Open a new terminal** and navigate to the frontend folder:
    ```bash
    cd frontend
    ```

2.  **Install Node Dependencies**:
    ```bash
    npm install
    ```

3.  **Start the Interface**:
    ```bash
    npm run dev
    ```

4.  **Open in Browser**:
    *   Click the link shown in the terminal (usually `http://localhost:5173`).

---

## 🎮 How to Use
1.  Click **ENTER** on the Splash Screen.
2.  Allow **Camera Access** when prompted.
3.  The **Eye Module** will instantly start detecting your face and emotions.
4.  Watch the **Live Feed** to see your emotion stats.
5.  Check the **Event Log** to see the system "thinking".
