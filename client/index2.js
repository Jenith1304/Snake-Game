const socket = new WebSocket("ws://localhost:8080");
let playerId;
let currentRoom;
const board = document.querySelector(".board");
socket.onopen = () => {
  console.log("Connected to server");
};

socket.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log("Server says:", data);
  if (data.type === "init") {
      playerId = data.playerId;
  }

  if (data.type === "room_created") {
      alert("Room Created: " + data.roomId);
  }

  if (data.type === "room_joined") {
      alert("Joined Room: " + data.roomId);
  }

  if (data.type === "game_update") {
      renderGame(data.gameState);
  }

  if (data.type === "game_over") {
    if (data.winner) {
        alert("Winner is: " + data.winner);
    } else {
        alert("No winner!");
    }
    }

  if (data.type === "error") {
      alert(data.message);
  }
};
function createRoom() {
  socket.send(JSON.stringify({
      type: "create_room"
  }));
}

function joinRoom() {
  const roomId = document.getElementById("roomInput").value;
  socket.send(JSON.stringify({
      type: "join_room",
      roomId
  }));
}
document.addEventListener("keydown", (e) => {
    let direction;

    if (e.key === "ArrowUp") direction = "UP";
    if (e.key === "ArrowDown") direction = "DOWN";
    if (e.key === "ArrowLeft") direction = "LEFT";
    if (e.key === "ArrowRight") direction = "RIGHT";

    if (direction) {
        socket.send(JSON.stringify({
            type: "move",
            direction
        }));
    }
});

function renderGame(gameState) {
    let markup = "";
    // FOOD
    markup += `<div class="food" style="grid-area:${gameState.food.y}/${gameState.food.x}"></div>`;
    //  PLAYERS
    let index = 0;
    for (let id in gameState.players) {
        const player = gameState.players[id];

        // assign color based on player index
        const colorClass = player.alive ? getColor(index) : "dead";
        player.snakeBody.forEach((segment, i) => {
            markup += `
                <div class="snake ${colorClass}" 
                     style="grid-area:${segment[1]}/${segment[0]}">
                </div>
            `;
        });

        index++;
    }
    board.innerHTML = markup;
}
function getColor(index) {
    if (index === 0) return "snake1";
    if (index === 1) return "snake2";
    if (index === 2) return "snake3";
}