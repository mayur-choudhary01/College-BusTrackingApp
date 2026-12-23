import { io } from "socket.io-client";

const SOCKET_URL =
    import.meta.env.VITE_SOCKET_URL ||
    "http://localhost:5000";

    console.log("ACTUAL SOCKET URL:", SOCKET_URL);
const socket = io(SOCKET_URL, {
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 2000,
    transports: ["polling", "websocket"]
});

socket.on("connect", () => {
    console.log("SOCKET CONNECTED:", socket.id);
});

socket.on("connect_error", (error) => {
    console.log("SOCKET ERROR:", error.message);
    console.log("ERROR TYPE:", error.type);
    console.log("ERROR DESCRIPTION:", error.description);
    console.log("ERROR CONTEXT:", error.context);
});

socket.on("disconnect", (reason) => {
    console.log("SOCKET DISCONNECTED:", reason);
});

export default socket;