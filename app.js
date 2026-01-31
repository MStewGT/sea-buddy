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
    
    // Set up the pixel pet grid (placeholder - will be enhanced in SB-004)
    setupPetGrid();
    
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
}

// --- Start the app when the page loads ---
document.addEventListener('DOMContentLoaded', init);
