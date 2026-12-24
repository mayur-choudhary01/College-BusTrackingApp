
import { io } from "socket.io-client";

const SOCKET_URL =
    import.meta.env.VITE_SOCKET_URL ||
    "https://college-bustrackingapp.onrender.com";

const socket = io(SOCKET_URL, {
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000
});

socket.on("connect", () => {
    console.log("SOCKET CONNECTED:", socket.id);
});

socket.on("disconnect", (reason) => {
    console.log("SOCKET DISCONNECTED:", reason);
});

socket.on("connect_error", (error) => {
    console.log("SOCKET ERROR:", error.message);
});

export default socket;
