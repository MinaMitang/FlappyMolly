const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
ctx.font = getComputedStyle(canvas).font;
const width = canvas.width;
const height = canvas.height;
const menuButton = document.getElementById('MenuBtn');
const fishMenu = document.getElementById('fishMenu');
const fishForm = document.getElementById('fishForm');
const menuGrid = fishForm.querySelector('.MenuGrid');
const gameOverScreen = document.getElementById('gameOverScreen');
const restartButton = document.getElementById('restartBtn');
const swimHint = document.getElementById('swimHint');
const highScoreValue = document.getElementById('highScore');
const backgroundImage = loadImage('images/Background/BBG.png');
const floorBackgroundImage = loadImage('images/Background/Floor.png');
const backgroundSpeed = 40;
let backgroundOffset = 0;
const floorHeight = Math.round(width / 3); 
const floorY = height - floorHeight;
let floorX = 0;

const scoreSound = new Audio('./SFX/scoreSound.mp3');
const deadSound = new Audio('./SFX/faah.mp3');
const flapSound = new Audio('./SFX/bubble-sound.mp3');
scoreSound.preload = 'auto';
scoreSound.volume = 0.5;
deadSound.preload = 'auto';
deadSound.volume = 0.5;
flapSound.preload = 'auto';
flapSound.volume = 0.5;

const playerFish = [
    { name: 'Trico RedHead', image: 'images/TricoRH/TRH.png', sprite: 'images/TricoRH/TRHSprite.png' },
    { name: 'Sakura', image: 'images/Sakura/Sakura.png', sprite: 'images/Sakura/SakuraSprite.png', deadImage: 'images/Sakura/DeadSakura.png' },
    { name: 'Cooper Choco', image: 'images/Choco/Choco.png', sprite: 'images/Choco/ChocoSprite.png' },
    { name: 'Marble', image: 'images/marble/Marble.png', sprite: 'images/marble/MarbleSprite.png' },
    { name: 'Pikachu', image: 'images/Pika/Pika.png', sprite: 'images/Pika/PikaSprite.png' },
    { name: 'Tancho', image: 'images/Tancho/Tancho.png', sprite: 'images/Tancho/TanchoSprite.png' },
    { name: 'Platinum King', image: 'images/PKBM/PKBM.png', sprite: 'images/PKBM/PKBMSprite.png' },
    { name: 'Lemonade Ninja', image: 'images/Lemonade/Ninja.png', sprite: 'images/Lemonade/NinijaSprite.png' },
    { name: 'Electric Blue', image: 'images/EBBM/EBBM.png', sprite: 'images/EBBM/EBBMSprite.png' }
];

function drawBackground(elapsed) {
    if (!imageReady(backgroundImage)) return;

    const scale = height / backgroundImage.naturalHeight;
    const drawWidth = Math.round(backgroundImage.naturalWidth * scale * 0.5);
    
    if(!isGameOver){
        backgroundOffset += backgroundSpeed * (elapsed / 1000);
        backgroundOffset %= drawWidth;

        floorX += NetsSpeed; // NetsSpeed is -3, so the floor moves left.
        if (floorX <= -width) {
            floorX += width;
        }

    }

    const x = -Math.floor(backgroundOffset);
    ctx.drawImage(backgroundImage, x, 0, drawWidth, height);
    ctx.drawImage(backgroundImage, x + drawWidth, 0, drawWidth, height);
}


const strainStorageKey = 'flappyMolly.fishStrain';
const highScoreStorageKey = 'flappyMolly.highScore';

function loadImage(src) {
    const image = new Image();
    image.src = src;
    return image;
}

function imageReady(image) {
    return image.complete && image.naturalWidth > 0;
}

function getSavedFish() {
    let savedName;
    try {
        savedName = window.localStorage.getItem(strainStorageKey);
    } catch {
        // Storage can be unavailable when the game is opened as a local file.
    }
    return playerFish.find(strain => strain.name === savedName)
        || playerFish.find(strain => strain.name === 'Pikachu');
}

