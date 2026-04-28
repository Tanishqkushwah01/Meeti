"use strict";
// src/socket/handlers/signal.handler.ts
// WebRTC signaling — relays offers, answers, and ICE candidates between peers
Object.defineProperty(exports, "__esModule", { value: true });
exports.signalHandler = signalHandler;
function signalHandler(socket) {
    // Relay WebRTC offer to target peer
    socket.on('send-offer', (data) => {
        socket.to(data.to).emit('receive-offer', {
            from: socket.id,
            offer: data.offer,
        });
    });
    // Relay WebRTC answer to target peer
    socket.on('send-answer', (data) => {
        socket.to(data.to).emit('receive-answer', {
            from: socket.id,
            answer: data.answer,
        });
    });
    // Relay ICE candidate to target peer
    socket.on('ice-candidate', (data) => {
        socket.to(data.to).emit('receive-ice', {
            from: socket.id,
            candidate: data.candidate,
        });
    });
}
//# sourceMappingURL=signal.handler.js.map