import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5002;

const startServer = async () => {
  try {
    await connectDB();
    console.log('MongoDB connected successfully for ASR FinGame Simulator.');

    const server = http.createServer(app);

    // Socket.io initialization (ready for Phase 6)
    const io = new SocketIOServer(server, {
      cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    app.set('io', io);

    io.on('connection', (socket) => {
      console.log('Socket client connected:', socket.id);
      socket.on('disconnect', () => {
        console.log('Socket client disconnected:', socket.id);
      });
    });

    server.listen(PORT, () => {
      console.log(`ASR FinGame Simulator backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
