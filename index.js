let playBoard=document.querySelector(".board")
let score=document.querySelector(".score-points");
let foodX,foodY;
let snakeX=5,snakeY=10;
let velocityX=0,velocityY=0;
let snakeBody=[];
let gameOver=false;
let setIntervalId;

const changeFoodPosition=()=>{
        foodX= Math.floor(Math.random()*30) + 1 ;
        foodY= Math.floor(Math.random()*30) +1 ;
}
const handleGameOver=()=>
{
    clearInterval(setIntervalId)
    alert(`Game Over,Please Play Again,your Score is:${snakeBody.length-1}`)
    location.reload();
}

const changePosition=(e)=>{
    if (e.key === "ArrowDown" && velocityY !== -1) {
        velocityX = 0; velocityY = 1;
      } else if (e.key === "ArrowUp" && velocityY !== 1) {
        velocityX = 0; velocityY = -1;
      } else if (e.key === "ArrowRight" && velocityX !== -1) {
        velocityX = 1; velocityY = 0;
      } else if (e.key === "ArrowLeft" && velocityX !== 1) {
        velocityX = -1; velocityY = 0;
      }
    init();
}
const init=()=>{
    if(gameOver) handleGameOver();
    let markup=`<div class="food" style="grid-area:${foodY}/${foodX}"></div>`;

    //if snakehead and food same position
    if(snakeX === foodX && snakeY === foodY)
        {
            snakeBody.push([foodX,foodY])//pushing food position to snake body array
            changeFoodPosition()
        }
        
        for(let i=snakeBody.length - 1; i>0 ;i--)
            {
                snakeBody[i]=snakeBody[i-1];
            }
        
    snakeBody[0]=[snakeX,snakeY];
    //update snake head position b  ased on current velocity
    snakeX+=velocityX;
    snakeY+=velocityY;

    if (snakeX <=0 || snakeX >30 || snakeY <= 0|| snakeY >30)
    {
        gameOver=true;
    }
    for(let i=0;i<snakeBody.length;i++)
    {
        markup+=`<div class="snake-head" style="grid-area:${snakeBody[i][1]}/${snakeBody[i][0]}"></div>`
        //snakehead bite snakebody
        if(i!=0 && snakeBody[0][1]==snakeBody[i][1] && snakeBody[0][0]==snakeBody[i][0])
        {
            gameOver=true;
        }
    }
    playBoard.innerHTML=markup
    score.innerHTML=snakeBody.length-1;
}

changeFoodPosition()
setIntervalId=setInterval(init, 125);
document.addEventListener("keydown",changePosition)