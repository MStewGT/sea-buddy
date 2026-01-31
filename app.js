/* ===========================================
   SeaBuddy - Virtual Pet Game Logic
   =========================================== */

// --- Pet State ---
// This object holds all the data about your pet!
// Try changing the starting values to see what happens.
const pet = {
    name: "SeaBuddy",
    hunger: 100,       // How full is the pet? (0 = starving, 100 = full)
    happiness: 100,    // How happy is the pet? (0 = sad, 100 = joyful)
    cleanliness: 100,  // How clean is the pet? (0 = dirty, 100 = sparkling)
    sleeping: false,   // Is the pet sleeping right now?
    zeroTimer: 0       // Counts seconds any stat has been at 0
};

// --- Sprite Data ---
// Each sprite is a 16x16 grid of colors
// '_' means transparent, other letters are color codes
// Try changing the colors or drawing your own pet!

const SPRITE_COLORS = {
    '_': 'transparent',      // Empty/transparent
    'p': '#9b59b6',          // Purple (body)
    'd': '#7d3c98',          // Dark purple (shading)
    'w': '#ffffff',          // White (eyes)
    'b': '#000000',          // Black (pupils)
    'k': '#ff9ff3',          // Pink (cheeks)
    'l': '#8e44ad'           // Light purple (tentacles)
};

// Octopus sprite - a cute 16x16 pixel octopus!
// Each row is a string of 16 characters
const OCTOPUS_SPRITE = [
    '____pppppp______',
    '___pppppppp_____',
    '__pppppppppp____',
    '__ppwwppwwpp____',
    '__ppbwppbwpp____',
    '__pppppppppp____',
    '__ppkpppkppp____',
    '__pppppppppp____',
    '___pppppppp_____',
    '__ldppppppld____',
    '_ld_pppppp_dl___',
    '_l__pppppp__l___',
    'l___pp__pp___l__',
    '____pp__pp______',
    '____p____p______',
    '____p____p______'
];

// --- Helper Functions ---

// Clamp keeps a number between a min and max value
// Example: clamp(150, 0, 100) returns 100
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// --- Render Function ---
// Updates all the visual elements to match the pet state
function render() {
    // Update stat bars and values
    document.getElementById('hunger-bar').style.width = pet.hunger + '%';
    document.getElementById('hunger-value').textContent = Math.round(pet.hunger);
    
    document.getElementById('happiness-bar').style.width = pet.happiness + '%';
    document.getElementById('happiness-value').textContent = Math.round(pet.happiness);
    
    document.getElementById('cleanliness-bar').style.width = pet.cleanliness + '%';
    document.getElementById('cleanliness-value').textContent = Math.round(pet.cleanliness);
    
    // Update pet name
    document.getElementById('pet-name').textContent = pet.name;
    
    // Update mood display (placeholder - will be enhanced in SB-010)
    const moodDisplay = document.getElementById('mood');
    if (pet.sleeping) {
        moodDisplay.textContent = '💤 Sleeping';
    } else {
        moodDisplay.textContent = '🙂 Okay';
    }
}

// --- Initialize the App ---
// This runs when the page loads
function init() {
    // Draw initial state
    render();
    
    // Set up the pixel pet grid and draw the octopus
    setupPetGrid();
    
    // Wire up action buttons
    setupButtons();
    
    console.log('🐙 SeaBuddy is ready! Have fun caring for your pet!');
}

// Create the 16x16 pixel grid for the pet
function setupPetGrid() {
    const grid = document.getElementById('pet-grid');
    grid.innerHTML = ''; // Clear any existing pixels
    
    // Create 256 pixel cells (16 x 16)
    for (let i = 0; i < 256; i++) {
        const pixel = document.createElement('div');
        pixel.className = 'pixel';
        grid.appendChild(pixel);
    }
    
    // Draw the default octopus sprite
    drawSprite(OCTOPUS_SPRITE);
}

// --- Sprite Drawing ---
// Draws a sprite onto the pixel grid
// spriteData is an array of 16 strings, each with 16 characters
function drawSprite(spriteData) {
    const grid = document.getElementById('pet-grid');
    const pixels = grid.querySelectorAll('.pixel');
    
    // Loop through each row and column
    for (let row = 0; row < 16; row++) {
        for (let col = 0; col < 16; col++) {
            // Calculate which pixel we're coloring
            const index = row * 16 + col;
            const pixel = pixels[index];
            
            // Get the color code from sprite data
            const colorCode = spriteData[row][col];
            const color = SPRITE_COLORS[colorCode] || 'transparent';
            
            // Set the pixel's background color
            pixel.style.backgroundColor = color;
        }
    }
}

// --- Action Handlers ---
// These functions run when you click the action buttons

// Feed: +15 hunger, -2 cleanliness
function feed() {
    pet.hunger = clamp(pet.hunger + 15, 0, 100);
    pet.cleanliness = clamp(pet.cleanliness - 2, 0, 100);
    render();
}

// Play: +15 happiness, -3 hunger
function play() {
    pet.happiness = clamp(pet.happiness + 15, 0, 100);
    pet.hunger = clamp(pet.hunger - 3, 0, 100);
    render();
}

// Clean: +20 cleanliness
function clean() {
    pet.cleanliness = clamp(pet.cleanliness + 20, 0, 100);
    render();
}

// Sleep: triggers sleep mode (placeholder for SB-009)
function sleep() {
    // Sleep mode will be fully implemented in SB-009
    // For now, just toggle sleeping state
    if (!pet.sleeping) {
        pet.sleeping = true;
        render();
    }
}

// --- Wire Up Buttons ---
// Connects each button to its action function
function setupButtons() {
    document.getElementById('btn-feed').addEventListener('click', feed);
    document.getElementById('btn-play').addEventListener('click', play);
    document.getElementById('btn-clean').addEventListener('click', clean);
    document.getElementById('btn-sleep').addEventListener('click', sleep);
}

// --- Start the app when the page loads ---
document.addEventListener('DOMContentLoaded', init);
