const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const recordeElement = document.getElementById("recorde");
const gameOverText = document.getElementById("gameOver");
const faseElement = document.getElementById("fase");
const missaoElement = document.getElementById("missao");
const conquistaElement = document.getElementById("conquista");
const playerImg = new Image(); playerImg.src = "player.png";
const player2Img = new Image(); player2Img.src = "player2.png";
const bulletImg = new Image(); bulletImg.src = "bullet.png";
const enemyImg = new Image(); enemyImg.src = "enemy.png";

let player = { x: 230, y: 350, width: 80, height: 80, speed: 5 };
let player2 = { x: 230, y: 300, width: 80, height: 80, speed: 5 };

let bullets = [], bullets2 = [];

let enemies = [];

let score = 0;
let recorde = localStorage.getItem("recorde") || 0;
recordeElement.textContent = recorde;

let gameOver = false;
let keys = {};
let fase = 1, tempoFase = 0, enemySpawnRate = 2000, enemyInterval;

let missao = { tipo: "destruir", alvo: 20, progresso: 0 };

let conquistas = [
  { nome: "Novato", desbloqueado: false, pontuacao: 100 },
  { nome: "Veterano", desbloqueado: false, fases: 5 }
];

const coresFase = ["green", "orange", "red", "purple", "black"];

window.addEventListener("keydown", e => {
  keys[e.key] = true;
  if (!gameOver) {
    if (e.key === "Enter") shoot(player, bullets);
    if (e.key === " ") shoot(player2, bullets2);
  }
});
window.addEventListener("keyup", e => { keys[e.key] = false; });

function shoot(jogador, listaTiros) {
  listaTiros.push({
    x: jogador.x + jogador.width/2 -3,
    y: jogador.y,
    width: 40,
    height: 40,
    speed: 7
  });
}

function spawnEnemy() {
  if (gameOver) return;
  enemies.push({
    x: Math.random()*(canvas.width-40),
    y: -40,
    width: 80,
    height: 80,
    speed: 2 + Math.random()*(1.5+fase)
  });
}
enemyInterval = setInterval(spawnEnemy, enemySpawnRate);

function isColliding(a,b){
  return (a.x < b.x+b.width && a.x+a.width>b.x && a.y<b.y+b.height && a.y+a.height>b.y);
}

function update(){
  if(gameOver) return;
  if(keys["ArrowUp"]) player.y -= player.speed;
  if(keys["ArrowDown"]) player.y += player.speed;
  if(keys["ArrowLeft"]) player.x -= player.speed;
  if(keys["ArrowRight"]) player.x += player.speed
  if(keys["w"]) player2.y -= player2.speed;
  if(keys["s"]) player2.y += player2.speed;
  if(keys["a"]) player2.x -= player2.speed;
  if(keys["d"]) player2.x += player2.speed;

  [player, player2].forEach(p=>{
    if(p.x<0)p.x=0;
    if(p.y<0)p.y=0;
    if(p.x+p.width>canvas.width)p.x=canvas.width-p.width;
    if(p.y+p.height>canvas.height)p.y=canvas.height-p.height;
  });

  [bullets, bullets2].forEach(lista=>{
    for(let i=0;i<lista.length;i++){
      lista[i].y-=lista[i].speed;
      if(lista[i].y+lista[i].height<0){ lista.splice(i,1); i--; }
    }
  });

  for(let i=0;i<enemies.length;i++){
    enemies[i].y += enemies[i].speed;
    if(enemies[i].y>canvas.height){ enemies.splice(i,1); i--; }
  }

  [[player, bullets],[player2, bullets2]].forEach(([jog, listaTiros])=>{
    for(let i=0;i<listaTiros.length;i++){
      for(let j=0;j<enemies.length;j++){
        if(isColliding(listaTiros[i], enemies[j])){
          listaTiros.splice(i,1);
          enemies.splice(j,1);
          score += 10;
          scoreElement.textContent = score;
          missao.progresso++;
if (missao.progresso >= missao.alvo) {
  conquistaElement.textContent = "✅ Missão completa!";
  fase++;
  missao.progresso = 0;
  missao.alvo += 10; 
  faseElement.textContent = "Fase " + fase;
  missaoElement.textContent = `Nova missão: destrua ${missao.alvo} inimigos!`;
  enemies.forEach(e => e.speed += 0.5);
  if (enemySpawnRate > 500) {
    enemySpawnRate -= 150;
    clearInterval(enemyInterval);
    enemyInterval = setInterval(spawnEnemy, enemySpawnRate);
  }
} else {
  missaoElement.textContent = `Missão: Destrua ${missao.progresso} / ${missao.alvo}`;
}

if(score > recorde){ 
  recorde = score; 
  recordeElement.textContent = recorde; 
  localStorage.setItem("recorde", recorde); 
}
i--; 
break;

        }
      }
    }
  });

  [player, player2].forEach(p=>{
    for(let j=0;j<enemies.length;j++){
      if(isColliding(p,enemies[j])) endGame();
    }
  });

  conquistas.forEach(c=>{
    if(!c.desbloqueado){
      if(c.pontuacao && score>=c.pontuacao){
        c.desbloqueado=true;
        conquistaElement.textContent = `Conquista desbloqueada: ${c.nome}`;
      }
      if(c.fases && fase>=c.fases){
        c.desbloqueado=true;
        conquistaElement.textContent = `Conquista desbloqueada: ${c.nome}`;
      }
    }
  });
}

function endGame(){ gameOver=true; gameOverText.style.display="block"; }

setInterval(()=>{
  if(!gameOver){
    tempoFase+=10;
    if(tempoFase % 30 ===0){
      fase++;
      if(fase>coresFase.length) fase=coresFase.length;
      faseElement.textContent = "Fase "+fase;
      faseElement.style.color = coresFase[fase-1];
      document.body.style.background = coresFase[fase-1]+"22";

      enemies.forEach(e=>e.speed+=0.5);
      if(enemySpawnRate>500){
        enemySpawnRate -= 150;
        clearInterval(enemyInterval);
        enemyInterval = setInterval(spawnEnemy, enemySpawnRate);
      }
      player.speed += 0.2;
      player2.speed += 0.2;
    }
  }
}, 10000);

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
  ctx.drawImage(player2Img, player2.x, player2.y, player2.width, player2.height);

  bullets.forEach(b=> ctx.drawImage(bulletImg,b.x,b.y,b.width,b.height));
  bullets2.forEach(b=> ctx.drawImage(bulletImg,b.x,b.y,b.width,b.height));

  enemies.forEach(e=> ctx.drawImage(enemyImg,e.x,e.y,e.width,e.height));
}

function gameLoop(){ update(); draw(); if(!gameOver) requestAnimationFrame(gameLoop); }
gameLoop();
