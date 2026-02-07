// Ear Module - Speech-to-text using Web Speech API

import { apiClient } from "../api/client";

// Define SpeechRecognition types since they might not be in standard lib
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: any) => void;
  onend: () => void;
}

declare global {
  interface Window {
    webkitSpeechRecognition: {
      new(): SpeechRecognition;
    };
    SpeechRecognition: {
      new(): SpeechRecognition;
    };
  }
}

export class EarModule {
  private recognition: SpeechRecognition | null = null;
  private isListening: boolean = false;
  private onStateChange: ((isListening: boolean) => void) | null = null;
  private onInterimResult: ((text: string) => void) | null = null;
  private onError: ((error: string) => void) | null = null;

  constructor() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.setupRecognition();
    } else {
      console.error("Web Speech API not supported in this browser");
      // Ideally we should notify the user via UI
    }
  }

  private setupRecognition() {
    if (!this.recognition) return;

    this.recognition.continuous = true; // Keep listening
    this.recognition.interimResults = true; // Show what is being heard
    this.recognition.lang = 'en-US';

    this.recognition.onresult = async (event: SpeechRecognitionEvent) => {
      const result = event.results[event.resultIndex]; // The Result object has isFinal
      const alternative = result[0]; // The Alternative object has transcript
      const transcript = alternative.transcript;
      const confidence = alternative.confidence;

      console.log(`Ear heard (${result.isFinal ? 'Final' : 'Interim'}): "${transcript}"`);

      if (this.onInterimResult) {
        this.onInterimResult(transcript);
      }

      if (result.isFinal && transcript.trim().length > 0) {
        await this.publishHearingEvent(transcript, confidence);
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      if (this.onError) {
        this.onError(event.error);
      }
      this.stop();
    };

    this.recognition.onend = () => {
      // If we are supposed to be listening, restart
      if (this.isListening) {
        console.log("Speech recognition ended, restarting...");
        try {
          this.recognition?.start();
        } catch (e) {
          console.error("Failed to restart recognition:", e);
          this.isListening = false;
          if (this.onStateChange) this.onStateChange(false);
        }
      } else {
        if (this.onStateChange) this.onStateChange(false);
      }
    };
  }

  public start() {
    if (this.recognition && !this.isListening) {
      try {
        this.recognition.start();
        this.isListening = true;
        console.log("EarModule: Started listening");
        if (this.onStateChange) {
          this.onStateChange(true);
        }
      } catch (error) {
        console.error("Failed to start speech recognition:", error);
      }
    }
  }

  public stop() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
      if (this.onStateChange) {
        this.onStateChange(false);
      }
    }
  }

  public toggle() {
    if (this.isListening) {
      this.stop();
    } else {
      this.start();
    }
  }

  public setOnStateChange(callback: (isListening: boolean) => void) {
    this.onStateChange = callback;
  }

  public setInterimResultCallback(callback: (text: string) => void) {
    this.onInterimResult = callback;
  }

  public setOnErrorCallback(callback: (error: string) => void) {
    this.onError = callback;
  }

  private async publishHearingEvent(text: string, confidence: number) {
    try {
      await apiClient.publishEvent({
        source_module: "ear",
        type: "HEARING_EVENT",
        payload: {
          text,
          confidence,
          isFinal: true
        }
      });

      // Simulate Voice Emotion Detection
      await this.publishVoiceEmotion(text);

    } catch (error) {
      console.error("Failed to publish HEARING_EVENT:", error);
    }
  }

  private async publishVoiceEmotion(text: string) {
    // Simple heuristic simulation for demo purposes
    const lowerText = text.toLowerCase();
    let emotion = "neutral";
    let conf = 0.6;

    if (lowerText.includes("happy") || lowerText.includes("excited") || lowerText.includes("great")) {
      emotion = "excited";
      conf = 0.85;
    } else if (lowerText.includes("sad") || lowerText.includes("bad") || lowerText.includes("depressed")) {
      emotion = "sad";
      conf = 0.88;
    } else if (lowerText.includes("angry") || lowerText.includes("hate") || lowerText.includes("mad")) {
      emotion = "angry";
      conf = 0.90;
    } else if (lowerText.includes("confuse") || lowerText.includes("what")) {
      emotion = "confused";
      conf = 0.75;
    }

    try {
        await apiClient.publishEvent({
            source_module: "ear",
            type: "VOICE_EMOTION_DETECTED",
            payload: {
                emotion: emotion,
                confidence: conf
            }
        });
        console.log(`EarModule: Published simulated voice emotion: ${emotion}`);
    } catch (err) {
        console.error("Failed to publish voice emotion", err);
    }
  }
}

