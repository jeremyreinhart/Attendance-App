import { Server } from "socket.io";

let io;

/**
 * Dipanggil sekali di app.js saat server start, nempelkan Socket.io
 * ke HTTP server yang sama dengan Express.
 */
export function initSocket(httpServer, corsOrigin) {
  io = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("Client connected via socket:", socket.id);

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
}

/**
 * Dipanggil dari controller manapun (attendanceController, dll) untuk
 * broadcast event ke semua client yang lagi connect, tanpa perlu
 * circular import ke app.js.
 */
export function getIO() {
  if (!io) {
    throw new Error("Socket.io belum diinisialisasi");
  }
  return io;
}
