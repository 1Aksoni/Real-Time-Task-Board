import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io;

export const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: process.env.CLIENT_URL || "*",
            credentials: true
        },
        transports: ["websocket", "polling"]
    });

    io.use((socket, next) => {
        const token = socket.handshake.auth?.token;
        if (!token) {
            return next(new Error("Unauthorized"));
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.userId = decoded.id;
            next();
        } catch (error) {
            next(new Error("Invalid token"));
        }
    });

    io.on("connection", (socket) => {
        console.log("User connected:", socket.id, "UserId:", socket.userId);

        socket.join(socket.userId);

        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.id);
        });

        socket.on("task:create", (task) => {
            console.log("Task created event:", task);
        });

        socket.on("task:update", (task) => {
            console.log("Task updated event:", task);
        });

        socket.on("task:delete", (taskId) => {
            console.log("Task deleted event:", taskId);
        });

        socket.on("error", (error) => {
            console.error("Socket error:", error);
        });
    });

    return io;
};