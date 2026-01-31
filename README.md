# 🐙 SeaBuddy

A cozy virtual pet game where you care for a cute sea creature!

## How to Play

1. **Open the game**: Double-click `index.html` or drag it into your web browser to test locally
2. **Care for your pet**: Use the buttons to feed, play, clean, and let your pet sleep
3. **Watch the stats**: Keep hunger, happiness, and cleanliness high to keep your pet happy!

## For Young Coders

Want to learn programming? Try these fun experiments:

1. Open `app.js` in a text editor
2. Find the `pet` object at the top
3. Try changing the starting values (like `hunger: 50`)
4. Save the file and refresh the browser to see what happens!

## Files

- `index.html` - The structure of the game (what you see)
- `styles.css` - How the game looks (colors, sizes, layout)
- `app.js` - The game logic (what happens when you click buttons)
- `assets/pets/` - Pet sprite images used for random pet selection
- `assets/trash/` - Trash sprites used as cleanliness decorations

## Sprites

SeaBuddy uses image sprites instead of pixel grids. Pet sprites live in `assets/pets/` and are randomly selected on first load and on New Game. The selected sprite is persisted in localStorage and restored on refresh.

Trash sprites live in `assets/trash/` and appear in the tank as cleanliness decreases. Cleaning removes trash items as cleanliness increases.

## No Installation Needed

This game runs entirely in your browser - no internet or special software required!

## PWA Notes

SeaBuddy is now a Progressive Web App. Service workers require HTTPS or localhost, so the game can be served from a local server or your Traefik setup to enable offline support and installability.

## Docker + Traefik (Local Hosting)

1. Create a Traefik external network (if you don't already have one):
   - Network name must be `traefik` to match the compose file.
2. Set environment variables before starting:
   - `TRAEFIK_HOST` (e.g., `seabuddy.local`)
   - `TRAEFIK_ENTRYPOINTS` (e.g., `websecure` or `web`)
3. Build and run:
   - `docker compose up -d --build`
4. Visit your private URL in Traefik.

If you prefer a different network name or router rule, update the labels in docker-compose.yml.
