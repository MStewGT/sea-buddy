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
            dead: pet.dead,
            petSpriteFile: currentPetSprite?.file || null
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
            if (typeof data.petSpriteFile === 'string') {
                setPetSpriteFromFile(data.petSpriteFile);
            }
            console.log('🐙 Welcome back! Your pet remembers you!');
        }
    } catch (e) {
        // If saved data is corrupt, just use defaults
        console.warn('Could not load pet state:', e);
    }
}

// --- Pet Sprite Assets ---
// Sprites are individual image files located in assets/pets
const PET_ASSETS = [
    { name: 'Anglerfish', file: 'Anglerfish.png' },
    { name: 'Clownfish', file: 'Clownfish.png' },
    { name: 'Crab', file: 'Crab.png' },
    { name: 'Eel', file: 'Eel.png' },
    { name: 'Jellyfish', file: 'Jellyfish.png' },
    { name: 'Seahorse', file: 'Seahorse.png' },
    { name: 'Shark', file: 'Shark.png' },
    { name: 'Shrimp', file: 'Shrimp.png' },
    { name: 'Starfish', file: 'Starfish.png' },
    { name: 'Stingray', file: 'Stingray.png' }
];

// Currently selected pet sprite asset
let currentPetSprite = PET_ASSETS[0];
let hasSavedSprite = false;
let petMoveTimer = null;

// Trash assets for cleanliness decoration
const TRASH_ASSETS = [
    { name: 'Apple', file: 'Apple.png' },
    { name: 'Bottle', file: 'Bottle.png' },
    { name: 'Can', file: 'Can.png' },
    { name: 'Lure', file: 'Lure.png' }
];

let trashItems = [];

// --- Helper Functions ---

// Clamp keeps a number between a min and max value
// Example: clamp(150, 0, 100) returns 100
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// --- Pet Selection ---
// Randomly select a pet sprite from the available options
function selectRandomPet() {
    const randomIndex = Math.floor(Math.random() * PET_ASSETS.length);
    currentPetSprite = PET_ASSETS[randomIndex];
    updatePetSprite();
    console.log('🌊 A wild ' + PET_ASSETS[randomIndex].name + ' appears!');
}

// Restore a pet sprite from a saved filename
function setPetSpriteFromFile(fileName) {
    const match = PET_ASSETS.find(asset => asset.file === fileName);
    if (match) {
        currentPetSprite = match;
        hasSavedSprite = true;
        updatePetSprite();
    }
}

// Update the pet sprite image in the tank
function updatePetSprite() {
    const sprite = document.getElementById('pet-sprite');
    if (!sprite) {
        return;
    }
    sprite.src = 'assets/pets/' + currentPetSprite.file;
    sprite.alt = currentPetSprite.name;
}

// --- Pet Movement ---
function movePetRandomly() {
    const tank = document.getElementById('tank');
    const petGrid = document.getElementById('pet-grid');
    if (!tank || !petGrid) {
        return;
    }

    if (pet.sleeping) {
        return;
    }

    const tankRect = tank.getBoundingClientRect();
    const petRect = petGrid.getBoundingClientRect();

    const maxX = Math.max(0, tankRect.width - petRect.width);
    const maxY = Math.max(0, tankRect.height - petRect.height);

    const x = Math.random() * maxX;
    const y = Math.random() * maxY;

    petGrid.style.left = `${x}px`;
    petGrid.style.top = `${y}px`;
}

function startPetMovement() {
    if (isDead()) {
        return;
    }
    if (petMoveTimer) {
        clearInterval(petMoveTimer);
    }
    movePetRandomly();
    petMoveTimer = setInterval(movePetRandomly, 3000);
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

    // Update trash decorations based on cleanliness
    updateTrashLayer();
    
    // Disable buttons if pet is dead
    const buttons = ['btn-feed', 'btn-play', 'btn-clean', 'btn-sleep'];
    buttons.forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) {
            btn.disabled = isDead();
        }
    });

    // Flip sprite when dead
    const petSprite = document.getElementById('pet-sprite');
    if (petSprite) {
        petSprite.classList.toggle('dead', isDead());
    }
    
    // Show New Game button only when pet is dead
    const newGameBtn = document.getElementById('btn-new-game');
    if (newGameBtn) {
        newGameBtn.style.display = isDead() ? 'block' : 'none';
    }
}

// --- Trash Decorations ---
function getTrashTargetCount() {
    if (pet.cleanliness >= 80) return 0;
    if (pet.cleanliness >= 60) return 1;
    if (pet.cleanliness >= 40) return 2;
    if (pet.cleanliness >= 20) return 3;
    return 4;
}

function createTrashItem() {
    const asset = TRASH_ASSETS[Math.floor(Math.random() * TRASH_ASSETS.length)];
    const item = document.createElement('img');
    item.className = 'trash-item';
    item.src = 'assets/trash/' + asset.file;
    item.alt = '';
    item.style.left = (Math.random() * 70 + 10) + '%';
    item.style.top = (Math.random() * 60 + 20) + '%';
    return item;
}

function updateTrashLayer() {
    const layer = document.getElementById('trash-layer');
    if (!layer) {
        return;
    }

    const target = getTrashTargetCount();

    while (trashItems.length < target) {
        const item = createTrashItem();
        trashItems.push(item);
        layer.appendChild(item);
    }

    while (trashItems.length > target) {
        const item = trashItems.pop();
        if (item && item.parentNode === layer) {
            layer.removeChild(item);
        }
    }
}

// --- Initialize the App ---
// This runs when the page loads
function init() {
    // Load saved state before first render (if any exists)
    loadState();
    
    // Randomize pet sprite on initial load if none was saved
    if (!hasSavedSprite) {
        selectRandomPet();
    }
    
    // Draw initial state
    render();
    
    // Set up the pet sprite container and draw the pet
    setupPetGrid();

    // Start random pet movement
    startPetMovement();
    
    // Wire up action buttons
    setupButtons();
    
    // Start the stat decay timer - stats decrease every 10 seconds!
    startDecayTimer();
    
    // Start the sickness timer - checks every second if any stat is at 0
    startSicknessTimer();
    
    console.log('🐙 SeaBuddy is ready! Have fun caring for your pet!');
}

// Create the pet sprite container
function setupPetGrid() {
    const grid = document.getElementById('pet-grid');
    grid.innerHTML = ''; // Clear any existing sprite

    const sprite = document.createElement('img');
    sprite.id = 'pet-sprite';
    sprite.className = 'pet-sprite';
    sprite.alt = currentPetSprite.name || 'Pet';
    grid.appendChild(sprite);

    updatePetSprite();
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
    if (pet.sleeping || isDead()) {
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

    // Pause pet movement while sleeping
    if (petMoveTimer) {
        clearInterval(petMoveTimer);
        petMoveTimer = null;
    }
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

    // Resume pet movement after waking
    startPetMovement();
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

    // Restart random pet movement
    startPetMovement();
    
    // Update display with fresh state
    render();
    saveState();
    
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
            if (petMoveTimer) {
                clearInterval(petMoveTimer);
                petMoveTimer = null;
            }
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
