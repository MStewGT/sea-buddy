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
    zeroTimer: 0,      // Counts seconds any stat has been at 0
    sickTimer: 0,      // Counts seconds pet has been sick
    dead: false        // Is the pet dead?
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
            zeroTimer: pet.zeroTimer,
            sickTimer: pet.sickTimer,
            dead: pet.dead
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
            if (typeof data.sickTimer === 'number') {
                pet.sickTimer = Math.max(0, data.sickTimer);
            }
            if (typeof data.dead === 'boolean') {
                pet.dead = data.dead;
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
    'p': '#9b59b6',          // Purple (octopus body)
    'd': '#7d3c98',          // Dark purple (shading)
    'w': '#ffffff',          // White (eyes)
    'b': '#000000',          // Black (pupils)
    'k': '#ff9ff3',          // Pink (cheeks)
    'l': '#8e44ad',          // Light purple (tentacles)
    't': '#8b7355',          // Brown (turtle shell)
    'g': '#7cb342',          // Green (turtle body)
    'h': '#6d4c41',          // Dark brown (turtle head)
    's': '#90a4ae',          // Gray (shark)
    'f': '#ff9800',          // Orange (fish)
    'y': '#fbc02d',          // Yellow (fish accent)
    'c': '#4dd0e1',          // Cyan (dolphin)
    'e': '#e0e0e0',          // Light gray (dolphin)
    'o': '#ff6f00',          // Dark orange (sea horse)
    'r': '#ff5722',          // Red (starfish)
    'x': '#ff7043'           // Red-orange (starfish detail)
};

// Octopus sprite - round head with visible tentacles
const OCTOPUS_SPRITE = [
    '_____ppppp______',
    '____ppppppp_____',
    '___ppppppppp____',
    '__ppppppppppp___',
    '__pppwwpwwppp___',
    '__pppbwbwbppp___',
    '__ppppppppppp___',
    '___ppkpppkpp____',
    '__ppppppppppp___',
    '_ldppppppppdl___',
    'l__pppppppp__l__',
    'l__pppppppp__l__',
    '_l__pp__pp__l___',
    '__l_pp__pp_l____',
    '____p____p______',
    '____p____p______'
];

// Sea Turtle sprite - shell with flippers and head
const SEA_TURTLE_SPRITE = [
    '______hhhh______',
    '_____hggggh_____',
    '____hggggggh____',
    '___tttgggggttt__',
    '__tttggtttggtt__',
    '__ttggtwwtggtt__',
    '__ttggtbwggtt___',
    '___ttggggggtt___',
    '____tggggggt____',
    '_____tggggt_____',
    '__t____gg____t__',
    '_tt____gg____tt_',
    '______gg________',
    '______gg________',
    '________________',
    '________________'
];

// Shark sprite - pointed nose, dorsal fin, tail
const SHARK_SPRITE = [
    '________ssss____',
    '_______ssssss___',
    '______ssssssss__',
    '____ssssssssss__',
    '___sssswwssssss_',
    '__ssssbwbssssss_',
    '_ssssssssssssss_',
    'sssssssssssssss_',
    '__sssssssssssss_',
    '___ssssssssssss_',
    '____ssssssssss__',
    '__s__ssssssss___',
    '_ss__sssssss____',
    '__sssssssss_____',
    '____ssssss______',
    '_____ss_________'
];

// Dolphin sprite - arched body with fluke
const DOLPHIN_SPRITE = [
    '______cccc______',
    '_____cccccc_____',
    '____cccccccc____',
    '___ccccwwcccc___',
    '___cccbcbcccc___',
    '__ccccccccccc___',
    '__ccccceeeecc___',
    '__cccccccccccc__',
    '___cccccccccc___',
    '____cccccccc____',
    '____eee__eee____',
    '___eeee__eeee___',
    '__ee________ee__',
    '_ee__________ee_',
    '________________',
    '________________'
];

// Fish sprite - clear tail and fins
const FISH_SPRITE = [
    '_____fffff______',
    '____fffffff_____',
    '___ffyyyyfff____',
    '__ffyyyyyffff___',
    '_ffwyyyyyfffff__',
    '_ffbwfyyyyffff__',
    '_ffffyyyyffff___',
    '__fffyyyyfff____',
    '___fffffff______',
    '____fffff_______',
    '_____ff_________',
    '____ff__________',
    '___ff___________',
    '__f_____________',
    '________________',
    '________________'
];

// Sea Horse sprite - curved body and curled tail
const SEA_HORSE_SPRITE = [
    '_____ooo________',
    '____ooooo_______',
    '___ooooooo______',
    '__ooowwooo_______',
    '__ooobwboo_______',
    '__ooooooo_______',
    '___ooooo________',
    '____oooo________',
    '____oooo________',
    '____oooo________',
    '____oooo________',
    '___ooooo________',
    '__oooooo________',
    '_ooooooo________',
    '_ooooooo________',
    '__ooo___________'
];

// Starfish sprite - distinct five arms
const STARFISH_SPRITE = [
    '_______rr_______',
    '______rxxr______',
    '_____rrxxrr_____',
    '____rrrxxrrr____',
    '___rrrrxxrrrr___',
    '__rrrrrxxrrrrr__',
    '_rrrrrrxxrrrrrr_',
    'rrrrrrrxxrrrrrrr',
    '_rrrrrrxxrrrrrr_',
    '__rrrrrxxrrrrr__',
    '___rrrrxxrrrr___',
    '____rrrxxrrr____',
    '_____rrxxrr_____',
    '______rxxr______',
    '_______rr_______',
    '________________'
];

