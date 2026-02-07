
import { motion } from "framer-motion";
import type { ModuleInfo } from "../types";

interface CreatureCanvasProps {
  modules: ModuleInfo[];
  activeProcessing?: Set<string>;
}

export function CreatureCanvas({ modules, activeProcessing = new Set() }: CreatureCanvasProps) {
  // Module State
  const getModule = (id: string) => modules.find((m) => m.id === id);
  const eye = getModule("eye");
  const brain = getModule("brain");
  const mouth = getModule("mouth");
  const ear = getModule("ear");

  const isEyeEnabled = eye?.enabled ?? false;
  const isBrainEnabled = brain?.enabled ?? false;
  const isMouthEnabled = mouth?.enabled ?? false;
  const isEarEnabled = ear?.enabled ?? false;

  const isEyeProcessing = activeProcessing.has("eye");
  const isBrainProcessing = activeProcessing.has("brain");
  const isMouthProcessing = activeProcessing.has("mouth");
  const isEarProcessing = activeProcessing.has("ear");

  const COLOR_NEON = "#00ff88"; // Neon Green

  return (
    <div className="w-full h-96 bg-[#050b14] relative overflow-hidden flex items-center justify-center border border-primary/30 rounded-xl shadow-2xl">

      {/* Background Tech Grid */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[linear-gradient(rgba(0,255,136,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,136,0.05)_1px,transparent_1px)] bg-[size:40px_40px]" />

      {/* Header Label */}
      <div className="absolute top-4 left-6 z-10">
        <h3 className="font-display text-primary text-lg tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
          CHIMERA_SYS // DIAGNOSTICS
        </h3>
        <p className="font-mono text-xs text-primary/50 tracking-wider pl-4">REAL-TIME MODULE LINKAGE</p>
      </div>

      <div className="relative w-full h-full flex items-center justify-center">
        <svg viewBox="0 0 800 600" className="w-full h-full max-w-5xl">

          <defs>
            <filter id="glow-assemble" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="drop-shadow-neon" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#00ff88" floodOpacity="0.5" />
            </filter>
          </defs>

          {/* === GHOST CHASSIS (The Blueprint) === */}
          {/* This shows where the parts will stick */}
          <g opacity="0.15" stroke={COLOR_NEON} strokeWidth="1" fill="none" strokeDasharray="5 5">
            {/* Center Slot */}
            <circle cx="400" cy="300" r="50" />
            {/* Eye Slot */}
            <circle cx="280" cy="220" r="35" />
            {/* Ear Slot */}
            <path d="M 520 200 Q 560 220 520 280" />
            {/* Mouth Slot */}
            <rect x="350" y="400" width="100" height="30" rx="10" />
            {/* Spine/Neck */}
            <path d="M 400 350 L 400 500" />
            <path d="M 300 500 L 500 500" />
          </g>

          {/* === DOCKING WIRES (Only light up when connected) === */}
          <g strokeWidth="3" fill="none" strokeLinecap="round">
            {/* Brain to Eye Wire */}
            <ConnectionWire
              d="M 360 280 C 360 250, 320 280, 310 250"
              active={isBrainEnabled && isEyeEnabled}
            />
            {/* Brain to Ear Wire */}
            <ConnectionWire
              d="M 440 280 C 440 250, 480 280, 500 240"
              active={isBrainEnabled && isEarEnabled}
            />
            {/* Brain to Mouth Wire */}
            <ConnectionWire
              d="M 400 350 L 400 400"
              active={isBrainEnabled && isMouthEnabled}
            />
          </g>

          {/* === MODULE: BRAIN (The Neural Core) === */}
          <DockingModule
            enabled={isBrainEnabled}
            offPos={{ x: 400, y: -100, rotate: 180 }}
            onPos={{ x: 400, y: 300, rotate: 0 }}
          >
            <g>
              {/* Glow Border Effect */}
              {isBrainEnabled && (
                <motion.circle r="50" stroke={COLOR_NEON} strokeWidth="1" fill="none"
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: [0.3, 0.6, 0.3], scale: 1.1 }}
                  transition={{ duration: 2, repeat: Infinity }} filter="url(#glow-assemble)" />
              )}

              {/* Label */}
              <motion.text y="70" textAnchor="middle" fill={COLOR_NEON} fontSize="12" fontFamily="monospace" letterSpacing="1" fontWeight="bold"
                animate={{ opacity: isBrainEnabled ? 1 : 0 }} >BRAIN (Neural Core)</motion.text>

              {/* Outer Shell */}
              <circle r="45" fill="#050b14" stroke={COLOR_NEON} strokeWidth="2" fillOpacity="0.9" filter={isBrainEnabled ? "url(#drop-shadow-neon)" : ""} />
              <motion.circle
                r="48"
                fill="none"
                stroke={COLOR_NEON}
                strokeWidth="1"
                strokeDasharray="2 4"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                opacity="0.5"
              />

              {/* Inner Synapses */}
              <path d="M -20 -10 L 20 -10 L 0 20 Z" stroke={COLOR_NEON} strokeWidth="2" fill="none" />
              <circle cx="-20" cy="-10" r="4" fill={COLOR_NEON} />
              <circle cx="20" cy="-10" r="4" fill={COLOR_NEON} />
              <circle cx="0" cy="20" r="4" fill={COLOR_NEON} />

              {/* Central Processor */}
              <motion.circle
                r="15"
                stroke={COLOR_NEON}
                strokeWidth="2"
                fill="none"
                animate={isBrainProcessing ? { scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
              />

              {/* Data Streams */}
              {isBrainProcessing && (
                <>
                  <motion.path d="M -20 -10 L 0 20" stroke={COLOR_NEON} strokeWidth="1"
                    strokeDasharray="0 10" animate={{ strokeDashoffset: -20 }} transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }} />
                  <motion.path d="M 20 -10 L 0 20" stroke={COLOR_NEON} strokeWidth="1"
                    strokeDasharray="0 10" animate={{ strokeDashoffset: -20 }} transition={{ duration: 0.5, repeat: Infinity, ease: "linear", delay: 0.2 }} />
                </>
              )}
            </g>
          </DockingModule>

          {/* === MODULE: EYE (Cyber-Optical Sensor) === */}
          <DockingModule
            enabled={isEyeEnabled}
            offPos={{ x: 50, y: 150, rotate: -45 }}
            onPos={{ x: 280, y: 220, rotate: 0 }}
          >
            <g>
              {/* Glow Border Effect */}
              {isEyeEnabled && (
                <motion.path d="M -30 -30 L 30 -30 L 40 0 L 30 30 L -30 30 L -40 0 Z" stroke={COLOR_NEON} strokeWidth="1" fill="none"
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: [0.3, 0.6, 0.3], scale: 1.1 }}
                  transition={{ duration: 2, repeat: Infinity }} filter="url(#glow-assemble)" />
              )}
              {/* Label */}
              <motion.text y="50" textAnchor="middle" fill={COLOR_NEON} fontSize="10" fontFamily="monospace" letterSpacing="1"
                animate={{ opacity: isEyeEnabled ? 1 : 0 }} >EYE (Optic)</motion.text>

              {/* Robotic Casing */}
              <path d="M -30 -30 L 30 -30 L 40 0 L 30 30 L -30 30 L -40 0 Z" fill="#050b14" stroke={COLOR_NEON} strokeWidth="2" filter={isEyeEnabled ? "url(#drop-shadow-neon)" : ""} />

              {/* Aperture Ring */}
              <motion.circle
                r="22"
                fill="none"
                stroke={COLOR_NEON}
                strokeWidth="1"
                strokeDasharray="4 2"
                animate={isEyeProcessing ? { rotate: -360 } : {}}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              />

              {/* Lens & Iris */}
              <circle r="15" fill="#000" stroke={COLOR_NEON} strokeWidth="1" />
              <motion.circle
                r="8"
                fill={COLOR_NEON}
                animate={isEyeProcessing ? { scale: [0.8, 1.2, 0.8] } : {}}
                transition={{ duration: 0.2, repeat: Infinity }}
              />

              {/* HUD Elements */}
              <motion.path
                d="M -50 0 L -45 0 M 45 0 L 50 0 M 0 -50 L 0 -45 M 0 45 L 0 50"
                stroke={COLOR_NEON}
                strokeWidth="2"
                opacity="0.5"
              />

              {/* Scanning Laser */}
              {isEyeEnabled && isEyeProcessing && (
                <motion.path
                  d="M 0 0 L 80 0"
                  stroke={COLOR_NEON}
                  strokeWidth="4"
                  strokeOpacity="0.5"
                  animate={{ rotate: [0, 90, 180, 270, 360] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
              )}
            </g>
          </DockingModule>

          {/* === MODULE: EAR (Sonic Arrays) === */}
          <DockingModule
            enabled={isEarEnabled}
            offPos={{ x: 750, y: 150, rotate: 45 }}
            onPos={{ x: 520, y: 240, rotate: 0 }}
          >
            <g>
              {/* Glow Border Effect */}
              {isEarEnabled && (
                <motion.path d="M -25 -25 Q 0 -35 25 -25 L 20 25 Q 0 35 -20 25 Z" stroke={COLOR_NEON} strokeWidth="1" fill="none"
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: [0.3, 0.6, 0.3], scale: 1.1 }}
                  transition={{ duration: 2, repeat: Infinity }} filter="url(#glow-assemble)" />
              )}
              {/* Label */}
              <motion.text y="45" textAnchor="middle" fill={COLOR_NEON} fontSize="10" fontFamily="monospace" letterSpacing="1"
                animate={{ opacity: isEarEnabled ? 1 : 0 }} >EAR (Sonar)</motion.text>

              {/* Main Dish */}
              <path d="M -25 -25 Q 0 -35 25 -25 L 20 25 Q 0 35 -20 25 Z" fill="#050b14" stroke={COLOR_NEON} strokeWidth="2" filter={isEarEnabled ? "url(#drop-shadow-neon)" : ""} />

              {/* Receiver Grid */}
              <path d="M -15 -15 L 15 -15 M -15 0 L 15 0 M -15 15 L 15 15" stroke={COLOR_NEON} strokeWidth="1" opacity="0.5" />

              {/* Active Listener Indicator */}
              <motion.circle
                r="4"
                cx="0" cy="0"
                fill={COLOR_NEON}
                animate={isEarProcessing ? { scale: [1, 2, 1], opacity: [1, 0, 1] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
              />

              {/* Sound Wave Visualization */}
              {isEarProcessing && (
                <g>
                  {[1, 1.5, 2].map(scale => (
                    <motion.circle
                      key={scale}
                      r={20 * scale}
                      fill="none"
                      stroke={COLOR_NEON}
                      strokeWidth="1"
                      initial={{ opacity: 0.8, scale: 0.5 }}
                      animate={{ opacity: 0, scale: scale }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: (scale - 1) }}
                    />
                  ))}
                </g>
              )}
            </g>
          </DockingModule>

          {/* === MODULE: MOUTH (Vocal Synthesizer) === */}
          <DockingModule
            enabled={isMouthEnabled}
            offPos={{ x: 400, y: 700, rotate: 0 }}
            onPos={{ x: 400, y: 400, rotate: 0 }}
          >
            <g>
              {/* Glow Border Effect */}
              {isMouthEnabled && (
                <motion.rect x="-64" y="-24" width="128" height="48" rx="6" stroke={COLOR_NEON} strokeWidth="1" fill="none"
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: [0.3, 0.6, 0.3], scale: 1.1 }}
                  transition={{ duration: 2, repeat: Infinity }} filter="url(#glow-assemble)" />
              )}
              {/* Label */}
              <motion.text y="40" textAnchor="middle" fill={COLOR_NEON} fontSize="10" fontFamily="monospace" letterSpacing="1"
                animate={{ opacity: isMouthEnabled ? 1 : 0 }} >MOUTH (Vocal)</motion.text>

              <rect x="-60" y="-20" width="120" height="40" rx="4" fill="#050b14" stroke={COLOR_NEON} strokeWidth="2" filter={isMouthEnabled ? "url(#drop-shadow-neon)" : ""} />

              {/* Speaker Grille / Equalizer */}
              <g transform="translate(-50, 0)">
                {[...Array(9)].map((_, i) => (
                  <motion.rect
                    key={i}
                    x={i * 12}
                    y={-10}
                    width="8"
                    height="20"
                    fill={COLOR_NEON}
                    opacity={0.2}
                    animate={isMouthProcessing ? {
                      height: [20, Math.random() * 30 + 10, 20],
                      y: [-10, Math.random() * -15 - 5, -10],
                      opacity: [0.2, 0.8, 0.2]
                    } : {}}
                    transition={{ duration: 0.1, repeat: Infinity }}
                  />
                ))}
              </g>

              {/* Dynamic Frame */}
              <motion.rect
                x="-64" y="-24" width="128" height="48" rx="6"
                fill="none" stroke={COLOR_NEON} strokeWidth="1"
                opacity="0.5"
                animate={isMouthProcessing ? { strokeOpacity: [0.5, 1, 0.5] } : {}}
                transition={{ duration: 0.2, repeat: Infinity }}
              />
            </g>
          </DockingModule>

        </svg>

        {/* System Status Label */}
        <div className="absolute bottom-4 right-4 font-mono text-primary text-xs">
          SYSTEM_INTEGRITY: {modules.filter(m => m.enabled).length * 25}%
        </div>
      </div>
    </div>
  );
}

