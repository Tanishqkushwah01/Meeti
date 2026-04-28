// components/meeting/VideoGrid.tsx
// Responsive video grid — adjusts columns based on participant count

"use client";

import VideoTile from "./VideoTile";
import { Participant } from "@/types";

interface VideoGridProps {
  localStream: MediaStream | null;
  participants: Participant[];
  localUserName: string;
  isLocalMuted: boolean;
  isLocalVideoOff: boolean;
  isHost: boolean;
}

export default function VideoGrid({
  localStream,
  participants,
  localUserName,
  isLocalMuted,
  isLocalVideoOff,
  isHost,
}: VideoGridProps) {
  const totalCount = participants.length + 1; // +1 for local user

  return (
    <div
      className="video-grid flex-1"
      data-count={Math.min(totalCount, 9)}
    >
      {/* Local video tile */}
      <VideoTile
        stream={localStream}
        userName={localUserName}
        isLocal={true}
        isMuted={isLocalMuted}
        isVideoOff={isLocalVideoOff}
        isHost={isHost}
      />

      {/* Remote video tiles */}
      {participants.map((participant) => (
        <VideoTile
          key={participant.socketId}
          stream={participant.stream || null}
          userName={participant.userName}
          isLocal={false}
          isMuted={participant.isMuted}
          isVideoOff={participant.isVideoOff}
          isHost={participant.isHost}
          connectionQuality={participant.connectionQuality}
        />
      ))}
    </div>
  );
}
