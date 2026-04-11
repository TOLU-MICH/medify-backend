import { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { verifyToken } from "../utility/jwt.js";
const connectedDoctor = new Map<string, string>();
export let io: Server;
export const initSocket = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });
  console.log("working here");

  io.on("connection", (socket) => {
    const token =
      socket.handshake.auth.token || (socket.handshake.query.token as string);

    console.log("socket auth token:", token);

    try {
      const decodeId = verifyToken(token) as { id: string; role: string };
      const doctorId = decodeId.id;

      connectedDoctor.set(doctorId, socket.id);
      console.log(`${doctorId} is connected`);
      socket.on("disconnect", () => {
        connectedDoctor.delete(doctorId);
        console.log(`${doctorId} is disconnected`);
      });
    } catch (error) {
      console.log("socket auth failed:", error);
      socket.disconnect();
    }
  });
};

export const sendNotificationToDoctor = (doctorId: string, payload: object) => {
  console.log("connected doctors map:", [...connectedDoctor.entries()]);
  console.log("looking up doctorId:", doctorId);
  const socketId = connectedDoctor.get(doctorId);
  if (socketId) {
    io.to(socketId).emit("notification", payload);
  } else {
    console.log("doctor not found in connected map");
  }
};
