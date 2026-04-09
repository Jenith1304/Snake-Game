let rooms = {};
let roomCount = 0;

const MAX_PLAYERS = 3;

// create new room
function createRoom(ws, playerId) {
    roomCount++;
    const roomId = "room" + roomCount;
    rooms[roomId] = {
        players: []
    };
    rooms[roomId].players.push({ ws, playerId });
    return roomId;
}

// join existing room
function joinRoom(roomId, ws, playerId) {
    if (!rooms[roomId]) {
        return { error: "Room does not exist" };
    }
    if (rooms[roomId].players.length >= MAX_PLAYERS) {
        return { error: "Room full" };
    }
    rooms[roomId].players.push({ ws, playerId });
    return { success: true };
}

// remove player
function removePlayer(ws) {
    for (let roomId in rooms) {
        rooms[roomId].players = rooms[roomId].players.filter(p => p.ws !== ws);

        // delete room if empty
        if (rooms[roomId].players.length === 0) {
            delete rooms[roomId];
        }
    }
}

module.exports = {
    createRoom,
    joinRoom,
    removePlayer,
    rooms
};