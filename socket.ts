import { io, Socket } from 'socket.io-client';

// 1. Define the possible events the client *sends* to the server
interface ClientToServerEvents {
  'chat message': (message: string) => void;
  // Add other events like 'typing', 'join_room', etc. here
}

// 2. Define the possible events the client *receives* from the server
interface ServerToClientEvents {
  'chat message': (message: string) => void;
  'connect': () => void;
  'disconnect': () => void;
  // Add other events like 'user_joined', 'typing', etc. here
}

// Type the Socket.IO instance
export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

// Create and export the socket instance
// Assuming the socket server is running on the same host/port
export const socket: AppSocket = io();