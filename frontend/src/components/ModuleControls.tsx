// Module Controls - Toggle switches for each module

import { useState } from "react";
import type { ModuleInfo } from "../types";

interface ModuleControlsProps {
  modules: ModuleInfo[];
  onToggle: (moduleId: string) => Promise<ModuleInfo>;
}

export function ModuleControls({ modules, onToggle }: ModuleControlsProps) {
  const [toggling, setToggling] = useState<string | null>(null);

  const handleToggle = async (moduleId: string) => {
    setToggling(moduleId);
    try {
      await onToggle(moduleId);
    } finally {
      setToggling(null);
    }
  };

  return (
    <div className="bg-[#0a1510] rounded-lg p-6 border border-primary/20 box-glow relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
      <h2 className="text-2xl font-display font-black text-white mb-6 uppercase tracking-wider flex items-center gap-3">
        <span className="material-icons text-primary animate-pulse-slow">settings_input_component</span>
        Module <span className="text-primary text-glow">Controls</span>
      </h2>
      <div className="space-y-4 relative z-10">
        {modules.map((module) => (
          <div
            key={module.id}
            className={`flex items-center justify-between p-4 rounded border transition-all duration-300 ${module.enabled
                ? "bg-primary/5 border-primary/50 shadow-[0_0_10px_rgba(0,255,136,0.1)]"
                : "bg-black/40 border-gray-800 hover:border-gray-700"
              }`}
          >
            <div className="flex-1">
              <h3 className={`text-lg font-bold font-display tracking-wide ${module.enabled ? "text-white" : "text-gray-500"}`}>
                {module.name}
              </h3>
              <p className="text-xs font-mono text-gray-500 uppercase tracking-widest">{module.description}</p>
            </div>
            <button
              onClick={() => handleToggle(module.id)}
              disabled={toggling === module.id}
              className={`ml-4 px-6 py-2 rounded-none clip-path-polygon font-bold uppercase tracking-widest text-xs transition-all ${module.enabled
                  ? "bg-primary text-black hover:bg-white hover:shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white"
                } ${toggling === module.id ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {toggling === module.id ? "INIT..." : module.enabled ? "ACTIVE" : "OFFLINE"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
