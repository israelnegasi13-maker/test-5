// Game State & Configuration
const gameState = {
    calledNumbers: [],
    bingoCard: [],
    playerName: `Guest_${Math.floor(Math.random() * 1000)}`,
    soundsEnabled: true,
    gameActive: false,
    autoCallActive: false,
    callInterval: null,
    currentPattern: 'line',
    callSpeed: 5 // 1-10 scale
};

// DOM Elements
const newGameBtn = document.getElementById('newGameBtn');
const bingoBtn = document.getElementById('bingoBtn');
const bingoGrid = document.getElementById('bingoGrid');
const calledNumbersGrid = document.getElementById('calledNumbersGrid');
const lastCalledDisplay = document.getElementById('lastCalled');
const calledCountDisplay = document.getElementById('calledCount');
const playerStatus = document.getElementById('playerStatus');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');
const soundToggle = document.getElementById('soundToggle');
const copyCodeBtn = document.getElementById('copyCodeBtn');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');
const autoToggleBtn = document.getElementById('autoToggleBtn');

// Audio Elements
const callSound = new Audio('blip.mp3');
const markSound = new Audio('click.mp3');
const winSound = new Audio('fanfare.mp3');

// BINGO Column Ranges
const BINGO_RANGES = {
    'B': { min: 1, max: 15 },
    'I': { min: 16, max: 30 },
    'N': { min: 31, max: 45 },
    'G': { min: 46, max: 60 },
    'O': { min: 61, max: 75 }
};

// Initialize the Game
function initGame() {
    generateBingoCard();
    renderBingoCard();
    renderCalledNumbersGrid();
    updateGameStatus('Ready to play!', 'ready');
    
    // Enable game controls
    bingoBtn.disabled = true;
    gameState.gameActive = true;
    
    // Add welcome message to chat
    addChatMessage('system', 'Game initialized! Auto-caller will start numbers automatically.');
    
    // Start auto-caller after 2 seconds
    setTimeout(() => {
        startAutoCall();
    }, 2000);
}

// Start automatic number calling
function startAutoCall() {
    if (gameState.autoCallActive || !gameState.gameActive) return;
    
    gameState.autoCallActive = true;
    autoToggleBtn.innerHTML = '<i class="fas fa-pause"></i> Pause Auto-Call';
    autoToggleBtn.classList.add('stop');
    
    const speedMap = {
        1: 5000, 2: 4000, 3: 3000, 4: 2500, 5: 2000,
        6: 1500, 7: 1200, 8: 1000, 9: 800, 10: 600
    };
    
    const intervalTime = speedMap[gameState.callSpeed] || 2000;
    
    // Call first number immediately
    callRandomNumber();
    
    // Set up interval for subsequent calls
    gameState.callInterval = setInterval(() => {
        if (gameState.gameActive && gameState.calledNumbers.length < 75) {
            callRandomNumber();
        } else {
            stopAutoCall();
        }
    }, intervalTime);
    
    addChatMessage('system', `Auto-caller started! Speed: ${gameState.callSpeed}/10`);
}

// Stop automatic number calling
function stopAutoCall() {
    gameState.autoCallActive = false;
    autoToggleBtn.innerHTML = '<i class="fas fa-play"></i> Start Auto-Call';
    autoToggleBtn.classList.remove('stop');
    
    if (gameState.callInterval) {
        clearInterval(gameState.callInterval);
        gameState.callInterval = null;
    }
}

// Toggle auto-caller on/off
function toggleAutoCall() {
    if (gameState.autoCallActive) {
        stopAutoCall();
        addChatMessage('system', 'Auto-caller paused.');
    } else {
        startAutoCall();
    }
}

