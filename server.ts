import { createServer } from "http";
import next from "next";
import { Server } from "socket.io";

// Configuration must match the original setup
const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = 3000;
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Prepare the Next.js app
app.prepare().then(() => {
  // 1. Create a standard Node.js HTTP server
  const httpServer = createServer((req, res) => {
    // Let Next.js handle all standard HTTP requests (pages, API routes, assets)
    handle(req, res);
  });

  // 2. Attach the Socket.IO server to the same HTTP server
  const io = new Server(httpServer, {
    cors: {
      origin: "*", 
      methods: ["GET", "POST"]
    }
  });

  // 3. Handle incoming WebSocket connections
  io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // FIX: Listen for the 'chat message' event sent from the client.
    socket.on('chat message', (msg) => {
      console.log(`Received message from ${socket.id}: ${msg}`);
      
      // FIX: Broadcast the message to all OTHER connected clients.
      // This ensures the sender doesn't receive their own message (which they already display locally).
      socket.broadcast.emit('chat message', msg);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  // Start the combined HTTP and Socket.IO server
  httpServer.listen(port, () => {
    console.log(`> Next.js and Socket.IO ready on http://${hostname}:${port}`);
  });
}).catch((ex) => {
  console.error(ex.stack);
  process.exit(1);
});