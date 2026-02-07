"""
Eye Module implementation for ChimeraForge.
Provides vision + facial emotion detection.
"""

import base64
import cv2
import numpy as np
import time
import os
from dataclasses import dataclass
from typing import Optional

from core.event_bus import Event, EventBus, EventType
from core.module_registry import ModuleRegistry

# ---------------- TORCH SAFE IMPORT ----------------
try:
    import torch
    import torch.nn as nn
    from torchvision import transforms, models
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False


# ---------------- DATA MODELS ----------------

@dataclass
class BoundingBox:
    x: int
    y: int
    width: int
    height: int


@dataclass
class FaceDetection:
    detected: bool
    confidence: float = 0.0
    bounding_box: Optional[BoundingBox] = None


# ---------------- EMOTION MODEL ----------------

class RealEmotionModel:
    def __init__(self, model_path="core/models/face_emotion_model.pth"):
        # User Feedback Correction:
        # Index 0 was detected for Laughter (Happy)
        # Index 1 was detected for Neutral
        self.emotions = [
            "happy",    # Index 0
            "neutral",  # Index 1
            "angry",    # Index 2 (Swapped with Happy)
            "fear",     # Index 3 (Swapped with Neutral)
            "sad",      # Index 4
            "surprise", # Index 5
        ] 
        self.model = None
        self.device = "cpu"

        if not TORCH_AVAILABLE:
            print("❌ Torch not available")
            return

        if not os.path.exists(model_path):
            print(f"❌ Emotion model not found: {model_path}")
            return

        try:
            # ---- LOAD STATE DICT ----
            print(f"Attempting to load model from {model_path}...")
            
            # Load the file once
            checkpoint = torch.load(model_path, map_location="cpu")
            
            # Check if it's a state dict or a full model
            if isinstance(checkpoint, dict):
                # It's a state dict (weights)
                try:
                    state_dict = checkpoint
                    # If the checkpoint has a 'state_dict' key (common in PyTorch Lightning etc), extract it
                    if 'state_dict' in state_dict:
                        state_dict = state_dict['state_dict']
                        
                    model = models.resnet18(weights=None)
                    model.fc = nn.Linear(model.fc.in_features, len(self.emotions)) # 6 classes
                    
                    # Strict=False to allow ignore missing keys if minor mismatch, 
                    # but here the size mismatch was the main issue.
                    model.load_state_dict(state_dict, strict=False) 
                    self.model = model
                    print(f"✅ Emotion model loaded as ResNet18 state dict (Classes: {len(self.emotions)})")
                except Exception as e_resnet:
                    print(f"⚠️ Could not load as ResNet18 state dict: {e_resnet}")
                    raise e_resnet
            elif isinstance(checkpoint, nn.Module):
                # It's a full model object
                self.model = checkpoint
                print("✅ Emotion model loaded as Full Model object")
            else:
                raise ValueError(f"Unknown model format: {type(checkpoint)}")

            self.model.eval()
            self.device = "cpu"

            self.transforms = transforms.Compose([
                transforms.ToPILImage(),
                transforms.Resize((224, 224)), # ResNet expects 224x224
                transforms.Grayscale(num_output_channels=3),
                transforms.ToTensor(),
                # Standard ImageNet normalization
                transforms.Normalize(mean=[0.485, 0.456, 0.406],
                                     std=[0.229, 0.224, 0.225]),
            ])

        except Exception as e:
            print("❌ Emotion model load failed entirely:", e)
            print("⚠️ Falling back to Mock Emotion Model")
            self.model = None

    def predict(self, face_image):
        if self.model is None:
            # Fallback Mock Behavior
            import random
            mock_emotions = ["happy", "neutral", "surprise", "excited"] 
            t = time.time()
            idx = int(t / 2.0) % len(mock_emotions)
            return mock_emotions[idx], 0.85

        try:
            # Convert BGR (OpenCV) to RGB (PIL/Torch)
            # This is critical for correct grayscale conversion weights
            rgb_face = cv2.cvtColor(face_image, cv2.COLOR_BGR2RGB)
            
            x = self.transforms(rgb_face).unsqueeze(0)

            with torch.no_grad():
                out = self.model(x)
                probs = torch.softmax(out, dim=1)
                
                # Get detailed probabilities
                top_probs, top_idxs = torch.topk(probs, 2) # Get top 2
                
                first_conf = top_probs[0][0].item()
                first_idx = top_idxs[0][0].item()
                first_emotion = self.emotions[first_idx]
                
                second_conf = top_probs[0][1].item()
                second_idx = top_idxs[0][1].item()
                second_emotion = self.emotions[second_idx]

                # DEBUG: Print probabilities
                # debug_probs = {self.emotions[i]: float(probs[0][i].item()) for i in range(len(self.emotions))}
                # print(f"Probs: {debug_probs}")

                # SENSITIVITY BOOST:
                # If model is "kinda" neutral but sees something else, pick the something else.
                # Threshold: If Neutral is < 0.85 and Secondary is > 0.1, swap.
                if first_emotion == "neutral" and first_conf < 0.85 and second_conf > 0.10:
                    return second_emotion, second_conf
                
                return first_emotion, first_conf

        except Exception as e:
            print("Emotion inference error:", e)
            return "neutral", 0.0


