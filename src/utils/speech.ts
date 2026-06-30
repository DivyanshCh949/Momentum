/**
 * Web Speech API helper utilities for Speech-to-Text (STT) and Text-to-Speech (TTS)
 */

export function speakText(text: string, onStart?: () => void, onEnd?: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    console.warn("Speech synthesis not supported in this browser.");
    return;
  }

  // Cancel any ongoing speech first
  window.speechSynthesis.cancel();

  // Strip markdown formatting for cleaner audio
  const cleanText = text
    .replace(/\*\*?/g, "") // remove bold/italic markdown
    .replace(/#+\s/g, "") // remove headers
    .replace(/-\s/g, "") // remove bullet lists
    .trim();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  
  // Try to find a nice, natural-sounding English voice if available
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(v => 
    v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Natural"))
  ) || voices.find(v => v.lang.startsWith("en"));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.rate = 1.0; // standard reading speed
  utterance.pitch = 1.05; // slightly friendly, energetic pitch

  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export class SpeechRecognizer {
  private recognition: any = null;
  private isListening: boolean = false;

  constructor() {
    if (typeof window === "undefined") return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = "en-US";
    }
  }

  public isSupported(): boolean {
    return !!this.recognition;
  }

  public start(onResult: (text: string) => void, onEnd?: () => void, onError?: (err: any) => void) {
    if (!this.recognition) {
      if (onError) onError(new Error("Speech recognition not supported in this browser."));
      return;
    }

    if (this.isListening) return;

    this.recognition.onstart = () => {
      this.isListening = true;
    };

    this.recognition.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript;
      onResult(resultText);
    };

    this.recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (onError) onError(event);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      if (onEnd) onEnd();
    };

    try {
      this.recognition.start();
    } catch (e) {
      console.error("Failed to start speech recognition:", e);
      if (onError) onError(e);
    }
  }

  public stop() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }
}
