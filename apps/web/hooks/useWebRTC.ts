// hooks/useWebRTC.ts
// WebRTC peer connection manager — creates/manages connections for each remote peer
// Designed with adapter pattern for future SFU migration (LiveKit/Mediasoup)

'use client';

import { useRef, useCallback, useEffect } from 'react';
import { Socket } from 'socket.io-client';
import { createPeerConnection, createOffer, createAnswer, setRemoteDescription, addIceCandidate } from '@/lib/webrtc';
import { useMeetingStore } from '@/store/meetingStore';

interface PeerConnectionEntry {
  pc: RTCPeerConnection;
  stream: MediaStream;
}

interface UseWebRTCOptions {
  socket: Socket | null;
  localStream: MediaStream | null;
  onRemoteStream: (socketId: string, stream: MediaStream) => void;
  onConnectionStateChange?: (socketId: string, state: RTCIceConnectionState) => void;
}

export function useWebRTC({ socket, localStream, onRemoteStream, onConnectionStateChange }: UseWebRTCOptions) {
  const peersRef = useRef<Map<string, PeerConnectionEntry>>(new Map());
  const { removeParticipant } = useMeetingStore();

  // Create a peer connection for a remote user
  const createPeer = useCallback(
    (targetSocketId: string, initiator: boolean): RTCPeerConnection => {
      // Close existing connection if any
      const existing = peersRef.current.get(targetSocketId);
      if (existing) {
        existing.pc.close();
      }

      const pc = createPeerConnection();
      const remoteStream = new MediaStream();

      peersRef.current.set(targetSocketId, { pc, stream: remoteStream });

      // Add local tracks to the connection
      if (localStream) {
        localStream.getTracks().forEach((track) => {
          pc.addTrack(track, localStream);
        });
      }

      // Handle incoming remote tracks
      pc.ontrack = (event) => {
        event.streams[0]?.getTracks().forEach((track) => {
          remoteStream.addTrack(track);
        });
        onRemoteStream(targetSocketId, remoteStream);
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate && socket) {
          socket.emit('ice-candidate', {
            to: targetSocketId,
            candidate: event.candidate.toJSON(),
          });
        }
      };

      // Monitor connection state
      pc.oniceconnectionstatechange = () => {
        onConnectionStateChange?.(targetSocketId, pc.iceConnectionState);

        if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'closed') {
          closePeer(targetSocketId);
        }
      };

      return pc;
    },
    [localStream, socket, onRemoteStream, onConnectionStateChange]
  );

  // Initiate connection to a new peer (send offer)
  const connectToPeer = useCallback(
    async (targetSocketId: string) => {
      const pc = createPeer(targetSocketId, true);
      const offer = await createOffer(pc);
      socket?.emit('send-offer', { to: targetSocketId, offer });
    },
    [createPeer, socket]
  );

  // Handle incoming offer
  const handleOffer = useCallback(
    async (fromSocketId: string, offer: RTCSessionDescriptionInit) => {
      const pc = createPeer(fromSocketId, false);
      await setRemoteDescription(pc, offer);
      const answer = await createAnswer(pc);
      socket?.emit('send-answer', { to: fromSocketId, answer });
    },
    [createPeer, socket]
  );

  // Handle incoming answer
  const handleAnswer = useCallback(
    async (fromSocketId: string, answer: RTCSessionDescriptionInit) => {
      const entry = peersRef.current.get(fromSocketId);
      if (entry) {
        await setRemoteDescription(entry.pc, answer);
      }
    },
    []
  );

  // Handle incoming ICE candidate
  const handleIceCandidate = useCallback(
    async (fromSocketId: string, candidate: RTCIceCandidateInit) => {
      const entry = peersRef.current.get(fromSocketId);
      if (entry) {
        await addIceCandidate(entry.pc, candidate);
      }
    },
    []
  );

  // Close a specific peer connection
  const closePeer = useCallback((socketId: string) => {
    const entry = peersRef.current.get(socketId);
    if (entry) {
      entry.pc.close();
      entry.stream.getTracks().forEach((t) => t.stop());
      peersRef.current.delete(socketId);
    }
  }, []);

  // Close all peer connections
  const closeAllPeers = useCallback(() => {
    peersRef.current.forEach((entry, socketId) => {
      entry.pc.close();
      entry.stream.getTracks().forEach((t) => t.stop());
    });
    peersRef.current.clear();
  }, []);

  // Replace video track on all connections (for screen sharing)
  const replaceVideoTrack = useCallback(
    async (newTrack: MediaStreamTrack) => {
      peersRef.current.forEach((entry) => {
        const sender = entry.pc.getSenders().find((s) => s.track?.kind === 'video');
        if (sender) {
          sender.replaceTrack(newTrack);
        }
      });
    },
    []
  );

  // Register socket event listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('receive-offer', async (data: { from: string; offer: RTCSessionDescriptionInit }) => {
      await handleOffer(data.from, data.offer);
    });

    socket.on('receive-answer', async (data: { from: string; answer: RTCSessionDescriptionInit }) => {
      await handleAnswer(data.from, data.answer);
    });

    socket.on('receive-ice', async (data: { from: string; candidate: RTCIceCandidateInit }) => {
      await handleIceCandidate(data.from, data.candidate);
    });

    socket.on('user-left', (data: { socketId: string }) => {
      closePeer(data.socketId);
    });

    return () => {
      socket.off('receive-offer');
      socket.off('receive-answer');
      socket.off('receive-ice');
      socket.off('user-left');
      closeAllPeers();
    };
  }, [socket, handleOffer, handleAnswer, handleIceCandidate, closePeer, closeAllPeers]);

  return {
    connectToPeer,
    closePeer,
    closeAllPeers,
    replaceVideoTrack,
    peers: peersRef,
  };
}
