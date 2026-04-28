// components/meeting/ScreenShare.tsx
// Screen sharing indicator — shows when screen is being shared

"use client";

import { Monitor } from "lucide-react";

interface ScreenShareProps {
  isSharing: boolean;
  sharerName?: string;
}

export default function ScreenShare({ isSharing, sharerName }: ScreenShareProps) {
  if (!isSharing) return null;

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
      <div className="flex items-center gap-2 bg-blue-600/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm text-white shadow-lg">
        <Monitor className="w-4 h-4" />
        <span>{sharerName ? `${sharerName} is presenting` : "You are presenting"}</span>
        <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
      </div>
    </div>
  );
}
