/* ===========================================
   SeaBuddy - Virtual Pet Game Logic
   =========================================== */

// --- Pet State ---
// This object holds all the data about your pet!
// Try changing the starting values to see what happens.
let pet = {
    name: "SeaBuddy",
    hunger: 100,       // How full is the pet? (0 = starving, 100 = full)
    happiness: 100,    // How happy is the pet? (0 = sad, 100 = joyful)
    cleanliness: 100,  // How clean is the pet? (0 = dirty, 100 = sparkling)
    sleeping: false,   // Is the pet sleeping right now?
    zeroTimer: 0       // Counts seconds any stat has been at 0
};

// --- localStorage Persistence ---
// Saves your pet's progress so it's still there when you come back!
const STORAGE_KEY = 'seabuddy_pet';

// Save pet state to localStorage
function saveState() {
    try {
        const dataToSave = {
            name: pet.name,
            hunger: pet.hunger,
            happiness: pet.happiness,
            cleanliness: pet.cleanliness,
            zeroTimer: pet.zeroTimer
            // Note: sleeping is not saved - pet wakes up on page reload
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (e) {
        // localStorage might be unavailable or full - that's okay!
        console.warn('Could not save pet state:', e);
    }
}

// Load pet state from localStorage
function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const data = JSON.parse(saved);
            // Validate and restore each value, using defaults if invalid
            if (typeof data.name === 'string' && data.name.length > 0) {
                pet.name = data.name;
            }
            if (typeof data.hunger === 'number') {
                pet.hunger = clamp(data.hunger, 0, 100);
            }
            if (typeof data.happiness === 'number') {
                pet.happiness = clamp(data.happiness, 0, 100);
            }
            if (typeof data.cleanliness === 'number') {
                pet.cleanliness = clamp(data.cleanliness, 0, 100);
            }
            if (typeof data.zeroTimer === 'number') {
                pet.zeroTimer = Math.max(0, data.zeroTimer);
            }
            console.log('🐙 Welcome back! Your pet remembers you!');
        }
    } catch (e) {
        // If saved data is corrupt, just use defaults
        console.warn('Could not load pet state:', e);
    }
}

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

// --- Sickness Check ---
// Pet becomes sick if any stat has been 0 for 30+ seconds
function isSick() {
    return pet.zeroTimer >= 30;
}

// --- Mood Evaluation ---
// Determines the pet's mood based on current stats
// Returns an object with emoji and text for display
function computeMood() {
    // Priority 1: Sleeping overrides other moods
    if (pet.sleeping) {
        return { emoji: '💤', text: 'Sleeping' };
    }
    
    // Priority 2: Sick if any stat was 0 for 30+ seconds
    if (isSick()) {
        return { emoji: '🤒', text: 'Sick' };
    }
    
    // Priority 3: Thriving if all stats are above 70
    if (pet.hunger > 70 && pet.happiness > 70 && pet.cleanliness > 70) {
        return { emoji: '✨', text: 'Thriving' };
    }
    
    // Priority 4: Needs Help if any stat is below 25
    if (pet.hunger < 25 || pet.happiness < 25 || pet.cleanliness < 25) {
        return { emoji: '🥺', text: 'Needs Help' };
    }
    
    // Default: Okay
    return { emoji: '🙂', text: 'Okay' };
}

// --- Render Function ---
// Updates all the visual elements to match the pet state
function render() {
    // Update stat bars and values
    const hungerBar = document.getElementById('hunger-bar');
    hungerBar.style.width = pet.hunger + '%';
    document.getElementById('hunger-value').textContent = Math.round(pet.hunger);
    // Toggle low warning class when hunger is below 25
    hungerBar.classList.toggle('low', pet.hunger < 25);
    
    const happinessBar = document.getElementById('happiness-bar');
    happinessBar.style.width = pet.happiness + '%';
    document.getElementById('happiness-value').textContent = Math.round(pet.happiness);
    // Toggle low warning class when happiness is below 25
    happinessBar.classList.toggle('low', pet.happiness < 25);
    
    const cleanlinessBar = document.getElementById('cleanliness-bar');
    cleanlinessBar.style.width = pet.cleanliness + '%';
    document.getElementById('cleanliness-value').textContent = Math.round(pet.cleanliness);
    // Toggle low warning class when cleanliness is below 25
    cleanlinessBar.classList.toggle('low', pet.cleanliness < 25);
    
    // Update pet name
    document.getElementById('pet-name').textContent = pet.name;
    
    // Update mood display using mood evaluation rules
    const mood = computeMood();
    const moodDisplay = document.getElementById('mood');
    moodDisplay.textContent = mood.emoji + ' ' + mood.text;
    
    // Toggle sick visual on tank (red border when sick)
    const tank = document.getElementById('tank');
    if (isSick()) {
        tank.classList.add('sick');
    } else {
        tank.classList.remove('sick');
    }
}

// --- Initialize the App ---
// This runs when the page loads
function init() {
    // Load saved state before first render (if any exists)
    loadState();
    
    // Draw initial state
    render();
    
    // Set up the pixel pet grid and draw the octopus
    setupPetGrid();
    
    // Wire up action buttons
    setupButtons();
    
    // Start the stat decay timer - stats decrease every 10 seconds!
    startDecayTimer();
    
    // Start the sickness timer - checks every second if any stat is at 0
    startSicknessTimer();
    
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
    saveState();
}

// Play: +15 happiness, -3 hunger
function play() {
    pet.happiness = clamp(pet.happiness + 15, 0, 100);
    pet.hunger = clamp(pet.hunger - 3, 0, 100);
    render();
    saveState();
}

// Clean: +20 cleanliness
function clean() {
    pet.cleanliness = clamp(pet.cleanliness + 20, 0, 100);
    render();
    saveState();
}

