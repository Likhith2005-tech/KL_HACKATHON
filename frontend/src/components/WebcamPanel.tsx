
import { useEffect, useRef, useState } from "react";
import type { VisionEventPayload } from "../types";

interface WebcamPanelProps {
  eyeEnabled: boolean;
  onFrame?: (frameData: string) => void;
  detections?: VisionEventPayload[];
  emotionData?: any; // Simple type for now
}

const getEmoji = (emotion: string) => {
  if (!emotion) return '😐';
  switch (emotion.toLowerCase()) {
    case 'happy': return '😊';
    case 'sad': return '😢';
    case 'angry': return '😠';
    case 'calm': return '😌';
    case 'excited': return '🤩';
    case 'confused': return '😕';
    case 'neutral': return '😐';
    default: return '😐';
  }
};

export function WebcamPanel({
  eyeEnabled,
  onFrame,
  detections = [],
  emotionData,
}: WebcamPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<number | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);

  // Initialize webcam when Eye module is enabled
  useEffect(() => {
    if (eyeEnabled && !streamRef.current) {
      initializeWebcam();
    } else if (!eyeEnabled && streamRef.current) {
      stopWebcam();
    }

    return () => {
      stopWebcam();
    };
  }, [eyeEnabled]);

  // Start frame capture at 2 FPS when Eye is enabled
  useEffect(() => {
    if (eyeEnabled && hasPermission && onFrame) {
      // Capture frames at ~10 FPS (every 100ms) for smoother feedback
      intervalRef.current = window.setInterval(() => {
        captureFrame();
      }, 100);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [eyeEnabled, hasPermission, onFrame]);

  const initializeWebcam = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      });

      streamRef.current = stream;
      setHasPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to access webcam";
      setError(errorMessage);
      setHasPermission(false);
      console.error("Webcam access error:", err);
    }
  };

  const stopWebcam = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setHasPermission(false);
  };

  const isProcessingRef = useRef(false);
  const lastErrorTimeRef = useRef(0);

  const captureFrame = async () => {
    if (!videoRef.current || !onFrame) return;

    // Error Backoff: If an error occurred recently, skip this frame to prevent log spam
    if (Date.now() - lastErrorTimeRef.current < 2000) return;

    // Prevent frame stacking if backend is slow
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    try {
      const video = videoRef.current;

      // Create an off-screen canvas (re-using ref if possible would be better but this is fine)
      const offScreenCanvas = document.createElement('canvas');
      offScreenCanvas.width = video.videoWidth;
      offScreenCanvas.height = video.videoHeight;

      const ctx = offScreenCanvas.getContext("2d");
      if (!ctx) return;

      // Draw current video frame to canvas
      ctx.drawImage(video, 0, 0, offScreenCanvas.width, offScreenCanvas.height);

      // Convert to base64
      const frameData = offScreenCanvas.toDataURL("image/jpeg", 0.7); // Reduced quality slightly for speed

      // We wrap onFrame in a promise to wait for it (if it returns one)
      await Promise.resolve(onFrame(frameData));

      // Success means backend is reachable
      // lastErrorTimeRef.current = 0; 
    } catch (e) {
      // Set error timestamp to trigger backoff
      lastErrorTimeRef.current = Date.now();
      // console.error("Frame capture error:", e);
    } finally {
      isProcessingRef.current = false;
    }
  };

  // Draw bounding boxes for detected faces
  useEffect(() => {
    if (!canvasRef.current || !videoRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw bounding boxes for each detection
    detections.forEach((detection) => {
      if (detection.detected && detection.bounding_box) {
        const { x, y, width, height } = detection.bounding_box;

        // Scale bounding box to canvas dimensions
        const scaleX = canvas.width / video.videoWidth || 1;
        const scaleY = canvas.height / video.videoHeight || 1;

        const scaledX = x * scaleX;
        const scaledY = y * scaleY;
        const scaledWidth = width * scaleX;
        const scaledHeight = height * scaleY;

        // Draw bounding box
        ctx.strokeStyle = "#00ff00";
        ctx.lineWidth = 3;
        ctx.strokeRect(scaledX, scaledY, scaledWidth, scaledHeight);

        // Draw confidence label if available
        if (detection.confidence !== undefined) {
          ctx.fillStyle = "#00ff00";
          ctx.font = "16px monospace";
          ctx.fillText(
            `${Math.round(detection.confidence * 100)}%`,
            scaledX,
            scaledY - 5
          );
        }
      }
    });
  }, [detections]);

  return (
    <div className="bg-[#0a1510] rounded-lg p-4 border border-primary/20 box-glow relative overflow-hidden flex flex-col">
      <h2 className="text-xl font-display font-black text-white mb-2 uppercase tracking-wider flex items-center justify-between">
        <span className="flex items-center gap-3">
          <span className="material-icons text-primary text-xl">visibility</span>
          <span>Visual <span className="text-primary text-glow">Feed</span></span>
        </span>
        {eyeEnabled && hasPermission && (
          <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 rounded text-xs font-mono text-primary animate-pulse">
            <div className="w-2 h-2 bg-primary rounded-full"></div>
            LIVE_SIGNAL
          </div>
        )}
      </h2>

      <div className="relative flex-grow flex flex-col">
        {error ? (
          <div className="flex flex-col items-center justify-center flex-grow bg-black/50 border border-red-500/30 rounded p-8">
            <span className="material-icons text-4xl text-red-500 mb-2">warning</span>
            <p className="text-red-400 font-display uppercase tracking-widest text-lg">Signal Lost</p>
            <p className="text-gray-500 text-xs font-mono mt-2">{error}</p>
          </div>
        ) : eyeEnabled ? (
          <div className="relative bg-black rounded border border-primary/30 overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)] group">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-auto opacity-80 group-hover:opacity-100 transition-opacity"
            />
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
            />
            {/* Overlay Effects */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-primary/5 to-transparent opacity-30 animate-scanline"></div>
            <div className="absolute inset-0 pointer-events-none border-[0.5px] border-primary/20 opacity-50 bg-[url('https://www.transparenttextures.com/patterns/pixel-weave.png')]"></div>

            {/* Corner Markers */}
            <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-primary/50"></div>
            <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-primary/50"></div>
            <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-primary/50"></div>
            <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-primary/50"></div>

            {/* Emotion Overlay */}
            {emotionData && (
              <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md p-3 rounded-lg border border-primary/30 flex items-center gap-3 animate-slide-in">
                <div className="text-3xl filter drop-shadow-[0_0_5px_rgba(0,255,136,0.5)]">
                  {getEmoji(emotionData.emotion)}
                </div>
                <div>
                  <div className="text-xs text-gray-400 uppercase tracking-widest font-mono">Emotion</div>
                  <div className="text-lg font-bold text-white uppercase tracking-wider font-display">{emotionData.emotion}</div>
                  <div className="h-1 bg-gray-700/50 rounded-full mt-1 w-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${emotionData.confidence * 100}%` }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center flex-grow bg-black/40 rounded border border-gray-800 border-dashed min-h-[200px]">
            <span className="material-icons text-6xl text-gray-800 mb-4 animate-pulse">videocam_off</span>
            <p className="text-gray-500 font-mono text-xs uppercase tracking-[0.2em]">Visual Input Offline</p>
            <p className="text-gray-700 text-[10px] mt-1">Enable EYE module to initialize</p>
          </div>
        )}
      </div>
    </div>
  );
}
