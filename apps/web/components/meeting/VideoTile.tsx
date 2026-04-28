// components/meeting/VideoTile.tsx
// Individual video tile — renders video element with name, mute indicator, and speaking border

"use client";

import { useRef, useEffect } from "react";
import { Mic, MicOff, Crown, Wifi, WifiOff } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";

interface VideoTileProps {
  stream: MediaStream | null;
  userName: string;
  isLocal?: boolean;
  isMuted?: boolean;
  isVideoOff?: boolean;
  isHost?: boolean;
  isSpeaking?: boolean;
  connectionQuality?: "excellent" | "good" | "poor" | "disconnected";
}

export default function VideoTile({
  stream,
  userName,
  isLocal = false,
  isMuted = false,
  isVideoOff = false,
  isHost = false,
  isSpeaking = false,
  connectionQuality = "excellent",
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div
      className={`relative rounded-xl overflow-hidden bg-zinc-900 group transition-all duration-300 ${
        isSpeaking ? "animate-speaking" : ""
      } ${isLocal ? "transform scale-x-[-1]" : ""}`}
    >
      {/* Video Element */}
      {stream && !isVideoOff ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900 min-h-[200px]">
          <Avatar className="w-20 h-20">
            <AvatarFallback className="text-2xl bg-gradient-to-br from-blue-600 to-purple-600">
              {getInitials(userName)}
            </AvatarFallback>
          </Avatar>
        </div>
      )}

      {/* Gradient overlay at bottom */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />

      {/* Name label */}
      <div className="absolute bottom-2 left-2 flex items-center gap-2">
        {isHost && (
          <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center" title="Host">
            <Crown className="w-3.5 h-3.5 text-amber-500" />
          </div>
        )}
        <span className="text-sm font-medium text-white bg-black/40 px-2 py-1 rounded-md backdrop-blur-sm">
          {isLocal ? `${userName} (You)` : userName}
        </span>
      </div>

      {/* Mute indicator */}
      <div className="absolute bottom-2 right-2">
        {isMuted ? (
          <div className="w-7 h-7 rounded-full bg-red-500/80 flex items-center justify-center backdrop-blur-sm">
            <MicOff className="w-3.5 h-3.5 text-white" />
          </div>
        ) : (
          <div className="w-7 h-7 rounded-full bg-zinc-800/60 flex items-center justify-center backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
            <Mic className="w-3.5 h-3.5 text-white" />
          </div>
        )}
      </div>

      {/* Connection quality indicator */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div
          className={`w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-sm ${
            connectionQuality === "excellent"
              ? "bg-emerald-500/20 text-emerald-500"
              : connectionQuality === "good"
              ? "bg-yellow-500/20 text-yellow-500"
              : connectionQuality === "poor"
              ? "bg-red-500/20 text-red-500"
              : "bg-zinc-800/60 text-zinc-500"
          }`}
        >
          {connectionQuality === "disconnected" ? (
            <WifiOff className="w-3.5 h-3.5" />
          ) : (
            <Wifi className="w-3.5 h-3.5" />
          )}
        </div>
      </div>

      {/* "You" label for local */}
      {isLocal && (
        <div className="absolute top-2 left-2">
          <span className="text-[10px] font-medium text-zinc-400 bg-zinc-900/80 px-2 py-0.5 rounded backdrop-blur-sm">
            You
          </span>
        </div>
      )}
    </div>
  );
}
