import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import { dbConnect } from "./src/configs/dbConfig.js";
import { initSocket } from "./src/socket/socket.js";
import allRoutes from "./src/routes/index.js";

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "localhost";

app.get("/", (req, res) => {
    return res.status(200).json({ message: "Hello from the server!" })
})

// Create HTTP server for Socket.io
const server = http.createServer(app);

// Initialize Socket.io
const io = initSocket(server);

// Attach io to request object for access in routes
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Add all routes after io middleware
allRoutes(app);

async function Server() {
    try {
        await dbConnect();
        server.listen(PORT, HOST, () => {
            console.log(`Server is running on http://${HOST}:${PORT}`);
        });
    } catch (error) {
        console.log("Server error:", error);
        process.exit(1);
    }
}

Server();
