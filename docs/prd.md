# 📘 Product Requirements Document (PRD)

## Project Name: **SeaBuddy**

**Genre:** Virtual Pet / Tamagotchi-style
**Platform:** Web (HTML, CSS, JavaScript – no backend)
**Target Age:** 8–12
**Primary Goal:** Teach foundational web programming through a fun, visual, interactive game.

---

## 1. Product Vision

**SeaBuddy** is a simple, pixel-art virtual pet game where players care for a sea animal by feeding, playing, cleaning, and resting it. The pet’s mood and health change over time based on player actions.

The experience should feel:

* Cozy
* Calm
* Cute
* Encouraging (never punishing)

The game is intentionally *slow*, *forgiving*, and *understandable*.

---

## 2. Target User

### Primary User

* A 10-year-old learning programming
* Short attention span
* Motivated by visuals and progress
* Learns best by changing things and seeing what happens

### Secondary User

* Parent or mentor
* Wants clear logic
* Wants safe, offline, no-API gameplay
* Wants code that’s readable and modifiable

---

## 3. Core Gameplay Loop

1. Pet stats slowly decrease over time
2. Player clicks actions to restore stats
3. Pet mood updates based on stats
4. Visual feedback reinforces learning
5. Player returns later to care for pet again

There is **no hard fail state**. The pet can become “sick” but is always recoverable.

---

## 4. Game Mechanics

### 4.1 Stats

| Stat        | Description                    | Range |
| ----------- | ------------------------------ | ----- |
| Hunger      | How well-fed the pet is        | 0–100 |
| Happiness   | How playful/content the pet is | 0–100 |
| Cleanliness | How clean the pet and tank are | 0–100 |

---

### 4.2 Stat Decay

* Occurs every **10 seconds**
* Default decay:

  * Hunger: −5
  * Happiness: −3
  * Cleanliness: −4
* If sleeping, decay is reduced by ~70%

---

### 4.3 Player Actions

| Action | Effect                                           |
| ------ | ------------------------------------------------ |
| Feed   | +15 Hunger, −2 Cleanliness                       |
| Play   | +15 Happiness, −3 Hunger                         |
| Clean  | +20 Cleanliness                                  |
| Sleep  | Reduces decay for 20 seconds, +5 Happiness after |

All stats are clamped between **0–100**.

---

### 4.4 Mood System

Mood is derived from current stats:

| Condition            | Mood          |
| -------------------- | ------------- |
| All stats > 70       | Thriving ✨    |
| Any stat < 25        | Needs Help 🥺 |
| Any stat = 0 for 30s | Sick 🤒       |
| Sleeping             | Sleeping 💤   |

Mood is displayed as:

* Text
* Emoji
* Optional border color changes

---

### 4.5 Sickness

* If any stat is 0 for 30 seconds:

  * Pet becomes “Sick”
  * Tank border turns red
  * Mood message changes
* Sickness is removed once all stats > 20

No permanent death. Ever.

---

## 5. Visual Design & Theme

### 5.1 Overall Theme

**“Cozy pixel aquarium”**

* Calm underwater colors
* Rounded UI
* Soft gradients
* Slow animations (bubbles, idle movement)

Color palette:

* Deep blue backgrounds
* Teal and aqua accents
* Soft purple or coral highlights
* High contrast for readability

---

### 5.2 Layout Structure

Single-page layout:

```
+---------------------+
| Pet Name + Mood     |
+---------------------+
| Aquarium / Tank     |
|  Pixel Pet Center   |
+---------------------+
| Stat Bars           |
| Hunger / Happy /    |
| Clean               |
+---------------------+
| Action Buttons      |
| Feed | Play | Clean |
| Sleep               |
+---------------------+
```

Mobile-first, vertical layout.

---

### 5.3 Art Style

#### Pixel Art Rules

* Grid-based pixel art (16×16 or 24×24)
* Drawn using HTML/CSS grid
* No canvas in initial version
* Limited color palette per pet

#### Pet Design

* Cute, simple shapes
* Big eyes
* Symmetry preferred
* Easily modifiable sprite data

Example pets:

* Octopus (starter pet)
* Turtle
* Clownfish
* Seal

---

### 5.4 Aquarium Background

* Static gradient background
* Subtle bubble overlay
* No scrolling
* Optional sand/rocks at bottom

---

## 6. User Interface Components

### 6.1 Buttons

* Large, rounded
* Emoji + text
* Clear feedback on click
* Disabled briefly after click (optional)

### 6.2 Stat Bars

* Horizontal bars
* Smooth width transitions
* Color changes at low values

---

## 7. Technical Requirements

### 7.1 Stack

* HTML (structure)
* CSS (layout, pixel art, animation)
* JavaScript (state, timers, logic)

### 7.2 Constraints

* No backend
* No APIs
* No accounts
* No tracking
* Must run offline

---

## 8. Data Model (Conceptual)

```js
pet = {
  name: "SeaBuddy",
  hunger: 100,
  happiness: 100,
  cleanliness: 100,
  sleeping: false,
  zeroTimer: 0
}
```

---

## 9. Educational Goals (Hidden Curriculum)

What the kid learns *without realizing it*:

* Variables and state
* Timers (`setInterval`)
* Conditionals
* UI updates
* Event listeners
* Separation of concerns
* Debugging by observation

---

## 10. Accessibility & Safety

* Large text
* High contrast
* No chat or sharing
* No ads
* No reading-heavy gameplay
* No failure punishment

---

## 11. Future Expansion (Optional)

Not part of v1, but designed for:

* Multiple pets
* Unlockable items
* Food types
* Saved progress (`localStorage`)
* Day/night cycle
* Tank decorations

---

## 12. Definition of Done

The project is complete when:

* Pet stats change over time
* Buttons affect stats
* Mood updates correctly
* Pixel pet renders correctly
* Game is fun after 5 minutes
* A kid can change numbers and see results

---

## 13. Success Metric

**Primary:**

> The kid says “Can I change what happens if I feed it?”

That means the project worked.

---