// --- Sleep System ---
// Sleep lasts 20 seconds and slows stat decay
const SLEEP_DURATION = 20000; // 20 seconds in milliseconds
let sleepTimer = null;

// Sleep: triggers 20-second sleep mode, +5 happiness after waking
function sleep() {
    // Don't allow sleep if already sleeping
    if (pet.sleeping) {
        return;
    }
    
    // Start sleeping
    pet.sleeping = true;
    
    // Disable the sleep button while sleeping
    document.getElementById('btn-sleep').disabled = true;
    
    // Update display to show sleeping mood
    render();
    
    // Set a timer to wake up after 20 seconds
    sleepTimer = setTimeout(wakeUp, SLEEP_DURATION);
}

// Wake up the pet after sleep ends
function wakeUp() {
    // End sleep mode
    pet.sleeping = false;
    
    // Bonus happiness for good sleep!
    pet.happiness = clamp(pet.happiness + 5, 0, 100);
    
    // Re-enable the sleep button
    document.getElementById('btn-sleep').disabled = false;
    
    // Clear the timer reference
    sleepTimer = null;
    
    // Update display
    render();
}

// --- Wire Up Buttons ---
// Connects each button to its action function
function setupButtons() {
    document.getElementById('btn-feed').addEventListener('click', feed);
    document.getElementById('btn-play').addEventListener('click', play);
    document.getElementById('btn-clean').addEventListener('click', clean);
    document.getElementById('btn-sleep').addEventListener('click', sleep);
    
    // Name editing functionality
    setupNameEditing();
}

// --- Pet Name Editing ---
// Allows the player to personalize their pet's name
function setupNameEditing() {
    const nameContainer = document.getElementById('name-container');
    const editBtn = document.getElementById('btn-edit-name');
    const nameInput = document.getElementById('name-input');
    
    // Start editing when pencil button is clicked
    editBtn.addEventListener('click', function() {
        nameContainer.classList.add('editing');
        nameInput.value = pet.name;
        nameInput.focus();
        nameInput.select();
    });
    
    // Save name when Enter is pressed
    nameInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            saveName();
        } else if (e.key === 'Escape') {
            cancelEditing();
        }
    });
    
    // Save name when input loses focus
    nameInput.addEventListener('blur', function() {
        saveName();
    });
}

// Save the new pet name
function saveName() {
    const nameContainer = document.getElementById('name-container');
    const nameInput = document.getElementById('name-input');
    
    // Get the trimmed value
    const newName = nameInput.value.trim();
    
    // Use the new name if valid, otherwise keep default
    if (newName.length > 0) {
        pet.name = newName;
    } else {
        pet.name = 'SeaBuddy';
    }
    
    // Exit editing mode and update display
    nameContainer.classList.remove('editing');
    render();
    saveState();
}

// Cancel editing and restore previous name
function cancelEditing() {
    const nameContainer = document.getElementById('name-container');
    nameContainer.classList.remove('editing');
}

// --- Stat Decay System ---
// Stats decay over time to make caring for your pet meaningful!
// Decay happens every 10 seconds (10000 milliseconds)

const DECAY_INTERVAL = 10000; // 10 seconds in milliseconds
const DECAY_RATES = {
    hunger: 5,       // -5 every 10 seconds
    happiness: 3,    // -3 every 10 seconds
    cleanliness: 4   // -4 every 10 seconds
};
const SLEEP_DECAY_MULTIPLIER = 0.3; // Decay is 70% slower during sleep

// This function runs every 10 seconds to decrease stats
function decayStats() {
    // Calculate the decay multiplier based on whether pet is sleeping
    const multiplier = pet.sleeping ? SLEEP_DECAY_MULTIPLIER : 1;
    
    // Apply decay to each stat
    pet.hunger = clamp(pet.hunger - (DECAY_RATES.hunger * multiplier), 0, 100);
    pet.happiness = clamp(pet.happiness - (DECAY_RATES.happiness * multiplier), 0, 100);
    pet.cleanliness = clamp(pet.cleanliness - (DECAY_RATES.cleanliness * multiplier), 0, 100);
    
    // Update the display
    render();
    
    // Save progress after decay
    saveState();
}

// Start the decay timer
let decayTimer = null;

function startDecayTimer() {
    // Make sure we don't have multiple timers running
    if (decayTimer) {
        clearInterval(decayTimer);
    }
    // Start the decay interval
    decayTimer = setInterval(decayStats, DECAY_INTERVAL);
}

// --- Sickness Timer System ---
// Tracks how long any stat has been at 0
// Pet becomes sick after 30 seconds at 0

let sicknessTimer = null;

// This runs every second to check for zero stats
function checkSickness() {
    // Check if any stat is at 0
    const anyStatZero = pet.hunger === 0 || pet.happiness === 0 || pet.cleanliness === 0;
    
    if (anyStatZero) {
        // Increment the zero timer
        pet.zeroTimer++;
    } else {
        // Reset the zero timer if no stat is at 0
        pet.zeroTimer = 0;
    }
    
    // Clear sickness when all stats are above 20
    if (pet.hunger > 20 && pet.happiness > 20 && pet.cleanliness > 20) {
        pet.zeroTimer = 0;
    }
    
    // Update display if sickness state changed
    render();
    
    // Save zeroTimer state periodically (every 5 seconds to reduce writes)
    if (pet.zeroTimer % 5 === 0) {
        saveState();
    }
}

function startSicknessTimer() {
    // Make sure we don't have multiple timers running
    if (sicknessTimer) {
        clearInterval(sicknessTimer);
    }
    // Check sickness every 1 second
    sicknessTimer = setInterval(checkSickness, 1000);
}

// --- Start the app when the page loads ---
document.addEventListener('DOMContentLoaded', init);
