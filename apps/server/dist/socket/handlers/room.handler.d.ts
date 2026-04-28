import { Server, Socket } from 'socket.io';
interface RoomUser {
    userId: string;
    userName: string;
    socketId: string;
    peerId: string;
    isHost: boolean;
    isMuted: boolean;
    isVideoOff: boolean;
}
export declare function getRoomUsers(roomId: string): RoomUser[];
export declare function removeUserFromRoom(roomId: string, socketId: string): RoomUser | undefined;
export declare function roomHandler(io: Server | any, socket: Socket): void;
export {};
//# sourceMappingURL=room.handler.d.ts.map