// components/meeting/ParticipantsList.tsx
// Participants side panel — shows all users with host controls

"use client";

import { Crown, MicOff, Mic, UserX, Volume2 } from "lucide-react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useMeetingStore } from "@/store/meetingStore";
import { getInitials } from "@/lib/utils";
import { Socket } from "socket.io-client";

interface ParticipantsListProps {
  socket: Socket | null;
  localUserName: string;
  meetingId: string;
}

export default function ParticipantsList({ socket, localUserName, meetingId }: ParticipantsListProps) {
  const { isParticipantsOpen, toggleParticipants, participants, isHost } = useMeetingStore();

  function handleMuteUser(targetSocketId: string) {
    socket?.emit("mute-user", { targetSocketId, roomId: meetingId });
  }

  function handleKickUser(targetSocketId: string) {
    socket?.emit("kick-user", { targetSocketId, roomId: meetingId });
  }

  if (!isParticipantsOpen) return null;

  return (
    <div className="fixed right-0 top-0 bottom-20 w-80 z-30 animate-slide-right">
      <div className="h-full flex flex-col glass-heavy rounded-l-2xl border-l border-zinc-800">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <h3 className="font-semibold text-white">
            Participants ({participants.length + 1})
          </h3>
          <Button variant="ghost" size="icon-sm" onClick={toggleParticipants} id="close-participants">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Participant List */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {/* Local user (always first) */}
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-zinc-800/50">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="text-xs">{getInitials(localUserName)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-white truncate">{localUserName}</p>
                <span className="text-[10px] text-zinc-500">(You)</span>
                {isHost && <Crown className="w-3.5 h-3.5 text-amber-500" />}
              </div>
            </div>
          </div>

          {/* Remote participants */}
          {participants.map((participant) => (
            <div
              key={participant.socketId}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-zinc-800/50 transition-colors group"
            >
              <Avatar className="w-8 h-8">
                <AvatarFallback className="text-xs">{getInitials(participant.userName)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-white truncate">{participant.userName}</p>
                  {participant.isHost && <Crown className="w-3.5 h-3.5 text-amber-500" />}
                </div>
              </div>

              {/* Status indicators */}
              <div className="flex items-center gap-1">
                {participant.isMuted ? (
                  <MicOff className="w-4 h-4 text-red-400" />
                ) : (
                  <Mic className="w-4 h-4 text-zinc-500" />
                )}
              </div>

              {/* Host Controls */}
              {isHost && !participant.isHost && (
                <div className="hidden group-hover:flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleMuteUser(participant.socketId)}
                    className="hover:bg-zinc-700"
                    aria-label="Mute participant"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-zinc-400" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleKickUser(participant.socketId)}
                    className="hover:bg-red-500/10"
                    aria-label="Remove participant"
                  >
                    <UserX className="w-3.5 h-3.5 text-red-400" />
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
