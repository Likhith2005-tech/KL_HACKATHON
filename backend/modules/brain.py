import os
import time
import json
from dataclasses import dataclass
from typing import Optional, List
from groq import Groq
from core.event_bus import Event, EventBus, EventType
from core.module_registry import ModuleRegistry
from dataclasses import dataclass
from typing import Optional

@dataclass
class BrainResponse:
    text: str
    speak: Optional[str] = None
    open_url: Optional[str] = None
    reasoning: Optional[str] = None

@dataclass
class EmotionState:
    emotion: str
    confidence: float
    timestamp: float


class BrainModule:
    def __init__(self, event_bus: EventBus, registry: ModuleRegistry, api_key=None):
        self.event_bus = event_bus
        self.registry = registry
        self.module_id = "brain"

        api_key = api_key or os.getenv("GROQ_API_KEY")
        self.client = Groq(api_key=api_key)

        self.emotion_buffer: List[EmotionState] = []
        self.buffer_size = 10
        self.lock_time = 2.0
        self.last_decision_time = 0
        self.current_emotion = None

        self.event_bus.subscribe(self.module_id, self.on_event)

    async def on_event(self, event: Event):
        if event.type == EventType.FACIAL_EMOTION_DETECTED:
            self.emotion_buffer.append(
                EmotionState(
                    emotion=event.payload["emotion"],
                    confidence=event.payload["confidence"],
                    timestamp=time.time(),
                )
            )
            self.emotion_buffer = self.emotion_buffer[-self.buffer_size:]
            return

        if event.type == EventType.HEARING_EVENT:
            await self.respond(event)

    def resolve_emotion(self):
        now = time.time()
        if self.current_emotion and now - self.last_decision_time < self.lock_time:
            return self.current_emotion

        if not self.emotion_buffer:
            return None

        scores = {}
        for e in self.emotion_buffer:
            scores[e.emotion] = scores.get(e.emotion, 0) + e.confidence

        final = max(scores, key=scores.get)
        conf = scores[final] / len(self.emotion_buffer)

        self.current_emotion = {
            "emotion": final,
            "confidence": round(conf, 2),
            "reasoning": f"Emotion stabilized over {len(self.emotion_buffer)} frames",
        }
        self.last_decision_time = now
        return self.current_emotion

    async def respond(self, event: Event):
        emotion = self.resolve_emotion()

        prompt = "Respond empathetically."
        if emotion:
            prompt += f" User emotion: {emotion['emotion']}."

        try:
            if self.client.api_key == "mock_key_for_demo":
                raise Exception("Using mock key")

            res = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=100,
            )
            response_text = res.choices[0].message.content
        except Exception as e:
            print(f"Brain API Error (or Mock): {e}")
            response_text = "I am listening... (Brain running in Mock Mode)"
            if emotion:
                response_text = f"I see you are feeling {emotion['emotion']}."

        payload = {
            "text": response_text,
            "emotion_data": emotion,
        }

        await self.event_bus.publish(
            Event.create(self.module_id, EventType.SYSTEM_ACTION, payload)
        )
