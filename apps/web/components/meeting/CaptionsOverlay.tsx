// components/meeting/CaptionsOverlay.tsx
// Live captions using Web Speech API — fixed bottom-center overlay

"use client";

import { useState, useEffect, useRef } from "react";
import { useMeetingStore } from "@/store/meetingStore";

export default function CaptionsOverlay() {
  const [caption, setCaption] = useState("");
  const recognitionRef = useRef<any>(null);
  const { isCaptionsOn } = useMeetingStore();

  useEffect(() => {
    if (!isCaptionsOn) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setCaption("");
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setCaption("Captions not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }
      setCaption(interim || final);

      // Clear after 5 seconds of silence
      if (final) {
        setTimeout(() => setCaption(""), 5000);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === "not-allowed") {
        setCaption("Microphone access denied for captions.");
      }
    };

    recognition.onend = () => {
      // Restart if captions are still enabled
      if (isCaptionsOn && recognitionRef.current) {
        try {
          recognition.start();
        } catch {}
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch {}

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    };
  }, [isCaptionsOn]);

  if (!isCaptionsOn || !caption) return null;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 max-w-2xl px-4">
      <div className="bg-black/85 backdrop-blur-sm rounded-xl px-6 py-3 text-center">
        <p className="text-white text-base leading-relaxed">{caption}</p>
      </div>
    </div>
  );
}
