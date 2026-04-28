// components/meeting/ControlsBar.tsx
// Meeting control bar — mic, camera, screen share, chat, participants, record, captions, end call

"use client";

import { useEffect } from "react";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  MonitorOff,
  MessageSquare,
  Users,
  Circle,
  PhoneOff,
  Subtitles,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useMeetingStore } from "@/store/meetingStore";
import { useChatStore } from "@/store/chatStore";

interface ControlsBarProps {
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onToggleRecording: () => void;
  onEndCall: () => void;
}

export default function ControlsBar({
  onToggleMute,
  onToggleVideo,
  onToggleScreenShare,
  onToggleRecording,
  onEndCall,
}: ControlsBarProps) {
  const {
    isMuted,
    isVideoOff,
    isScreenSharing,
    isRecording,
    isCaptionsOn,
    isChatOpen,
    isParticipantsOpen,
    toggleMute,
    toggleVideo,
    toggleScreenShare,
    toggleRecording,
    toggleCaptions,
    toggleChat,
    toggleParticipants,
    participants,
  } = useMeetingStore();

  const { unreadCount } = useChatStore();

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key.toLowerCase()) {
        case "m":
          onToggleMute();
          toggleMute();
          break;
        case "v":
          onToggleVideo();
          toggleVideo();
          break;
        case "s":
          onToggleScreenShare();
          toggleScreenShare();
          break;
        case "c":
          toggleChat();
          break;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onToggleMute, onToggleVideo, onToggleScreenShare, toggleMute, toggleVideo, toggleScreenShare, toggleChat]);

  const controls = [
    {
      id: "mic-toggle",
      icon: isMuted ? MicOff : Mic,
      label: isMuted ? "Unmute" : "Mute",
      shortcut: "M",
      active: !isMuted,
      danger: isMuted,
      onClick: () => {
        onToggleMute();
        toggleMute();
      },
    },
    {
      id: "camera-toggle",
      icon: isVideoOff ? VideoOff : Video,
      label: isVideoOff ? "Turn on camera" : "Turn off camera",
      shortcut: "V",
      active: !isVideoOff,
      danger: isVideoOff,
      onClick: () => {
        onToggleVideo();
        toggleVideo();
      },
    },
    {
      id: "screen-share-toggle",
      icon: isScreenSharing ? MonitorOff : Monitor,
      label: isScreenSharing ? "Stop sharing" : "Share screen",
      shortcut: "S",
      active: isScreenSharing,
      danger: false,
      onClick: () => {
        onToggleScreenShare();
        toggleScreenShare();
      },
    },
    {
      id: "chat-toggle",
      icon: MessageSquare,
      label: "Chat",
      shortcut: "C",
      active: isChatOpen,
      danger: false,
      badge: unreadCount > 0 ? unreadCount : undefined,
      onClick: toggleChat,
    },
    {
      id: "participants-toggle",
      icon: Users,
      label: "Participants",
      active: isParticipantsOpen,
      danger: false,
      badge: participants.length + 1,
      onClick: toggleParticipants,
    },
    {
      id: "record-toggle",
      icon: Circle,
      label: isRecording ? "Stop recording" : "Record",
      active: isRecording,
      danger: false,
      recording: isRecording,
      onClick: () => {
        onToggleRecording();
        toggleRecording();
      },
    },
    {
      id: "captions-toggle",
      icon: Subtitles,
      label: isCaptionsOn ? "Hide captions" : "Show captions",
      active: isCaptionsOn,
      danger: false,
      onClick: toggleCaptions,
    },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-40">
      <div className="flex items-center justify-center gap-2 px-4 py-4 glass-heavy">
        {controls.map((control) => (
          <Tooltip key={control.id}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-lg"
                className={`relative rounded-full transition-all ${
                  control.danger
                    ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    : control.active
                    ? "bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                } ${control.recording ? "text-red-500 animate-pulse" : ""}`}
                onClick={control.onClick}
                id={control.id}
                aria-label={control.label}
              >
                <control.icon className="w-5 h-5" />
                {control.badge !== undefined && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
                    {control.badge}
                  </span>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {control.label}
              {control.shortcut && (
                <kbd className="ml-2 px-1.5 py-0.5 rounded bg-zinc-700 text-[10px] font-mono">
                  {control.shortcut}
                </kbd>
              )}
            </TooltipContent>
          </Tooltip>
        ))}

        {/* Separator */}
        <div className="w-px h-8 bg-zinc-700 mx-1" />

        {/* End Call */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="destructive"
              size="icon-lg"
              className="rounded-full bg-red-600 hover:bg-red-700 text-white"
              onClick={onEndCall}
              id="end-call-btn"
              aria-label="End call"
            >
              <PhoneOff className="w-5 h-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Leave meeting</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