// --- SUBCOMPONENTS ---

interface DockingModuleProps {
  enabled: boolean;
  offPos: { x: number; y: number; rotate: number };
  onPos: { x: number; y: number; rotate: number };
  children: React.ReactNode;
}

function DockingModule({ enabled, offPos, onPos, children }: DockingModuleProps) {
  return (
    <motion.g
      initial={offPos}
      animate={enabled ? onPos : offPos}
      transition={{
        type: "spring",
        stiffness: 60, // Snappy spring
        damping: 12,    // Little bit of wobble on impact
        mass: 1
      }}
    >
      <motion.g
        animate={enabled ? { opacity: 1, filter: "url(#glow-assemble)" } : { opacity: 0.3, filter: "none" }}
      >
        {children}
      </motion.g>
    </motion.g>
  );
}

function ConnectionWire({ d, active }: { d: string; active: boolean }) {
  return (
    <>
      {/* Dark underlying cable (always visible) */}
      <path d={d} stroke="#0f172a" strokeWidth="4" />

      {/* Power surge animation */}
      <motion.path
        d={d}
        stroke="#00ff88"
        strokeWidth="2"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: active ? 1 : 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      />

      {active && (
        <motion.path
          d={d}
          stroke="white"
          strokeWidth="4"
          strokeDasharray="0 20"
          fill="none"
          animate={{ strokeDashoffset: -200 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      )}
    </>
  );
}
