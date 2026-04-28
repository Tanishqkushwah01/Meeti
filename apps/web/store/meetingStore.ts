// store/meetingStore.ts
// Zustand store for meeting room state — participants, streams, controls

import { create } from 'zustand';
import { Participant } from '@/types';

interface MeetingState {
  // Room info
  meetingId: string | null;
  isHost: boolean;
  isLocked: boolean;

  // Participants
  participants: Participant[];
  
  // Local state
  isMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  isRecording: boolean;
  isCaptionsOn: boolean;

  // UI panels
  isChatOpen: boolean;
  isParticipantsOpen: boolean;

  // Actions
  setMeetingId: (id: string) => void;
  setIsHost: (isHost: boolean) => void;
  setIsLocked: (isLocked: boolean) => void;
  addParticipant: (participant: Participant) => void;
  removeParticipant: (socketId: string) => void;
  updateParticipant: (socketId: string, updates: Partial<Participant>) => void;
  setParticipants: (participants: Participant[]) => void;
  toggleMute: () => void;
  toggleVideo: () => void;
  toggleScreenShare: () => void;
  toggleRecording: () => void;
  toggleCaptions: () => void;
  toggleChat: () => void;
  toggleParticipants: () => void;
  reset: () => void;
}

const initialState = {
  meetingId: null,
  isHost: false,
  isLocked: false,
  participants: [],
  isMuted: false,
  isVideoOff: false,
  isScreenSharing: false,
  isRecording: false,
  isCaptionsOn: false,
  isChatOpen: false,
  isParticipantsOpen: false,
};

export const useMeetingStore = create<MeetingState>((set) => ({
  ...initialState,

  setMeetingId: (id) => set({ meetingId: id }),
  setIsHost: (isHost) => set({ isHost }),
  setIsLocked: (isLocked) => set({ isLocked }),

  addParticipant: (participant) =>
    set((state) => {
      // Avoid duplicates
      if (state.participants.find((p) => p.socketId === participant.socketId)) {
        return state;
      }
      return { participants: [...state.participants, participant] };
    }),

  removeParticipant: (socketId) =>
    set((state) => ({
      participants: state.participants.filter((p) => p.socketId !== socketId),
    })),

  updateParticipant: (socketId, updates) =>
    set((state) => ({
      participants: state.participants.map((p) =>
        p.socketId === socketId ? { ...p, ...updates } : p
      ),
    })),

  setParticipants: (participants) => set({ participants }),

  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
  toggleVideo: () => set((state) => ({ isVideoOff: !state.isVideoOff })),
  toggleScreenShare: () => set((state) => ({ isScreenSharing: !state.isScreenSharing })),
  toggleRecording: () => set((state) => ({ isRecording: !state.isRecording })),
  toggleCaptions: () => set((state) => ({ isCaptionsOn: !state.isCaptionsOn })),
  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen, isParticipantsOpen: false })),
  toggleParticipants: () => set((state) => ({ isParticipantsOpen: !state.isParticipantsOpen, isChatOpen: false })),

  reset: () => set(initialState),
}));