// Call a random number with animations
function callRandomNumber() {
    if (!gameState.gameActive || gameState.calledNumbers.length >= 75) return;
    
    // Generate a unique number not called yet
    let newNumber;
    do {
        newNumber = Math.floor(Math.random() * 75) + 1;
    } while (gameState.calledNumbers.includes(newNumber));
    
    gameState.calledNumbers.push(newNumber);
    
    // Play sound
    if (gameState.soundsEnabled) {
        callSound.currentTime = 0;
        callSound.play().catch(e => console.log("Sound play failed:", e));
    }
    
    // Animate the main number display with random pop effect
    animateNumberDisplay(newNumber);
    
    // Update count with bounce effect
    calledCountDisplay.textContent = gameState.calledNumbers.length;
    calledCountDisplay.style.transform = 'scale(1.3)';
    setTimeout(() => {
        calledCountDisplay.style.transform = 'scale(1)';
        calledCountDisplay.style.transition = 'transform 0.3s';
    }, 300);
    
    // Render and animate the number grid
    renderCalledNumbersGrid();
    
    // Animate the specific called number in the grid
    setTimeout(() => {
        const allNumberCells = document.querySelectorAll('.number-cell');
        const calledCell = Array.from(allNumberCells).find(cell => 
            parseInt(cell.textContent) === newNumber
        );
        
        if (calledCell) {
            animateGridCell(calledCell);
        }
    }, 100);
    
    // Mark number on player's card if present
    markNumberOnCard(newNumber);
    
    // Add to chat with random emoji
    const column = Object.keys(BINGO_RANGES).find(key => 
        newNumber >= BINGO_RANGES[key].min && newNumber <= BINGO_RANGES[key].max
    );
    
    const emojis = ['🎯', '🎰', '🔔', '✨', '⭐', '🎲', '💫', '🔴', '🟡', '🟢', '🔵'];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
    
    addChatMessage('system', 
        `${randomEmoji} <strong style="color:#38ef7d">${column}-${newNumber}</strong> called!`
    );
    
    // Check for bingo
    setTimeout(checkForBingo, 500);
}

// Animate the main number display with random effects
function animateNumberDisplay(number) {
    lastCalledDisplay.textContent = number;
    lastCalledDisplay.classList.remove('pop-animation');
    lastCalledDisplay.classList.add('ball-style');
    
    // Random animation style each time
    const animations = ['popIn', 'bounceIn', 'zoomIn', 'flipIn'];
    const randomAnim = animations[Math.floor(Math.random() * animations.length)];
    
    // Apply random starting position
    const startX = Math.random() * 200 - 100;
    const startY = Math.random() * 200 - 100;
    const startScale = 0.1 + Math.random() * 0.3;
    const startRotate = Math.random() * 360 - 180;
    
    lastCalledDisplay.style.transform = 
        `translate(${startX}px, ${startY}px) scale(${startScale}) rotate(${startRotate}deg)`;
    lastCalledDisplay.style.opacity = '0';
    
    // Animate to center
    setTimeout(() => {
        lastCalledDisplay.style.transition = 'all 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.5)';
        lastCalledDisplay.style.transform = 'translate(0, 0) scale(1) rotate(0deg)';
        lastCalledDisplay.style.opacity = '1';
        
        // Add color pulse
        lastCalledDisplay.style.boxShadow = '0 0 0 0 rgba(56, 239, 125, 0.7)';
        setTimeout(() => {
            lastCalledDisplay.style.boxShadow = '0 0 0 20px rgba(56, 239, 125, 0)';
            lastCalledDisplay.style.transition = 'box-shadow 0.5s';
        }, 50);
        
        // Reset after animation
        setTimeout(() => {
            lastCalledDisplay.style.cssText = '';
            lastCalledDisplay.classList.add('ball-style', 'pop-animation');
        }, 700);
    }, 50);
}

// Animate grid cell with random effect
function animateGridCell(cell) {
    cell.classList.remove('pulse-animation');
    
    // Random animation delay
    setTimeout(() => {
        // Random glow color
        const colors = ['#38ef7d', '#6a89cc', '#ff9a00', '#ff416c', '#9b59b6'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        cell.style.boxShadow = `0 0 0 0 ${randomColor}80`;
        void cell.offsetWidth; // Trigger reflow
        cell.classList.add('pulse-animation');
        
        // Apply random color glow
        setTimeout(() => {
            cell.style.boxShadow = `0 0 0 10px ${randomColor}00`;
            cell.style.transition = 'box-shadow 0.8s';
        }, 100);
    }, Math.random() * 300);
}

// Generate a random Bingo card
function generateBingoCard() {
    gameState.bingoCard = [];
    const columns = ['B', 'I', 'N', 'G', 'O'];
    
    columns.forEach((col, colIndex) => {
        const range = BINGO_RANGES[col];
        const numbers = [];
        
        while (numbers.length < 5) {
            const num = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
            if (!numbers.includes(num)) {
                numbers.push(num);
            }
        }
        
        numbers.sort((a, b) => a - b);
        
        numbers.forEach((num, rowIndex) => {
            if (!gameState.bingoCard[rowIndex]) {
                gameState.bingoCard[rowIndex] = [];
            }
            gameState.bingoCard[rowIndex][colIndex] = {
                number: num,
                marked: false,
                column: col
            };
        });
    });
    
    // Center "FREE" space
    gameState.bingoCard[2][2] = { number: 'FREE', marked: true, column: 'N' };
}

// Render the Bingo card to the grid
function renderBingoCard() {
    bingoGrid.innerHTML = '';
    
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            const cell = gameState.bingoCard[row][col];
            const cellElement = document.createElement('div');
            cellElement.className = 'grid-cell';
            cellElement.textContent = cell.number;
            cellElement.dataset.row = row;
            cellElement.dataset.col = col;
            
            if (cell.number === 'FREE') {
                cellElement.classList.add('free');
                // Make FREE space pulse randomly
                if (Math.random() > 0.7) {
                    cellElement.style.animation = `pulse ${2 + Math.random() * 3}s infinite`;
                }
            }
            
            if (cell.marked) {
                cellElement.classList.add('marked');
                // Random color for marked cells
                const colors = ['#38ef7d', '#11998e', '#6a89cc', '#2575fc'];
                cellElement.style.background = `linear-gradient(135deg, ${
                    colors[Math.floor(Math.random() * colors.length)]
                }, ${
                    colors[Math.floor(Math.random() * colors.length)]
                })`;
            }
            
            cellElement.addEventListener('click', () => toggleMarkCell(row, col));
            bingoGrid.appendChild(cellElement);
        }
    }
}