# ---------------- EYE MODULE ----------------

class EyeModule:
    def __init__(self, event_bus: EventBus, registry: ModuleRegistry):
        self.event_bus = event_bus
        self.registry = registry
        self.module_id = "eye"

    
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        )

        self.emotion_model = RealEmotionModel()

        # ---- STABILITY FILTERS ----
        self.last_emotion = None
        self.last_conf = 0.0
        self.last_time = 0.0

        self.min_interval = 0.6
        self.conf_threshold = 0.55
        self.change_margin = 0.12

        self.event_bus.subscribe(self.module_id, self._on_event)

    async def _on_event(self, event: Event):
        pass


    def _analyze_frame_sync(self, frame_base64: str):
        """
        Synchronous method to handle HEAVY blocking operations (Decode, CV2, Torch)
        so it can be offloaded to a thread.
        """
        try:
            # 1. Decode Image (Blocking)
            if "," in frame_base64:
                frame_base64 = frame_base64.split(",")[1]
            image_bytes = base64.b64decode(frame_base64)
            image = cv2.imdecode(np.frombuffer(image_bytes, np.uint8), cv2.IMREAD_COLOR)
            
            if image is None: return None

            # 2. Detect Face (Blocking)
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            # Increased minNeighbors to 5 to reduce false positives (e.g. hands/arms)
            # Added minSize to ignore small background artifacts
            faces = self.face_cascade.detectMultiScale(
                gray, 
                scaleFactor=1.1, 
                minNeighbors=5, 
                minSize=(60, 60)
            )  

            if len(faces) == 0:
                return (False, None, None, None)

            x, y, w, h = faces[0]
            
            # 3. Emotion Detection (Blocking)
            face_roi = image[y:y + h, x:x + w]
            emotion, conf = self.emotion_model.predict(face_roi)

            detection = FaceDetection(
                detected=True,
                confidence=0.9,
                bounding_box=BoundingBox(x=int(x), y=int(y), width=int(w), height=int(h))
            )
            
            return (True, detection, emotion, conf)

        except Exception as e:
            print(f"Error in sync analysis: {e}")
            return None

    async def process_frame(self, frame_base64: str):
        if not self.registry.is_enabled(self.module_id):
            return

        import asyncio

        # OFFLOAD BLOCKING WORK TO THREAD
        # This prevents the FastAPI event loop from freezing
        result = await asyncio.to_thread(self._analyze_frame_sync, frame_base64)

        if result is None:
             return # Error or bad frame

        detected, detection, emotion, conf = result

        if detected:
             # Publish Vision (Face Box)
            await self._publish_vision_event(detection, frame_base64)

            # Publish Emotion
            now = time.time()
            should_publish = False
            
            if emotion != self.last_emotion:
                should_publish = True
            elif (now - self.last_time) > 0.2: 
                should_publish = True

            if should_publish:
                payload = { "emotion": emotion, "confidence": conf }
                event = Event.create(self.module_id, EventType.FACIAL_EMOTION_DETECTED, payload)
                await self.event_bus.publish(event)
                
                self.last_emotion = emotion
                self.last_conf = conf
                self.last_time = now
        else:
             # No face
             detection = FaceDetection(detected=False)
             await self._publish_vision_event(detection)


    async def _publish_vision_event(self, detection: FaceDetection, frame_base64: Optional[str] = None) -> None:
        """
        Publish a VISION_EVENT to the event bus.
        """
        # Build payload
        payload = {
            "detected": detection.detected,
            "object_type": "face" if detection.detected else None,
            "confidence": detection.confidence
        }
        
        # Add bounding box if face was detected
        if detection.bounding_box:
            payload["bounding_box"] = {
                "x": detection.bounding_box.x,
                "y": detection.bounding_box.y,
                "width": detection.bounding_box.width,
                "height": detection.bounding_box.height
            }
        
        # Attach frame if provided
        if frame_base64:
             payload["frame"] = frame_base64
             
        event = Event.create(
            source_module=self.module_id,
            type=EventType.VISION_EVENT,
            payload=payload
        )
        
        await self.event_bus.publish(event)


    async def _publish_error_event(self, error_type: str, message: str, 
                                   details: dict, recoverable: bool = True) -> None:
        """
        Publish an ERROR event to the event bus.
        """
        event = Event.create(
            source_module=self.module_id,
            type=EventType.ACTION_ERROR,
            payload={
                "error_type": error_type,
                "message": message,
                "details": details,
                "recoverable": recoverable
            }
        )
        await self.event_bus.publish(event)