// Array of all available pets for randomization
const PET_SPRITES = [
    { name: 'Octopus', sprite: OCTOPUS_SPRITE },
    { name: 'Sea Turtle', sprite: SEA_TURTLE_SPRITE },
    { name: 'Shark', sprite: SHARK_SPRITE },
    { name: 'Dolphin', sprite: DOLPHIN_SPRITE },
    { name: 'Fish', sprite: FISH_SPRITE },
    { name: 'Sea Horse', sprite: SEA_HORSE_SPRITE },
    { name: 'Starfish', sprite: STARFISH_SPRITE }
];

// Currently selected pet sprite
let currentPetSprite = OCTOPUS_SPRITE;

// --- Helper Functions ---

// Clamp keeps a number between a min and max value
// Example: clamp(150, 0, 100) returns 100
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// --- Pet Selection ---
// Randomly select a pet sprite from the available options
function selectRandomPet() {
    const randomIndex = Math.floor(Math.random() * PET_SPRITES.length);
    currentPetSprite = PET_SPRITES[randomIndex].sprite;
    console.log('🌊 A wild ' + PET_SPRITES[randomIndex].name + ' appears!');
}

// --- Sickness Check ---
// Pet becomes sick if any stat has been 0 for 30+ seconds
function isSick() {
    return pet.zeroTimer >= 30;
}

// --- Death Check ---
// Pet dies if sick for 60+ seconds (1 minute)
function isDead() {
    return pet.dead;
}

// --- Mood Evaluation ---
// Determines the pet's mood based on current stats
// Returns an object with emoji and text for display
function computeMood() {
    // Priority 1: Dead overrides everything
    if (isDead()) {
        return { emoji: '☠️', text: 'Gone... 💔' };
    }
    
    // Priority 2: Sleeping overrides other moods
    if (pet.sleeping) {
        return { emoji: '💤', text: 'Sleeping' };
    }
    
    // Priority 3: Sick if any stat was 0 for 30+ seconds
    if (isSick()) {
        return { emoji: '🤒', text: 'Sick' };
    }
    
    // Priority 4: Thriving if all stats are above 70
    if (pet.hunger > 70 && pet.happiness > 70 && pet.cleanliness > 70) {
        return { emoji: '✨', text: 'Thriving' };
    }
    
    // Priority 5: Needs Help if any stat is below 25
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
    
    // Disable buttons if pet is dead
    const buttons = ['btn-feed', 'btn-play', 'btn-clean', 'btn-sleep'];
    buttons.forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) {
            btn.disabled = isDead();
        }
    });
    
    // Show New Game button only when pet is dead
    const newGameBtn = document.getElementById('btn-new-game');
    if (newGameBtn) {
        newGameBtn.style.display = isDead() ? 'block' : 'none';
    }
}

// --- Initialize the App ---
// This runs when the page loads
function init() {
    // Load saved state before first render (if any exists)
    loadState();
    
    // Randomize pet sprite on initial load
    selectRandomPet();
    
    // Draw initial state
    render();
    
    // Set up the pixel pet grid and draw the pet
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
    
    // Draw the currently selected pet sprite
    drawSprite(currentPetSprite);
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

// --- New Game ---
// Resets everything and starts over
function newGame() {
    // Clear localStorage to remove all saved data
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
        console.warn('Could not clear localStorage:', e);
    }
    
    // Randomize pet sprite
    selectRandomPet();
    
    // Reset pet to initial state
    pet = {
        name: "SeaBuddy",
        hunger: 100,
        happiness: 100,
        cleanliness: 100,
        sleeping: false,
        zeroTimer: 0,
        sickTimer: 0,
        dead: false
    };
    
    // Redraw the pet grid with new sprite
    setupPetGrid();
    
    // Update display with fresh state
    render();
    
    console.log('🐙 New game started! Your pet is reborn!');
}

// --- Wire Up Buttons ---
// Connects each button to its action function
function setupButtons() {
    document.getElementById('btn-feed').addEventListener('click', feed);
    document.getElementById('btn-play').addEventListener('click', play);
    document.getElementById('btn-clean').addEventListener('click', clean);
    document.getElementById('btn-sleep').addEventListener('click', sleep);
    document.getElementById('btn-new-game').addEventListener('click', newGame);
    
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
const DEATH_TIME = 60;               // Pet dies after 60 seconds of sickness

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

// This runs every second to check for zero stats and manage sickness
function checkSickness() {
    // Don't track sickness if already dead
    if (isDead()) {
        return;
    }
    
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
        pet.sickTimer = 0;  // Also reset sick timer when recovered
    }
    
    // Track how long pet has been sick
    if (isSick()) {
        pet.sickTimer++;
        
        // Pet dies after 60 seconds of sickness
        if (pet.sickTimer >= DEATH_TIME) {
            pet.dead = true;
            console.log('💔 Oh no! Your pet has passed away...');
        }
    } else {
        // Reset sick timer when pet is no longer sick
        pet.sickTimer = 0;
    }
    
    // Update display if sickness state changed
    render();
    
    // Save state periodically (every 5 seconds to reduce writes)
    if ((pet.zeroTimer % 5 === 0) || (pet.sickTimer % 5 === 0) || pet.dead) {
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