// Toggle marking a cell
function toggleMarkCell(row, col) {
    if (!gameState.gameActive) return;
    
    const cell = gameState.bingoCard[row][col];
    if (cell.number === 'FREE') return;
    
    cell.marked = !cell.marked;
    renderBingoCard();
    
    if (cell.marked && gameState.soundsEnabled) {
        markSound.currentTime = 0;
        markSound.play().catch(e => console.log("Sound play failed:", e));
    }
    
    checkForBingo();
}

// Mark the called number on the player's card
function markNumberOnCard(number) {
    let markedAny = false;
    
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            const cell = gameState.bingoCard[row][col];
            if (cell.number === number && !cell.marked) {
                cell.marked = true;
                markedAny = true;
            }
        }
    }
    
    if (markedAny) {
        renderBingoCard();
        if (gameState.soundsEnabled) {
            markSound.currentTime = 0;
            markSound.play().catch(e => console.log("Sound play failed:", e));
        }
    }
}

// Render the grid of called numbers
function renderCalledNumbersGrid() {
    calledNumbersGrid.innerHTML = '';
    
    for (let i = 1; i <= 75; i++) {
        const cell = document.createElement('div');
        cell.className = 'number-cell';
        cell.textContent = i;
        
        if (gameState.calledNumbers.includes(i)) {
            cell.classList.add('called');
            // Random rotation for visual interest
            cell.style.transform = `rotate(${Math.random() * 10 - 5}deg)`;
        }
        
        calledNumbersGrid.appendChild(cell);
    }
}

// Check if the player has a winning pattern
function checkForBingo() {
    if (!gameState.gameActive) return false;
    
    const patterns = {
        'line': checkLines(),
        'full': checkFullHouse(),
        'corners': checkCorners()
    };
    
    const hasBingo = patterns[gameState.currentPattern];
    
    if (hasBingo) {
        bingoBtn.disabled = false;
        playerStatus.textContent = 'BINGO READY!';
        playerStatus.style.color = '#38ef7d';
        
        // Random celebration effect
        if (Math.random() > 0.5) {
            playerStatus.style.animation = 'pulse 0.5s infinite alternate';
        }
        
        return true;
    } else {
        bingoBtn.disabled = true;
        return false;
    }
}

// Check for any complete line
function checkLines() {
    for (let row = 0; row < 5; row++) {
        if (gameState.bingoCard[row].every(cell => cell.marked)) return true;
    }
    
    for (let col = 0; col < 5; col++) {
        if (gameState.bingoCard.every(row => row[col].marked)) return true;
    }
    
    if (gameState.bingoCard.every((row, idx) => row[idx].marked)) return true;
    if (gameState.bingoCard.every((row, idx) => row[4 - idx].marked)) return true;
    
    return false;
}

// Check for full house
function checkFullHouse() {
    return gameState.bingoCard.flat().every(cell => cell.marked);
}

// Check for four corners
function checkCorners() {
    const corners = [
        gameState.bingoCard[0][0],
        gameState.bingoCard[0][4],
        gameState.bingoCard[4][0],
        gameState.bingoCard[4][4]
    ];
    
    return corners.every(cell => cell.marked);
}

