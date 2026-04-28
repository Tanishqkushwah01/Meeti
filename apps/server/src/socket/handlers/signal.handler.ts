// src/socket/handlers/signal.handler.ts
// WebRTC signaling — relays offers, answers, and ICE candidates between peers

import { Socket } from 'socket.io';

export function signalHandler(socket: Socket): void {
  // Relay WebRTC offer to target peer
  socket.on('send-offer', (data: {
    to: string;
    offer: RTCSessionDescriptionInit;
  }) => {
    socket.to(data.to).emit('receive-offer', {
      from: socket.id,
      offer: data.offer,
    });
  });

  // Relay WebRTC answer to target peer
  socket.on('send-answer', (data: {
    to: string;
    answer: RTCSessionDescriptionInit;
  }) => {
    socket.to(data.to).emit('receive-answer', {
      from: socket.id,
      answer: data.answer,
    });
  });

  // Relay ICE candidate to target peer
  socket.on('ice-candidate', (data: {
    to: string;
    candidate: RTCIceCandidateInit;
  }) => {
    socket.to(data.to).emit('receive-ice', {
      from: socket.id,
      candidate: data.candidate,
    });
  });
}