const fish = {
    x: 50,
    y: height / 2,
    width: 80,
    height: 80,
    hitboxRadius: 35,
    get centerX() { return this.x + this.width / 2; },
    get centerY() { return this.y + this.height / 2; }
};
const NetsArr = [];
const topNetsImage = loadImage('images/Nets/topNet.png');
const bottomNetsImage = loadImage('images/Nets/bottomNet.png');
const NetsWidth = 84;
const NetsHeight = 712;
const NetsGap = 200;
const NetsSpeed = -3;
const NetsInterval = 1700;
const gravity = 0.3;
const totalFrames = 3;
const animationSpeed = 10;

let selectedStrain;
let fishSprite;
let fishPortrait;
let deadFishImage;
let currentFrame = 0;
let frameCounter = 0;
let isGameOver = false;
let isGameStarted = false;
let score = 0;
let highScore = 0;
let velocityY = 0;
let NetsElapsed = 0;
let lastFrameTime = null;

function updateHighScore() {
    highScore = Math.max(highScore, score);
    try {
        const stored = Number(window.localStorage.getItem(highScoreStorageKey));
        const savedScore = Number.isSafeInteger(stored) && stored > 0 ? stored : 0;
        highScore = Math.max(highScore, savedScore);
        if (highScore > savedScore) {
            window.localStorage.setItem(highScoreStorageKey, String(highScore));
        }
    } catch {
        // Keep the record for this session when storage is unavailable.
    }
    highScoreValue.textContent = String(highScore);
}

function useFish(strain) {
    selectedStrain = strain;
    fishSprite = loadImage(strain.sprite);
    fishPortrait = loadImage(strain.image);
    deadFishImage = strain.deadImage ? loadImage(strain.deadImage) : fishPortrait;
    currentFrame = 0;
    frameCounter = 0;
}

menuGrid.innerHTML = playerFish.map(strain => `
    <label class="fish-option">
        <input type="radio" name="strain" value="${strain.name}">
        <span class="fish-card">
            <img src="${strain.image}" alt="" width="64" height="64">
            <span>${strain.name}</span>
        </span>
    </label>
`).join('');

useFish(getSavedFish());
updateHighScore();

window.addEventListener('storage', event => {
    if (event.key === highScoreStorageKey && event.newValue !== null) updateHighScore();
});

menuButton.addEventListener('click', () => {
    if (menuButton.hidden) return;
    fishForm.elements.strain.value = selectedStrain.name;
    fishMenu.showModal();
    menuGrid.querySelector('input:checked').focus();
});

document.getElementById('closeMenu').addEventListener('click', () => fishMenu.close());

fishForm.addEventListener('submit', event => {
    event.preventDefault();
    const choice = playerFish.find(strain => strain.name === fishForm.elements.strain.value);
    if (choice !== selectedStrain) {
        useFish(choice);
        try {
            window.localStorage.setItem(strainStorageKey, choice.name);
        } catch {
            // The selection still applies for the current session.
        }
    }
    fishMenu.close();
    (isGameOver ? restartButton : canvas).focus({ preventScroll: true });
});

fishMenu.addEventListener('close', () => {
    lastFrameTime = null;
});

function drawFish() {
    if (isGameOver && imageReady(deadFishImage)) {
        ctx.drawImage(deadFishImage, fish.x, fish.y, fish.width, fish.height);
    } else if (imageReady(fishSprite)) {
        const frameWidth = Math.floor(fishSprite.naturalWidth / totalFrames);
        ctx.drawImage(fishSprite, currentFrame * frameWidth, 0, frameWidth, fishSprite.naturalHeight,
            fish.x, fish.y, fish.width, fish.height);
    } else if (imageReady(fishPortrait)) {
        ctx.drawImage(fishPortrait, fish.x, fish.y, fish.width, fish.height);
    }
}

function placeNets() {
    const topY = -NetsHeight / 4 - Math.random() * (NetsHeight / 2);
    NetsArr.push(
        { image: topNetsImage, x: width, y: topY, width: NetsWidth, height: NetsHeight, passed: false },
        { image: bottomNetsImage, x: width, y: topY + NetsHeight + NetsGap, width: NetsWidth, height: NetsHeight, passed: false }
    );
}

