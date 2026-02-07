import { useModules } from "./hooks/useModules";
import { useEventStream } from "./hooks/useEventStream";
import {
  CreatureCanvas,
  ModuleControls,
  EventLog,
  WebcamPanel,
  SplashScreen,
} from "./components";
import { MouthModule } from "./modules/MouthModule";
import { EarModule } from "./modules/EarModule";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "./api/client";
import type { VisionEventPayload } from "./types";

function App() {
  const { modules, loading, error, toggleModule } = useModules();
  const { events, connected } = useEventStream();
  const mouthModuleRef = useRef<MouthModule | null>(null);
  const earModuleRef = useRef<EarModule | null>(null);
  const [activeProcessing, setActiveProcessing] = useState<Set<string>>(new Set());
  const [detections, setDetections] = useState<VisionEventPayload[]>([]);
  const [currentEmotion, setCurrentEmotion] = useState<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [showSplash, setShowSplash] = useState(true);

  const eyeModule = modules.find((m) => m.id === "eye");
  const eyeEnabled = eyeModule?.enabled || false;

  const mouthModule = modules.find((m) => m.id === "mouth");
  const mouthEnabled = mouthModule?.enabled || false;

  const earModule = modules.find((m) => m.id === "ear");
  const earEnabled = earModule?.enabled || false;

  // Track active processing based on recent events
  useEffect(() => {
    if (events.length === 0) return;

    const latestEvent = events[0];
    const processing = new Set<string>();

    // Check for vision events (Eye is processing)
    if (latestEvent.type === "VISION_EVENT") {
      processing.add("eye");
      // Update detections for WebcamPanel
      const payload = latestEvent.payload as VisionEventPayload;
      setDetections([payload]);
    }

    // Check for system action events (Brain is processing)
    if (latestEvent.type === "SYSTEM_ACTION") {
      processing.add("brain");

      // Capture emotion data if available
      if (latestEvent.payload?.emotion_data) {
        setCurrentEmotion(latestEvent.payload.emotion_data);
      }
    }

    // DIRECT CONNECTION: Update emotion state immediately from Eye module
    if (latestEvent.type === "FACIAL_EMOTION_DETECTED") {
      // Check payload structure. Eye module sends { emotion: string, confidence: number }
      setCurrentEmotion(latestEvent.payload);
    }

    setActiveProcessing(processing);

    // Clear processing indicators after a delay
    const timeout = setTimeout(() => {
      setActiveProcessing(new Set());
    }, 2000);

    return () => clearTimeout(timeout);
  }, [events]);

  // Initialize MouthModule
  useEffect(() => {
    if (!mouthModuleRef.current) {
      mouthModuleRef.current = new MouthModule();
      mouthModuleRef.current.initialize();
    }

    return () => {
      if (mouthModuleRef.current) {
        mouthModuleRef.current.destroy();
        mouthModuleRef.current = null;
      }
    };
  }, []);

  // Initialize EarModule
  useEffect(() => {
    if (!earModuleRef.current) {
      earModuleRef.current = new EarModule();
      earModuleRef.current.setOnStateChange(setIsListening);
      earModuleRef.current.setOnErrorCallback((err) => {
        console.error("EarModule Error:", err);
        setInterimText(`Error: ${err}`);
        setTimeout(() => setInterimText(""), 5000);
      });
      earModuleRef.current.setInterimResultCallback((text) => {
        setInterimText(text);
        if (text.length > 0) {
          setTimeout(() => setInterimText(""), 5000);
        }
      });
    }
  }, []);

  // Update MouthModule enabled state
  useEffect(() => {
    if (mouthModuleRef.current) {
      mouthModuleRef.current.setEnabled(mouthEnabled);
    }
  }, [mouthEnabled]);

  // Update EarModule enabled state
  useEffect(() => {
    if (earModuleRef.current) {
      if (earEnabled) {
        earModuleRef.current.start();
      } else {
        earModuleRef.current.stop();
      }
    }
  }, [earEnabled]);

  // Handle events for MouthModule
  useEffect(() => {
    if (mouthModuleRef.current && events.length > 0) {
      const latestEvent = events[0];
      mouthModuleRef.current.handleEvent(latestEvent);
    }
  }, [events]);

  // Handle webcam frame capture and send to backend
  const handleFrame = async (frameData: string) => {
    if (!eyeEnabled) return;

    try {
      await apiClient.processVisionFrame({ frame: frameData });
    } catch (err) {
      // console.error("Failed to process vision frame:", err); // Optional: Comment out to reduce browser console noise
      throw err; // Propagate to WebcamPanel for backoff
    }
  };

  if (showSplash) {
    return <SplashScreen onEnter={() => setShowSplash(false)} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-dark text-white flex items-center justify-center font-mono relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none crt-overlay"></div>
        <div className="text-center z-10 relative">
          <div className="text-6xl text-primary mb-6 animate-pulse glow-text">⚡</div>
          <p className="text-primary-dim font-display tracking-[0.3em] text-xl uppercase animate-pulse">Initializing System...</p>
          <div className="mt-4 h-1 w-48 bg-gray-800 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-primary w-full animate-progress origin-left"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background-dark text-white flex items-center justify-center font-mono relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none crt-overlay"></div>
        <div className="text-center z-10 p-8 border border-red-500/30 bg-black/40 rounded-lg box-glow-red backdrop-blur-sm max-w-lg">
          <div className="text-6xl text-red-500 mb-6 material-icons">warning</div>
          <p className="text-red-400 font-display uppercase tracking-widest text-xl mb-4">System Failure</p>
          <p className="text-gray-400 font-mono text-sm mb-6 border-l-2 border-red-500/50 pl-4 py-2 bg-black/30 text-left">
            Error: {error.message}
          </p>
          <p className="text-gray-600 text-[10px] uppercase tracking-[0.2em]">
            Backend connection lost on port 8000
          </p>
          <button onClick={() => window.location.reload()} className="mt-8 px-8 py-3 bg-red-900/20 border border-red-500 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300 font-bold uppercase tracking-widest text-xs rounded">
            Reboot System
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-dark text-white p-6 font-mono selection:bg-primary selection:text-black bg-circuit-pattern flex flex-col">
      <div className="fixed inset-0 z-0 opacity-10 pointer-events-none crt-overlay"></div>

      {/* Header */}
      <header className="mb-8 relative z-10 border-b border-primary/20 pb-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-shrink-0 text-center md:text-left">
            <h1 className="text-5xl md:text-6xl font-display font-black text-primary tracking-tighter text-glow mb-2 uppercase flex items-center gap-4">
              <span className="material-icons text-5xl opacity-80">science</span>
              <span>EmotionSense<span className="text-white opacity-90 pl-3">AI</span></span>
            </h1>
            <div className="flex items-center justify-center md:justify-start gap-3 pl-1">
              <div className="h-2 w-2 bg-primary animate-pulse shadow-[0_0_5px_#00ff88]"></div>
              <p className="text-primary-dim text-xs uppercase tracking-[0.4em] font-bold">Advanced Emotion Recognition <span className="text-white/30">v1.0</span></p>
            </div>
          </div>

          <div className="flex items-center gap-6 flex-wrap justify-center">
            {/* Brain Status Badge */}
            <div className={`px-5 py-3 rounded border transition-all duration-300 flex items-center gap-3 ${activeProcessing.has("brain")
              ? "bg-purple-900/20 border-purple-500 text-purple-300 animate-pulse shadow-[0_0_15px_rgba(168,85,247,0.4)]"
              : "bg-black/40 border-gray-800 text-gray-500"
              }`}>
              <span className="material-icons text-2xl">{activeProcessing.has("brain") ? "psychology" : "psychology_alt"}</span>
              <div className="flex flex-col leading-none">
                <span className="text-[10px] uppercase opacity-50 tracking-wider">Cortex Status</span>
                <span className="font-display font-bold text-sm tracking-widest">{activeProcessing.has("brain") ? "PROCESSING" : "STANDBY"}</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Interim Text Display */}
              {isListening && interimText && (
                <div className="absolute top-32 right-8 z-50 bg-black/90 backdrop-blur-md px-6 py-4 rounded border-l-4 border-primary text-glow max-w-md shadow-[0_0_30px_rgba(0,0,0,0.8)] animate-slide-in">
                  <p className="text-primary-dim text-[10px] uppercase tracking-widest mb-1">Incoming Transmission...</p>
                  <p className="text-white text-lg font-mono italic">"{interimText}"</p>
                </div>
              )}

              <button
                onClick={() => earModuleRef.current?.toggle()}
                className={`group px-6 py-3 rounded border font-bold transition-all flex items-center gap-3 uppercase tracking-wider text-sm relative overflow-hidden ${isListening
                  ? "bg-red-900/20 border-red-500 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:bg-red-500 hover:text-white"
                  : "bg-black/40 border-gray-700 text-gray-400 hover:border-primary hover:text-primary hover:shadow-[0_0_15px_rgba(0,255,136,0.2)]"
                  }`}
              >
                <span className={`material-icons text-xl ${isListening ? "animate-pulse" : ""}`}>{isListening ? "mic" : "mic_off"}</span>
                <span>{isListening ? "Listening..." : "Enable Mic"}</span>
              </button>

              <div className="hidden md:flex flex-col items-end border-l border-gray-800 pl-4 h-10 justify-center">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${connected ? "bg-primary shadow-[0_0_8px_#00ff88]" : "bg-red-500 shadow-[0_0_8px_#ef4444]"
                      }`}
                  />
                  <span className={`text-xs font-bold tracking-widest uppercase ${connected ? "text-primary" : "text-red-500"}`}>
                    {connected ? "Online" : "Offline"}
                  </span>
                </div>
                <span className="text-[10px] text-gray-600 font-mono tracking-wider">PING: 24ms</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          <CreatureCanvas modules={modules} activeProcessing={activeProcessing} />
          <ModuleControls modules={modules} onToggle={toggleModule} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <WebcamPanel
            eyeEnabled={eyeEnabled}
            onFrame={handleFrame}
            detections={detections}
            emotionData={currentEmotion}
          />
          {/* EmotionPanel is now integrated into WebcamPanel if desired, or can be kept separate */}
          <EventLog events={events} />
        </div >
      </div >
    </div >
  );
}

export default App;
