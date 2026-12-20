# best-flight-game-20261219-1200

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/tronolllanj-creator/best-flight-game-20261219-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/tronolllanj-creator/best-flight-game-20261219-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/reward?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

# WINDWARD POST

ORIGINAL ARCADE FLIGHT GAME IN CHASE VIEW

Pilot a small postal mail plane over a vibrant sunset coast featuring sparkling ocean, sandy shorelines, green headlands, a functioning lighthouse, spinning wind turbines, a harbour town with glowing windows, and distant mountains. Navigate through glowing target rings in precise numerical order, manage your throttle and altitude, prevent stalls, and finally line up and land smoothly on the coastal runway strip.

## Controls

- **Pitch & Roll**: Arrow keys or WASD
- **Throttle**: Shift/Ctrl or R/F
- **Steering Assist**: Gentle mouse drag or pointer position
- **Boost**: Spacebar
- **Pause**: P
- **Mute**: M
- **Start / Restart**: Enter key or UI buttons

## HUD and Instruments

- Large numerical display for Altitude, Speed, and Heading
- Lit round analogue-style gauges for Altimeter, Airspeed, Compass Strip, and Vertical Speed
- Real-time Throttle bar, Boost meter, Ring counter, Timer, Score tally, and a Direction Arrow pointing to your next objective

## Scoring and Landing

Flying through target rings awards score bonuses and particle effects. After the final ring, approach the illuminated runway strip. Successful landing is graded with star ratings and letter grades calculated from your ring accuracy, flight time, and touchdown smoothness.

## Running Locally

Serve the repository directory using any static file server:

```bash
npx serve .
```

Then open `http://localhost:3000` in Desktop Chrome.

## Source Layout

- `game/index.html`: Main HTML entry point and canvas container
- `game/src/config.js`: Game constants, color palette, and course configuration
- `game/src/world.js`: Flight physics, seed generation, collision detection, and game state
- `game/src/render.js`: Sunset landscape rendering, aircraft sprites, and full HUD
- `game/src/audio.js`: Synthesised WebAudio sound effects
- `game/src/input.js`: Keyboard, pointer, and UI mouse event handlers
- `game/src/main.js`: Game loop, asset-free initialization, and screenshot capture
- `main.ts`: Build and dossier generation script for Node 22

## Licence

MIT Licence.

<sub>Built as part of make.fun</h5>
