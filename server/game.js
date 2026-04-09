const { rooms} = require("./roomManager");
const GRID_SIZE = 30;

let games = {}; // roomId -> game state

// create game for a room
function createGame(roomId) {
    games[roomId] = {
        players: {},
        food: randomFood(),
        interval: null
    };
    startGameLoop(roomId);
}

// add player snake
function addPlayerToGame(roomId, playerId) {
    const snakeSpawns = [
        [5, 5],
        [25, 5],
        [5, 25]
    ];
    const game = games[roomId];
    const index = Object.keys(game.players).length;
    const spawn = snakeSpawns[index];
    game.players[playerId] = {
        snakeBody: [spawn], // initial position
        velocityX: 0,
        velocityY: 0,
        alive: true 
    };
}

// remove player
function removePlayerFromGame(roomId, playerId) {
    const game = games[roomId];
    if (!game) return;
    delete game.players[playerId];
}

// random food
function randomFood() {
    return {
        x: Math.floor(Math.random() * GRID_SIZE) + 1,
        y: Math.floor(Math.random() * GRID_SIZE) + 1
    };
}

// update movement from client
function updateDirection(roomId, playerId, direction) {
    const player = games[roomId]?.players[playerId];
    if (!player || !player.alive) return;
    if (direction === "UP" && player.velocityY !== 1) {
        player.velocityX = 0; player.velocityY = -1;
    } 
    else if (direction === "DOWN" && player.velocityY !== -1) {
        player.velocityX = 0; player.velocityY = 1;
    } 
    else if (direction === "LEFT" && player.velocityX !== 1) {
        player.velocityX = -1; player.velocityY = 0;
    }
    else if (direction === "RIGHT" && player.velocityX !== -1) {
        player.velocityX = 1; player.velocityY = 0;
    }
}

// game loop
function startGameLoop(roomId) {
    const game = games[roomId];
    game.interval = setInterval(() => {
        updateGame(roomId);
    }, 125);
}

// core logic 
function updateGame(roomId) {

    const game = games[roomId];
    if (!game) return;


    for (let playerId in game.players) {
        const player = game.players[playerId];
        // skip dead players
        if (!player.alive) continue;
        const head = player.snakeBody[0];
        let newX = head[0] + player.velocityX;
        let newY = head[1] + player.velocityY;
        // wall collision
        if (newX <= 0 || newX > GRID_SIZE || newY <= 0 || newY > GRID_SIZE) {
            player.alive = false;
            continue;
        }
        // food collision
        if (newX === game.food.x && newY === game.food.y) {
            player.snakeBody.push([game.food.x, game.food.y]);
            game.food = randomFood();
        }

        // body movement
        for (let i = player.snakeBody.length - 1; i > 0; i--) {
            player.snakeBody[i] = player.snakeBody[i - 1];
        }
        player.snakeBody[0] = [newX, newY];
        //bite itself
        for (let i = 1; i < player.snakeBody.length; i++) {
            if (
                player.snakeBody[0][0] === player.snakeBody[i][0] &&
                player.snakeBody[0][1] === player.snakeBody[i][1]
            ) {
                player.alive = false;
            }
        }
        // snake bite other snake
        for (let otherId in game.players) {
            if (otherId === playerId) continue;

            const other = game.players[otherId];

            for (let segment of other.snakeBody) {
                if (
                    newX === segment[0] &&
                    newY === segment[1]
                ) {
                    player.alive = false;
                }
            }
        }
    }

    broadcastGameState(roomId);
}

// send state to all players
function broadcastGameState(roomId) {
    const game = games[roomId];

    if (!rooms[roomId]) return;

    rooms[roomId].players.forEach(p => {
        p.ws.send(JSON.stringify({
            type: "game_update",
            gameState: game
        }));
    });
}

//game check
function checkGameOver(roomId) {
    const game = games[roomId];

    const alivePlayers = Object.entries(game.players)
        .filter(([_, p]) => p.alive);

    if (alivePlayers.length <= 1) {
        return alivePlayers[0]?.[0] || null;
    }

    return null;
}

module.exports = {
    createGame,
    addPlayerToGame,
    removePlayerFromGame,
    updateDirection,
    checkGameOver
};