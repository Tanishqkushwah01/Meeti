// app/meeting/[id]/page.tsx
// Meeting room page — full WebRTC video conferencing with Socket.IO signaling

"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession, SessionProvider } from "next-auth/react";
import { Loader2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import VideoGrid from "@/components/meeting/VideoGrid";
import ControlsBar from "@/components/meeting/ControlsBar";
import ChatPanel from "@/components/meeting/ChatPanel";
import ParticipantsList from "@/components/meeting/ParticipantsList";
import CaptionsOverlay from "@/components/meeting/CaptionsOverlay";
import ScreenShare from "@/components/meeting/ScreenShare";
import { useMediaStream } from "@/hooks/useMediaStream";
import { useSocket } from "@/hooks/useSocket";
import { useWebRTC } from "@/hooks/useWebRTC";
import { useRecording } from "@/hooks/useRecording";
import { useMeetingStore } from "@/store/meetingStore";
import { useChatStore } from "@/store/chatStore";
import { Participant, MeetingData } from "@/types";
import { getConnectionQuality } from "@/lib/webrtc";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

function MeetingRoomContent() {
  const params = useParams();
  const router = useRouter();
  const meetingId = params.id as string;
  const { data: session, status } = useSession();

  const [meetingData, setMeetingData] = useState<MeetingData | null>(null);
  const [isJoined, setIsJoined] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const screenStreamRef = useRef<MediaStream | null>(null);

  // Hooks
  const { stream, startStream, stopStream, toggleAudio, toggleVideo, isAudioEnabled, isVideoEnabled, getScreenShareStream, stopScreenShare } = useMediaStream();
  const { socket, isConnected, emit, on, off } = useSocket();
  const { startRecording, stopRecording, isRecording } = useRecording();

  // Store
  const {
    setMeetingId,
    setIsHost,
    addParticipant,
    removeParticipant,
    updateParticipant,
    setParticipants,
    participants,
    isHost,
    isScreenSharing,
    isChatOpen,
    isParticipantsOpen,
    reset: resetMeetingStore,
  } = useMeetingStore();

  const { addMessage, setMessages, incrementUnread, reset: resetChatStore } = useChatStore();

  // WebRTC
  const onRemoteStream = useCallback(
    (socketId: string, remoteStream: MediaStream) => {
      updateParticipant(socketId, { stream: remoteStream });
    },
    [updateParticipant]
  );

  const onConnectionStateChange = useCallback(
    (socketId: string, state: RTCIceConnectionState) => {
      updateParticipant(socketId, {
        connectionQuality: getConnectionQuality(state),
      });
    },
    [updateParticipant]
  );

  const { connectToPeer, closeAllPeers, replaceVideoTrack } = useWebRTC({
    socket,
    localStream: stream,
    onRemoteStream,
    onConnectionStateChange,
  });

  // Validate meeting
  useEffect(() => {
    async function validateMeeting() {
      try {
        const res = await fetch(`${SERVER_URL}/api/v1/meetings/${meetingId}`);
        const data = await res.json();
        if (data.success) {
          setMeetingData(data.data);
        } else {
          setError("Meeting not found.");
        }
      } catch {
        setError("Failed to validate meeting.");
      } finally {
        setIsLoading(false);
      }
    }

    if (meetingId) {
      validateMeeting();
    }
  }, [meetingId]);

  // Join meeting after media stream is ready
  useEffect(() => {
    if (!isConnected || !stream || !session?.user || isJoined || !meetingData) return;

    const userId = (session.user as any).id || session.user.email || "anonymous";
    const userName = session.user.name || "Anonymous";
    const hostId = typeof meetingData.hostId === "string" ? meetingData.hostId : meetingData.hostId._id;

    setMeetingId(meetingId);
    setIsHost(userId === hostId);

    emit("join-room", {
      roomId: meetingId,
      userId,
      userName,
      peerId: `peer_${userId}`,
    });

    setIsJoined(true);
  }, [isConnected, stream, session, isJoined, meetingData, meetingId, emit, setMeetingId, setIsHost]);

  // Socket event listeners
  useEffect(() => {
    if (!socket || !isJoined) return;

    // Receive existing users and connect to each
    const handleRoomUsers = (data: { users: any[] }) => {
      const remotePeers: Participant[] = data.users
        .filter((u) => u.socketId !== socket.id)
        .map((u) => ({
          userId: u.userId,
          userName: u.userName,
          socketId: u.socketId,
          peerId: u.peerId,
          isHost: u.isHost,
          isMuted: u.isMuted,
          isVideoOff: u.isVideoOff,
        }));
      setParticipants(remotePeers);

      // Connect to each existing peer
      remotePeers.forEach((peer) => {
        connectToPeer(peer.socketId);
      });
    };

    const handleUserJoined = (data: any) => {
      addParticipant({
        userId: data.userId,
        userName: data.userName,
        socketId: data.socketId,
        peerId: data.peerId,
        isHost: data.isHost,
        isMuted: false,
        isVideoOff: false,
      });
    };

    const handleUserLeft = (data: { userId: string; socketId: string }) => {
      removeParticipant(data.socketId);
    };

    const handleNewMessage = (msg: any) => {
      addMessage({
        _id: msg._id,
        senderId: msg.senderId,
        senderName: msg.senderName,
        message: msg.message,
        type: msg.type,
        timestamp: msg.timestamp,
      });
      if (!isChatOpen) {
        incrementUnread();
      }
    };

    const handleMutedByHost = () => {
      toggleAudio();
    };

    const handleKicked = () => {
      cleanup();
      router.push("/dashboard?kicked=true");
    };

    const handleRoomLocked = () => {
      useMeetingStore.getState().setIsLocked(true);
    };

    const handleError = (data: { code: string; message: string }) => {
      console.error("Socket error:", data);
      setError(data.message);
    };

    on("room-users", handleRoomUsers);
    on("user-joined", handleUserJoined);
    on("user-left", handleUserLeft);
    on("new-message", handleNewMessage);
    on("muted-by-host", handleMutedByHost);
    on("you-were-kicked", handleKicked);
    on("room-locked", handleRoomLocked);
    on("error", handleError);

    return () => {
      off("room-users", handleRoomUsers);
      off("user-joined", handleUserJoined);
      off("user-left", handleUserLeft);
      off("new-message", handleNewMessage);
      off("muted-by-host", handleMutedByHost);
      off("you-were-kicked", handleKicked);
      off("room-locked", handleRoomLocked);
      off("error", handleError);
    };
  }, [socket, isJoined, isChatOpen, on, off, addParticipant, removeParticipant, connectToPeer, setParticipants, addMessage, incrementUnread, toggleAudio, router]);

  // Load chat history
  useEffect(() => {
    async function loadChatHistory() {
      try {
        const res = await fetch(`${SERVER_URL}/api/v1/meetings/${meetingId}/messages`, {
          headers: {
            Authorization: `Bearer ${(session as any)?.accessToken}`,
          },
        });
        const data = await res.json();
        if (data.success && data.data) {
          setMessages(data.data);
        }
      } catch {}
    }

    if (isJoined && session) {
      loadChatHistory();
    }
  }, [isJoined, meetingId, session, setMessages]);

  // Start media stream
  async function handleStartMedia() {
    await startStream({ video: true, audio: true });
  }

  // Cleanup
  function cleanup() {
    emit("leave-room", {
      roomId: meetingId,
      userId: (session?.user as any)?.id || "",
    });
    closeAllPeers();
    stopStream();
    if (screenStreamRef.current) {
      stopScreenShare(screenStreamRef.current);
      screenStreamRef.current = null;
    }
    resetMeetingStore();
    resetChatStore();
  }

  // End call
  function handleEndCall() {
    cleanup();
    router.push("/dashboard");
  }

  // Screen share toggle
  async function handleToggleScreenShare() {
    if (isScreenSharing) {
      // Stop sharing, restore camera
      if (screenStreamRef.current) {
        stopScreenShare(screenStreamRef.current);
        screenStreamRef.current = null;
      }
      if (stream) {
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
          await replaceVideoTrack(videoTrack);
        }
      }
    } else {
      const screenStream = await getScreenShareStream();
      if (screenStream) {
        screenStreamRef.current = screenStream;
        const screenTrack = screenStream.getVideoTracks()[0];
        if (screenTrack) {
          await replaceVideoTrack(screenTrack);
          // Auto-stop when user clicks browser "Stop sharing" button
          screenTrack.onended = () => {
            useMeetingStore.getState().toggleScreenShare();
            if (stream) {
              const videoTrack = stream.getVideoTracks()[0];
              if (videoTrack) replaceVideoTrack(videoTrack);
            }
            screenStreamRef.current = null;
          };
        }
      }
    }
  }

  // Recording toggle
  async function handleToggleRecording() {
    if (isRecording) {
      const blob = await stopRecording();
      if (blob) {
        // Upload to server
        const formData = new FormData();
        formData.append("recording", blob, `meeting-${meetingId}.webm`);
        // TODO: Upload to Cloudinary via backend
        console.log("Recording saved:", blob.size, "bytes");
      }
    } else {
      const streams = [stream, ...participants.filter((p) => p.stream).map((p) => p.stream!)].filter(Boolean) as MediaStream[];
      startRecording(streams);
    }
  }

  // ─── Loading State ────────────────────────────────────────
  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-zinc-400">Loading meeting...</p>
        </div>
      </div>
    );
  }

  // ─── Error State ──────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <Video className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Meeting Unavailable</h2>
          <p className="text-zinc-400 mb-6">{error}</p>
          <Button onClick={() => router.push("/dashboard")}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  // ─── Pre-join Screen ──────────────────────────────────────
  if (!stream) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-4">
        <div className="text-center max-w-md w-full">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center mx-auto mb-6">
            <Video className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Ready to join?</h2>
          <p className="text-zinc-400 mb-2">
            Meeting: <code className="text-blue-400 bg-zinc-800 px-2 py-0.5 rounded">{meetingId}</code>
          </p>
          {meetingData?.title && (
            <p className="text-zinc-500 mb-6">{meetingData.title}</p>
          )}
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 aspect-video mb-6 flex items-center justify-center">
            <p className="text-zinc-600 text-sm">Camera preview will appear here</p>
          </div>
          <Button
            size="xl"
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600"
            onClick={handleStartMedia}
            id="join-meeting-ready"
          >
            <Video className="w-5 h-5 mr-2" />
            Join Meeting
          </Button>
        </div>
      </div>
    );
  }

  // ─── Meeting Room ─────────────────────────────────────────
  return (
    <div className="h-screen bg-[#0f0f0f] flex flex-col overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800/50 z-20">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
            <Video className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-medium text-white">{meetingData?.title || "Meeting"}</span>
          <span className="text-xs text-zinc-500 font-mono">{meetingId}</span>
        </div>
        <div className="flex items-center gap-2">
          {isRecording && (
            <div className="flex items-center gap-1.5 bg-red-500/10 px-3 py-1 rounded-full">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs text-red-400 font-medium">Recording</span>
            </div>
          )}
          <span className="text-xs text-zinc-500">
            {participants.length + 1} participant{participants.length !== 0 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Video area */}
      <div className={`flex-1 relative flex ${isChatOpen || isParticipantsOpen ? "mr-80" : ""} transition-all duration-300`}>
        <VideoGrid
          localStream={stream}
          participants={participants}
          localUserName={session?.user?.name || "You"}
          isLocalMuted={!isAudioEnabled}
          isLocalVideoOff={!isVideoEnabled}
          isHost={isHost}
        />

        <ScreenShare isSharing={isScreenSharing} />
      </div>

      {/* Side panels */}
      <ChatPanel
        socket={socket}
        userId={(session?.user as any)?.id || ""}
        userName={session?.user?.name || "Anonymous"}
        meetingId={meetingId}
      />
      <ParticipantsList
        socket={socket}
        localUserName={session?.user?.name || "You"}
        meetingId={meetingId}
      />

      {/* Captions */}
      <CaptionsOverlay />

      {/* Controls */}
      <ControlsBar
        onToggleMute={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleScreenShare={handleToggleScreenShare}
        onToggleRecording={handleToggleRecording}
        onEndCall={handleEndCall}
      />
    </div>
  );
}

export default function MeetingPage() {
  return (
    <SessionProvider>
      <MeetingRoomContent />
    </SessionProvider>
  );
}