function detectCollision(player, net) {
    const closestX = Math.max(net.x, Math.min(player.centerX, net.x + net.width));
    const closestY = Math.max(net.y, Math.min(player.centerY, net.y + net.height));
    const distance = Math.hypot(player.centerX - closestX, player.centerY - closestY);
    return distance <= player.hitboxRadius;
}

function endGame() {
    isGameOver = true;
    deadSound.currentTime = 0;
    deadSound.play().catch(error => {
        console.warn('Could not play the dead sound', error);
    });
    menuButton.hidden = false;
    gameOverScreen.hidden = false;
    restartButton.focus({ preventScroll: true });
}

function advanceRound(elapsed) {
    velocityY += gravity;
    fish.y = Math.max(0, fish.y + velocityY);
    const hitboxBottom = fish.centerY + fish.hitboxRadius;
    if (hitboxBottom >= height) {
        fish.y -= hitboxBottom - height;
        endGame();
        return;
    }

    NetsElapsed += elapsed;
    if (NetsElapsed >= NetsInterval) {
        NetsElapsed %= NetsInterval;
        placeNets();
    }

    for (const Nets of NetsArr) {
        Nets.x += NetsSpeed;
        if (detectCollision(fish, Nets)) {
            console.log(fish,'Collision detected!');
            endGame();
        } else if (!Nets.passed && Nets.x + Nets.width < fish.x) {
            score += 0.5;
            Nets.passed = true;
            if (Number.isInteger(score)) {
                scoreSound.currentTime = 0;
                scoreSound.play().catch(error => {
                    console.warn('Could not play the score sound', error);
                });
            }
        }
    }
    if (score > highScore) updateHighScore();
    while (NetsArr.length && NetsArr[0].x + NetsArr[0].width < 0) {
        NetsArr.shift();
    }
}

function update(timestamp) {
    requestAnimationFrame(update);
    const elapsed = lastFrameTime === null ? 0 : timestamp - lastFrameTime;
    lastFrameTime = timestamp;
    if (fishMenu.open) return;

    if (isGameStarted && !isGameOver) advanceRound(elapsed);
    if (!isGameOver) {
        frameCounter++;
        if (frameCounter >= animationSpeed) {
            currentFrame = (currentFrame + 1) % totalFrames;
            frameCounter = 0;
        }
    }

    ctx.clearRect(0, 0, width, height);
    drawBackground(elapsed); //background moves with elapsed time
    for (const Nets of NetsArr) {
        if (imageReady(Nets.image)) {
            ctx.drawImage(Nets.image, Nets.x, Nets.y, Nets.width, Nets.height);
        }
    }
    
    if (imageReady(floorBackgroundImage)) {
        ctx.drawImage(floorBackgroundImage, floorX, floorY, width, floorHeight);
        ctx.drawImage(floorBackgroundImage, floorX + width, floorY, width, floorHeight);
    }
    drawFish();
/* //making hitbox visible for testing purposes
    ctx.save();
    ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(fish.centerX, fish.centerY, fish.hitboxRadius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
*/
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.strokeText(score, width / 2, 100);
    ctx.fillText(score, width / 2, 100);
}

function flap() {
    if (fishMenu.open || isGameOver) return;
    if (!isGameStarted) {
        isGameStarted = true;
        menuButton.hidden = true;
        swimHint.hidden = true;
        canvas.focus({ preventScroll: true });
    }
    if (fish.y > 0) velocityY = -6;

    flapSound.currentTime = 0;
    flapSound.play().catch(error => {
        console.warn('Could not play the flap sound', error);
    });
}

window.addEventListener('keydown', event => {
    if (fishMenu.open || isGameOver) return;
    if (!['Space', 'ArrowUp', 'KeyW'].includes(event.code)) return;
    if (event.code === 'Space' && event.target.closest('button')) return;
    event.preventDefault();
    flap();
});

canvas.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) flap();
});

function restartGame() {
    score = 0;
    isGameOver = false;
    isGameStarted = false;
    fish.y = height / 2;
    velocityY = 0;
    NetsArr.length = 0;
    NetsElapsed = 0;
    lastFrameTime = null;
    gameOverScreen.hidden = true;
    menuButton.hidden = false;
    swimHint.hidden = false;
    canvas.focus({ preventScroll: true });
}

restartButton.addEventListener('click', restartGame);
requestAnimationFrame(update);
