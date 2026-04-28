// hooks/useMediaStream.ts
// Manages local media stream — camera, microphone, and screen share

'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

interface UseMediaStreamOptions {
  video?: boolean;
  audio?: boolean;
}

interface UseMediaStreamReturn {
  stream: MediaStream | null;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  error: string | null;
  startStream: (options?: UseMediaStreamOptions) => Promise<MediaStream | null>;
  stopStream: () => void;
  toggleAudio: () => void;
  toggleVideo: () => void;
  getScreenShareStream: () => Promise<MediaStream | null>;
  stopScreenShare: (screenStream: MediaStream) => void;
}

export function useMediaStream(): UseMediaStreamReturn {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startStream = useCallback(async (options?: UseMediaStreamOptions): Promise<MediaStream | null> => {
    try {
      setError(null);
      const constraints: MediaStreamConstraints = {
        video: options?.video !== false ? {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        } : false,
        audio: options?.audio !== false ? {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        } : false,
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = mediaStream;
      setStream(mediaStream);
      setIsAudioEnabled(true);
      setIsVideoEnabled(options?.video !== false);
      return mediaStream;
    } catch (err: any) {
      const errorMessage = err.name === 'NotAllowedError'
        ? 'Camera/microphone permission denied. Please allow access.'
        : err.name === 'NotFoundError'
        ? 'No camera or microphone found.'
        : 'Failed to access media devices.';
      setError(errorMessage);
      console.error('Media stream error:', err);
      return null;
    }
  }, []);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setStream(null);
    }
  }, []);

  const toggleAudio = useCallback(() => {
    if (streamRef.current) {
      const audioTracks = streamRef.current.getAudioTracks();
      audioTracks.forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsAudioEnabled((prev) => !prev);
    }
  }, []);

  const toggleVideo = useCallback(() => {
    if (streamRef.current) {
      const videoTracks = streamRef.current.getVideoTracks();
      videoTracks.forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsVideoEnabled((prev) => !prev);
    }
  }, []);

  const getScreenShareStream = useCallback(async (): Promise<MediaStream | null> => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: 'always',
        } as any,
        audio: true,
      });
      return screenStream;
    } catch (err) {
      console.error('Screen share error:', err);
      return null;
    }
  }, []);

  const stopScreenShare = useCallback((screenStream: MediaStream) => {
    screenStream.getTracks().forEach((track) => track.stop());
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return {
    stream,
    isAudioEnabled,
    isVideoEnabled,
    error,
    startStream,
    stopStream,
    toggleAudio,
    toggleVideo,
    getScreenShareStream,
    stopScreenShare,
  };
}
