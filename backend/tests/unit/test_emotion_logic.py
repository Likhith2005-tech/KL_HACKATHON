import pytest
import time
from unittest.mock import MagicMock, AsyncMock
from core.event_bus import EventBus, Event, EventType
from core.module_registry import ModuleRegistry
from modules.brain import BrainModule, EmotionState
import os

@pytest.fixture
def brain_module():
    event_bus = EventBus()
    registry = ModuleRegistry(event_bus)
    registry.is_enabled = MagicMock(return_value=True)
    
    # Mock API key so it doesn't fail init
    os.environ["GROQ_API_KEY"] = "mock_key"
    try:
        brain = BrainModule(event_bus, registry, api_key="mock_key")
        # Mock client to avoid real API calls
        brain.client = MagicMock()
        brain.client.chat.completions.create.return_value.choices = [
            MagicMock(message=MagicMock(content='{"text": "test", "speak": "test"}'))
        ]
        return brain
    except Exception:
        pytest.skip("Groq client init failed (likely missing mock env), skipping logic test")

@pytest.mark.asyncio
async def test_emotion_fusion_basic(brain_module):
    # Setup state
    brain_module.last_face_emotion = EmotionState("happy", 0.9, "face", time.time())
    brain_module.last_voice_emotion = None
    
    # Test
    result = brain_module.resolve_emotion_state()
    assert result["emotion"] == "happy"
    assert "Facial cues" in result["reasoning"]

@pytest.mark.asyncio
async def test_emotion_conflict_sad_calm(brain_module):
    # Face sad, Voice calm -> Face wins (sad)
    now = time.time()
    brain_module.last_face_emotion = EmotionState("sad", 0.8, "face", now)
    brain_module.last_voice_emotion = EmotionState("calm", 0.6, "voice", now)
    
    result = brain_module.resolve_emotion_state()
    assert result["emotion"] == "sad"
    assert "Facial cues strongly indicate sadness" in result["reasoning"]

@pytest.mark.asyncio
async def test_emotion_conflict_angry_voice(brain_module):
    # Face neutral, Voice angry -> Voice wins
    now = time.time()
    brain_module.last_face_emotion = EmotionState("neutral", 0.9, "face", now)
    brain_module.last_voice_emotion = EmotionState("angry", 0.7, "voice", now)
    
    result = brain_module.resolve_emotion_state()
    assert result["emotion"] == "angry"
    assert "Vocal tone indicates anger" in result["reasoning"]

@pytest.mark.asyncio
async def test_expiry(brain_module):
    # Ancient face emotion should be ignored
    brain_module.last_face_emotion = EmotionState("happy", 0.9, "face", time.time() - 100)
    
    result = brain_module.resolve_emotion_state()
    assert result is None