// Handle Bingo shout
function shoutBingo() {
    if (!gameState.gameActive) return;
    
    // Play win sound
    if (gameState.soundsEnabled) {
        winSound.currentTime = 0;
        winSound.play().catch(e => console.log("Sound play failed:", e));
    }
    
    // Big confetti celebration
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            confetti({
                particleCount: 150,
                spread: 100,
                origin: { 
                    x: Math.random(),
                    y: Math.random() * 0.5
                },
                colors: ['#38ef7d', '#11998e', '#6a89cc', '#2575fc', '#ff416c']
            });
        }, i * 200);
    }
    
    // Update UI
    updateGameStatus('BINGO! You won!', 'win');
    addChatMessage('system', 
        `<strong>🎉 ${gameState.playerName} SHOUTS BINGO AND WINS! 🎉</strong>`
    );
    
    // Stop auto-caller
    stopAutoCall();
    gameState.gameActive = false;
    bingoBtn.disabled = true;
}

// Update game status display
function updateGameStatus(message, type) {
    playerStatus.textContent = message;
    
    const colors = {
        'ready': '#6a89cc',
        'win': '#38ef7d',
        'waiting': '#ffa726'
    };
    
    playerStatus.style.color = colors[type] || '#f1f1f1';
}

// Chat Functions
function addChatMessage(sender, text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    messageDiv.innerHTML = `
        <span class="time">${time}</span>
        <span class="text">${text}</span>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendChatMessage() {
    const text = chatInput.value.trim();
    if (!text || !gameState.gameActive) return;
    
    addChatMessage('player', `<strong>${gameState.playerName}:</strong> ${text}`);
    chatInput.value = '';
}

// Event Listeners
autoToggleBtn.addEventListener('click', toggleAutoCall);
speedSlider.addEventListener('input', function() {
    gameState.callSpeed = parseInt(this.value);
    speedValue.textContent = this.value;
    
    // Restart auto-caller with new speed if it's running
    if (gameState.autoCallActive) {
        stopAutoCall();
        setTimeout(() => startAutoCall(), 100);
    }
});

newGameBtn.addEventListener('click', () => {
    // Reset game state
    gameState.calledNumbers = [];
    gameState.gameActive = true;
    stopAutoCall();
    
    // Clear any animations
    playerStatus.style.animation = '';
    
    // Reinitialize
    initGame();
    addChatMessage('system', '🎮 New game started! Auto-caller will begin shortly...');
});

bingoBtn.addEventListener('click', shoutBingo);

soundToggle.addEventListener('click', () => {
    gameState.soundsEnabled = !gameState.soundsEnabled;
    const icon = soundToggle.querySelector('i');
    
    if (gameState.soundsEnabled) {
        icon.className = 'fas fa-volume-up';
        soundToggle.innerHTML = '<i class="fas fa-volume-up"></i> Sounds: ON';
    } else {
        icon.className = 'fas fa-volume-mute';
        soundToggle.innerHTML = '<i class="fas fa-volume-mute"></i> Sounds: OFF';
    }
});

sendChatBtn.addEventListener('click', sendChatMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChatMessage();
});

copyCodeBtn.addEventListener('click', () => {
    const code = document.getElementById('gameCode').textContent;
    navigator.clipboard.writeText(code).then(() => {
        const originalText = copyCodeBtn.innerHTML;
        copyCodeBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        setTimeout(() => {
            copyCodeBtn.innerHTML = originalText;
        }, 2000);
    });
});

// Simulate multiplayer chat
setInterval(() => {
    if (!gameState.gameActive || !gameState.autoCallActive) return;
    
    const players = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley'];
    const messages = [
        "Getting close to bingo!",
        "Almost have a line!",
        "This auto-caller is fun!",
        "Good luck everyone!",
        "The animations are cool!",
        "Need just one more number!",
        "Wow that number popped nicely!"
    ];
    
    if (Math.random() > 0.8) {
        const player = players[Math.floor(Math.random() * players.length)];
        const message = messages[Math.floor(Math.random() * messages.length)];
        
        if (player !== gameState.playerName) {
            addChatMessage('player', `<strong>${player}:</strong> ${message}`);
        }
    }
}, 8000);

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes bounceIn {
        0% { transform: scale(0.3) translateY(-100px); opacity: 0; }
        50% { transform: scale(1.05) translateY(20px); opacity: 1; }
        100% { transform: scale(1) translateY(0); opacity: 1; }
    }
    
    @keyframes zoomIn {
        0% { transform: scale(0.5) rotate(-180deg); opacity: 0; }
        100% { transform: scale(1) rotate(0deg); opacity: 1; }
    }
    
    @keyframes flipIn {
        0% { transform: rotateY(90deg) scale(0.5); opacity: 0; }
        100% { transform: rotateY(0deg) scale(1); opacity: 1; }
    }
`;
document.head.appendChild(style);

// Initialize the game when page loads
window.addEventListener('DOMContentLoaded', initGame);