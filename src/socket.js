import { io } from 'socket.io-client';

// Address of the game server, from client/.env
const GAME_SERVER_URL =
  import.meta.env.VITE_GAME_SERVER_URL || 'http://localhost:3001';

const socket = io(GAME_SERVER_URL);

export default socket;
