# ChimeraForge Backend - FastAPI Application

import asyncio
import json
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from core.event_bus import Event, EventBus, EventType
from core.module_registry import ModuleInfo, ModuleRegistry
try:
    from modules.eye import EyeModule
except ImportError as e:
    print(f"❌ Failed to import EyeModule: {e}")
    EyeModule = None
from modules.brain import BrainModule

# -------------------- ENV --------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

# -------------------- MODELS --------------------

class PublishEventRequest(BaseModel):
    source_module: str
    type: str
    payload: dict


class VisionFrameRequest(BaseModel):
    frame: str


class VisionFrameResponse(BaseModel):
    events_generated: List[dict]
    processing_time_ms: float


# -------------------- GLOBALS --------------------

event_bus: EventBus
module_registry: ModuleRegistry
eye_module: EyeModule
brain_module: Optional[BrainModule] = None

# -------------------- LIFESPAN --------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    global event_bus, module_registry, eye_module, brain_module

    event_bus = EventBus(max_log_size=1000)
    module_registry = ModuleRegistry()

    module_registry = ModuleRegistry()

    if EyeModule:
        eye_module = EyeModule(event_bus, module_registry)
        print("✅ Eye Module initialized")
    else:
        eye_module = None
        print("⚠️ Eye Module DISABLED (Import failed)")

    try:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            print("ℹ️  Brain running in Offline Demo Mode (No API Key detected)")
            api_key = "mock_key_for_demo"
            
        brain_module = BrainModule(event_bus, module_registry, api_key)
        print("Brain module initialized")

    except Exception as e:
        print("Brain init failed:", e)

    try:
        yield
    except asyncio.CancelledError:
        pass  # Suppress noise during shutdown

# -------------------- APP --------------------

app = FastAPI(
    title="ChimeraForge",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------- HELPERS --------------------

def event_to_dict(e: Event) -> dict:
    return {
        "id": e.id,
        "source_module": e.source_module,
        "type": e.type,
        "timestamp": e.timestamp.isoformat(),
        "payload": e.payload,
    }

def module_info_to_dict(m: ModuleInfo) -> dict:
    return {
        "id": m.id,
        "name": m.name,
        "description": m.description,
        "enabled": m.enabled,
        "capabilities": m.capabilities,
    }

# -------------------- ROUTES --------------------

@app.get("/")
def root():
    return {"status": "ok"}

@app.get("/health")
def health():
    return {
        "time": datetime.now(timezone.utc).isoformat(),
        "modules": len(module_registry.get_all_modules()),
        "events": len(event_bus.get_all_events()),
    }

@app.get("/api/modules")
def get_modules():
    return [module_info_to_dict(m) for m in module_registry.get_all_modules()]

@app.post("/api/modules/{module_id}/toggle")
async def toggle_module(module_id: str):
    module = module_registry.toggle_module(module_id)
    if not module:
        raise HTTPException(404, "Module not found")

    await event_bus.publish(
        Event.create(
            "system",
            EventType.MODULE_STATE_CHANGED,
            {"module_id": module_id, "enabled": module.enabled},
        )
    )
    return module_info_to_dict(module)

@app.post("/api/events")
async def publish_event(req: PublishEventRequest):
    event = Event.create(req.source_module, req.type, req.payload)
    await event_bus.publish(event)
    return event_to_dict(event)

@app.post("/api/vision/frame", response_model=VisionFrameResponse)
async def vision_frame(req: VisionFrameRequest):
    import time
    start = time.time()

    if eye_module is None:
         return VisionFrameResponse(
            events_generated=[],
            processing_time_ms=0.0,
        )

    before = len(event_bus.get_all_events())
    await eye_module.process_frame(req.frame)
    await asyncio.sleep(0.05)

    after = event_bus.get_all_events()[before:]
    return VisionFrameResponse(
        events_generated=[event_to_dict(e) for e in after],
        processing_time_ms=(time.time() - start) * 1000,
    )

@app.get("/api/events/stream")
async def event_stream():
    async def generator():
        idx = len(event_bus.get_all_events())
        try:
            while True:
                events = event_bus.get_all_events()
                if len(events) > idx:
                    for e in events[idx:]:
                        yield f"data: {json.dumps(event_to_dict(e))}\n\n"
                    idx = len(events)
                await asyncio.sleep(0.1)
        except asyncio.CancelledError:
            return  # ✅ critical fix

    return StreamingResponse(
        generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache", 
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no" # Disable buffering in Nginx/proxies
        },
    )


if __name__ == "__main__":
    import uvicorn
    # Use generic 0.0.0.0 to listen on all interfaces, port 8000
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
