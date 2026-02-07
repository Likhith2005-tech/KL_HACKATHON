// Event Log Panel - Real-time event stream display

import { useState, useEffect, useRef } from "react";
import type { Event } from "../types";

interface EventLogProps {
  events: Event[];
  maxEvents?: number;
}

export function EventLog({ events, maxEvents = 50 }: EventLogProps) {
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const prevEventsLengthRef = useRef(events.length);

  const displayEvents = events.slice(0, maxEvents);

  // Auto-scroll to latest events when new events arrive
  useEffect(() => {
    if (autoScroll && scrollContainerRef.current && events.length > prevEventsLengthRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    prevEventsLengthRef.current = events.length;
  }, [events, autoScroll]);

  // Detect manual scrolling to disable auto-scroll
  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollTop } = scrollContainerRef.current;
      // If user scrolls away from top, disable auto-scroll
      setAutoScroll(scrollTop === 0);
    }
  };

  const getEventColor = (type: string): string => {
    const colors: Record<string, string> = {
      VISION_EVENT: "text-blue-400",
      SYSTEM_ACTION: "text-purple-400",
      SPEECH_COMPLETE: "text-green-400",
      ACTION_COMPLETE: "text-green-400",
      ACTION_ERROR: "text-red-400",
      MODULE_STATE_CHANGED: "text-yellow-400",
      FACIAL_EMOTION_DETECTED: "text-pink-400",
      VOICE_EMOTION_DETECTED: "text-orange-400",
      ERROR: "text-red-400",
    };
    return colors[type] || "text-gray-400";
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  return (
    <div className="bg-[#0a1510] rounded-lg p-4 border border-primary/20 box-glow flex flex-col relative overflow-hidden">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-display font-black text-white uppercase tracking-wider flex items-center gap-3">
          <span className="material-icons text-primary text-xl">terminal</span>
          Neural <span className="text-primary text-glow">Logs</span>
        </h2>
        <button
          onClick={() => setAutoScroll(!autoScroll)}
          className={`text-[10px] font-mono uppercase tracking-widest px-3 py-1 rounded border transition-colors ${autoScroll
            ? "border-primary text-primary bg-primary/10 shadow-[0_0_10px_rgba(0,255,136,0.2)]"
            : "border-gray-700 text-gray-500 hover:border-gray-600"
            }`}
          title={autoScroll ? "Auto-scroll enabled" : "Auto-scroll disabled"}
        >
          {autoScroll ? "Auto_Scroll: ON" : "Auto_Scroll: OFF"}
        </button>
      </div>
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="space-y-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-primary/30 scrollbar-track-black/20 font-mono text-xs"
        style={{ maxHeight: "200px", minHeight: "150px" }}
      >
        {displayEvents.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-30">
            <span className="material-icons text-4xl mb-2">data_usage</span>
            <p>AWAITING_DATA_STREAM...</p>
          </div>
        ) : (
          displayEvents.map((event) => (
            <div
              key={event.id}
              className="group flex flex-col border-l-2 border-gray-800 hover:border-primary pl-3 py-2 hover:bg-white/5 transition-colors cursor-pointer relative"
              onClick={() =>
                setExpandedEvent(expandedEvent === event.id ? null : event.id)
              }
            >
              <div className="flex items-center gap-3">
                <span className="text-gray-600 text-[10px] min-w-[60px]">{formatTimestamp(event.timestamp)}</span>
                <span className={`font-bold tracking-tight ${getEventColor(event.type)}`}>
                  [{event.type}]
                </span>
                <span className="text-gray-500 text-[10px] uppercase tracking-wider opacity-60">
                      //{event.source_module}
                </span>
              </div>

              {/* Custom formatting for Emotion Events */}
              {(event.type === 'FACIAL_EMOTION_DETECTED' || event.type === 'VOICE_EMOTION_DETECTED') ? (
                <div className="mt-1 pl-4 text-xs font-mono text-white/80">
                  Detected <span className="text-primary font-bold uppercase">{event.payload.emotion}</span> with <span className="text-primary">{Math.round(event.payload.confidence * 100)}%</span> confidence
                </div>
              ) : expandedEvent === event.id && (
                <div className="mt-2 pl-4 border-l border-gray-700/50">
                  <pre className="text-[10px] text-primary/80 overflow-x-auto whitespace-pre-wrap bg-black/40 p-2 rounded border border-gray-800/50">
                    {JSON.stringify(event.payload, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
