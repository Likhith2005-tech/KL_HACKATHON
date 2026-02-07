import React, { useEffect, useState } from 'react';
import type { Event } from '../types';

interface EmotionData {
    emotion: string;
    confidence: number;
    reasoning: string;
    details?: {
        face: string;
        voice: string;
    };
}

interface EmotionPanelProps {
    events: Event[];
}

export function EmotionPanel({ events }: EmotionPanelProps) {
    const [currentEmotion, setCurrentEmotion] = useState<EmotionData | null>(null);

    useEffect(() => {
        // Look for the latest SYSTEM_ACTION with emotion_data
        for (const event of events) {
            if (event.type === 'SYSTEM_ACTION' && event.payload?.emotion_data) {
                setCurrentEmotion(event.payload.emotion_data as EmotionData);
                break; // Found the latest
            }
        }
    }, [events]);

    if (!currentEmotion) {
        return (
            <div className="bg-[#0a1510] rounded-lg p-6 border border-primary/20 box-glow relative overflow-hidden">
                <h2 className="text-xl font-display font-black text-white mb-4 uppercase tracking-wider flex items-center gap-3">
                    <span className="material-icons text-primary opacity-50">face</span>
                    Emotion <span className="text-primary opacity-50">Analysis</span>
                </h2>
                <div className="text-gray-600 text-sm font-mono text-center py-4">
                    WAITING FOR INPUT...
                </div>
            </div>
        );
    }

    const getEmoji = (emotion: string) => {
        switch (emotion.toLowerCase()) {
            case 'happy': return '😊';
            case 'sad': return '😢';
            case 'angry': return '😠';
            case 'calm': return '😌';
            case 'excited': return '🤩';
            case 'confused': return '😕';
            default: return '😐';
        }
    };

    const isConflict = currentEmotion.details &&
        currentEmotion.details.face !== currentEmotion.details.voice &&
        currentEmotion.details.face !== 'neutral' &&
        currentEmotion.details.voice !== 'neutral';

    return (
        <div className="bg-[#0a1510] rounded-lg p-6 border border-primary/20 box-glow relative overflow-hidden transition-all duration-300">
            <div className="absolute top-0 right-0 p-2 opacity-20 text-[10px] uppercase font-mono tracking-widest text-primary">
                Live Analysis
            </div>

            <h2 className="text-xl font-display font-black text-white mb-6 uppercase tracking-wider flex items-center gap-3">
                <span className="material-icons text-primary">face</span>
                Emotion <span className="text-primary text-glow">Analysis</span>
            </h2>

            <div className="flex items-center gap-6 mb-6">
                <div className="text-6xl animate-bounce-subtle filter drop-shadow-[0_0_10px_rgba(0,255,136,0.3)]">
                    {getEmoji(currentEmotion.emotion)}
                </div>
                <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl font-bold font-display uppercase tracking-widest text-white">
                            {currentEmotion.emotion}
                        </span>
                        <span className="text-primary font-mono text-xl font-bold">
                            {Math.round(currentEmotion.confidence * 100)}%
                        </span>
                    </div>
                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary shadow-[0_0_10px_#00ff88] transition-all duration-500 ease-out"
                            style={{ width: `${currentEmotion.confidence * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            {isConflict && (
                <div className="mb-4 bg-yellow-900/20 border-l-2 border-yellow-500 p-3 rounded-r">
                    <div className="flex items-center gap-2 text-yellow-500 mb-1">
                        <span className="material-icons text-sm">warning_amber</span>
                        <span className="text-xs font-bold uppercase tracking-wider">Conflict Detected</span>
                    </div>
                    <p className="text-xs text-yellow-200/70 font-mono">
                        Face ({currentEmotion.details?.face}) ≠ Voice ({currentEmotion.details?.voice})
                    </p>
                </div>
            )}

            <div className="bg-black/30 rounded border border-gray-800 p-3 relative">
                <div className="absolute -top-2 left-3 bg-[#0a1510] px-2 text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                    Reasoning Engine
                </div>
                <p className="text-gray-400 text-xs font-mono leading-relaxed mt-1">
                    {currentEmotion.reasoning}
                </p>
            </div>
        </div>
    );
}
