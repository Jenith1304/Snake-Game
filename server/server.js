const WebSocket = require("ws");
const { createRoom, joinRoom, removePlayer } = require("./roomManager");
const {
    createGame,
    addPlayerToGame,
    removePlayerFromGame,
    updateDirection
  } = require("./game");
const wss = new WebSocket.Server({ port: 8080 });

console.log("WebSocket Server running on ws://localhost:8080");

// store connected players
let playerCount = 0;

wss.on("connection", (ws) => {
    playerCount++;

    const playerId = "player" + playerCount;

    console.log(`New player connected: ${playerId}`);

    // send player ID to client
    ws.send(JSON.stringify({
        type: "init",
        playerId: playerId
    }));

    // listen messages from client
    ws.on("message", (message) => {
        const data = JSON.parse(message);
        
        // CREATE ROOM
        if (data.type === "create_room") {
            const roomId = createRoom(ws, playerId);

            ws.roomId = roomId;
            createGame(roomId);                 
            addPlayerToGame(roomId, playerId);

            ws.send(JSON.stringify({
                type: "room_created",
                roomId
            }));

            console.log(`${playerId} created ${roomId}`);
        }

        // JOIN ROOM
        if (data.type === "join_room") {
            const result = joinRoom(data.roomId, ws, playerId);

            if (result.error) {
                ws.send(JSON.stringify({
                    type: "error",
                    message: result.error
                }));
            } else {
                ws.roomId = data.roomId;
                addPlayerToGame(data.roomId, playerId);
                ws.send(JSON.stringify({
                    type: "room_joined",
                    roomId: data.roomId
                }));

                console.log(`${playerId} joined ${data.roomId}`);
            }
        }
        //move
        if (data.type === "move") {
            updateDirection(ws.roomId, playerId, data.direction);
        }
    });

    // handle disconnect
    ws.on("close", () => {
        console.log(`${playerId} disconnected`);
        removePlayer(ws);
        removePlayerFromGame(ws.roomId, playerId);  
    });
});