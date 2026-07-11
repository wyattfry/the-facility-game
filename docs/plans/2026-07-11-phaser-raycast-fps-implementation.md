# Phaser Raycast FPS Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a complete short Phaser 3 raycast FPS campaign in which a prisoner escapes a sci-fi facility, sabotages its reactor, and evacuates before detonation.

**Architecture:** A Vite-powered Phaser 3 application uses a custom TypeScript grid raycaster for the first-person world. Pure gameplay systems are isolated from Phaser so Vitest can test weapon, map, AI, objective, and save behavior; Phaser scenes connect those systems to rendering, input, audio, and UI.

**Tech Stack:** TypeScript, Phaser 3, Vite, Vitest, ESLint, HTML5 Canvas, browser Pointer Lock and localStorage APIs.

---

### Task 1: Bootstrap the Application

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `index.html`
- Create: `src/main.ts`
- Create: `src/game/config.ts`
- Create: `src/scenes/BootScene.ts`
- Create: `src/style.css`
- Create: `tests/smoke/config.test.ts`

**Steps:**

1. Initialize Git with `git init` because the project folder is currently not a repository.
2. Create `package.json` with scripts `dev`, `build`, `test`, `test:run`, and `lint`; add Phaser as a dependency and Vite, TypeScript, Vitest, ESLint, and TypeScript ESLint as development dependencies.
3. Write a failing test asserting the game config uses Phaser canvas rendering, an internal resolution of 320×180, pixel-art mode, and the boot scene.
4. Run `npm install && npm run test:run -- tests/smoke/config.test.ts`; expect failure because `src/game/config.ts` does not exist.
5. Add the minimal Vite entry point, Phaser config, boot scene, full-page CSS, and HTML mount element.
6. Run the focused test, then `npm run build`; expect both to succeed.
7. Commit with `git add . && git commit -m "chore: bootstrap Phaser game"`.

### Task 2: Define and Validate Map Data

**Files:**
- Create: `src/world/types.ts`
- Create: `src/world/validateMap.ts`
- Create: `src/content/facilityMap.ts`
- Create: `tests/world/validateMap.test.ts`

**Steps:**

1. Define types for tile rows, wall materials, player start, doors, pickups, guards, checkpoints, objectives, and sectors.
2. Write failing tests for a valid map plus missing player start, non-rectangular rows, entities inside solid tiles, duplicate IDs, and missing required objectives.
3. Run `npm run test:run -- tests/world/validateMap.test.ts`; expect module-not-found failure.
4. Implement `validateMap(map): string[]` with deterministic messages for every invalid condition.
5. Add a small initial detention-block map containing a cell, corridor, guard station, pistol pickup, keycard, and exit door.
6. Run the focused tests and `npm run build`; expect success.
7. Commit with `git add src/world src/content tests/world && git commit -m "feat: add validated facility map format"`.

### Task 3: Implement Raycasting Math

**Files:**
- Create: `src/raycast/types.ts`
- Create: `src/raycast/castRay.ts`
- Create: `src/raycast/castView.ts`
- Create: `tests/raycast/castRay.test.ts`
- Create: `tests/raycast/castView.test.ts`

**Steps:**

1. Write failing tests showing that DDA ray traversal returns wall tile, perpendicular distance, hit side, texture coordinate, and world hit position for cardinal and diagonal rays.
2. Write a failing view test asserting one ray is emitted per screen column across the configured field of view and distances are fish-eye corrected.
3. Run `npm run test:run -- tests/raycast`; expect failures.
4. Implement `castRay(grid, origin, direction, maxDistance)` using DDA traversal and explicit bounds handling.
5. Implement `castView(grid, camera, screenWidth)` returning a column hit array.
6. Run raycast tests; expect all to pass.
7. Commit with `git add src/raycast tests/raycast && git commit -m "feat: implement grid raycaster"`.

### Task 4: Render the First-Person World

**Files:**
- Create: `src/scenes/GameScene.ts`
- Create: `src/render/RaycastRenderer.ts`
- Create: `src/render/materials.ts`
- Create: `src/render/spriteProjection.ts`
- Create: `tests/render/spriteProjection.test.ts`
- Modify: `src/game/config.ts`

**Steps:**

1. Write failing tests for projecting a billboard into screen coordinates, rejecting sprites behind the camera, and scaling by perpendicular distance.
2. Run `npm run test:run -- tests/render/spriteProjection.test.ts`; expect failure.
3. Implement pure sprite projection.
4. Implement a Phaser renderer that draws ceiling, floor, textured wall slices, a depth buffer, and depth-sorted billboard sprites.
5. Add `GameScene`, load the detention map, and register it after `BootScene`.
6. Run unit tests and `npm run build`; expect success. Run `npm run dev` and verify the prison cell renders with crisp scaling.
7. Commit with `git add src tests/render && git commit -m "feat: render raycast facility view"`.

### Task 5: Add Player Movement, Collision, and Pointer Lock

**Files:**
- Create: `src/player/PlayerController.ts`
- Create: `src/world/collision.ts`
- Create: `tests/world/collision.test.ts`
- Modify: `src/scenes/GameScene.ts`
- Modify: `src/style.css`

**Steps:**

1. Write failing collision tests for free movement, wall blocking, radius-based sliding, and locked-door blocking.
2. Run `npm run test:run -- tests/world/collision.test.ts`; expect failure.
3. Implement circle-versus-grid collision and axis-separated sliding.
4. Implement WASD movement, Shift sprinting, horizontal mouse turning, visual pitch clamped to ±48 internal pixels, pointer lock, Escape pause, and click-to-resume messaging. Apply pitch consistently to the horizon, wall and billboard projection, and a subtle weapon offset while leaving collision and hitscan horizontal.
5. Clamp frame delta so returning to a background tab cannot teleport the player.
6. Frame the starting cell-door opening with solid wall tiles on both visible sides. The later cell-escape task reverses its temporary open state so the puzzle controls it. Then run tests and build and manually verify movement, collision, wider vertical look, sprint, pause, and pointer-lock recovery.
7. Commit with `git add src tests/world && git commit -m "feat: add first-person player controls"`.

### Task 5A: Build the Interactive Cell Escape

**Files:**
- Create: `src/campaign/CellEscape.ts`
- Create: `src/interactions/InteractionTarget.ts`
- Create: `src/minigames/WireMatch.ts`
- Create: `src/minigames/FrequencyTune.ts`
- Create: `src/minigames/SymbolCode.ts`
- Create: `src/minigames/PowerPulse.ts`
- Create: `src/ui/MinigameOverlay.ts`
- Create: `src/ui/GuardFightCutscene.ts`
- Create: `src/ai/CellGuardPatrol.ts`
- Create: `tests/campaign/CellEscape.test.ts`
- Create: `tests/minigames/cellMinigames.test.ts`
- Modify: `src/content/facilityMap.ts`
- Modify: `src/scenes/GameScene.ts`

**Steps:**

1. Write failing tests for the ordered metal-piece, casing, wire, frequency, symbol, and overload stages; verify the cell door remains closed until completion.
2. Write failing tests for one-use food healing, zero-damage hack failures, persistent completed stages, deterministic 25% investigation threshold, beating damage, death reset, and food restoration.
3. Run `npm run test:run -- tests/campaign tests/minigames`; expect failures because the cell escape systems do not exist.
4. Implement a pure cell-escape state machine with injected randomness and explicit events for objective text, sound, warning, investigation, damage, death, and door opening.
5. Implement the four short deterministic minigame models and keyboard/mouse pixel overlay. Escape closes the overlay without failure.
6. Add toilet, food, and transmitter interaction targets to the cell; keep the framed cell door closed and blocking until the overload succeeds.
7. Add the guard warning and a five-second side-view pixel cutscene: guard entrance, two prisoner punches, block, counter, knockdown, damage, and return to the cell. Require three full viewings before Escape or Space can skip it, and expose the count for campaign saving.
8. Add a visible guard patrol outside the cell with pacing and look-in pauses. Pause it during minigames, transition it into the investigation, reset it afterward, and keep it non-attackable during the puzzle.
9. Connect placeholder sound cues, disable consumed props and stale prompts, and test overlay cancellation, interaction prompts, door mutation, patrol transitions, cutscene timing/skipping, and control restoration.
10. Run focused and full tests, lint, and build; manually verify success, retry, patrol visibility, investigation, food, death, cutscene playback/skipping, and early-exit prevention in the browser.
11. Commit with `git add src tests docs && git commit -m "feat: add interactive cell escape puzzle"`.

### Task 6: Implement the Automatic Laser Pistol

**Files:**
- Create: `src/combat/Weapon.ts`
- Create: `src/combat/hitscan.ts`
- Create: `src/player/PlayerState.ts`
- Create: `tests/combat/Weapon.test.ts`
- Create: `tests/combat/hitscan.test.ts`
- Modify: `src/scenes/GameScene.ts`

**Steps:**

1. Write failing tests for automatic fire cadence, charge consumption, manual reload, reload cancellation rules, passive cooling, overheat lock, and safe-threshold recovery.
2. Write failing hitscan tests for nearest visible target selection and wall occlusion.
3. Run `npm run test:run -- tests/combat`; expect failure.
4. Implement a deterministic weapon state machine with configurable magazine size, reserves, rounds per second, heat per shot, cooling rate, reload duration, and unlock threshold.
5. Implement center-screen hitscan against walls and guard collision circles.
6. Connect held mouse fire and R reload to `GameScene`; add muzzle flash, screen kick, hit flash, and placeholder sound hooks.
7. Run tests, build, and manually verify burst firing, overheating, cooling, empty magazines, and reload timing.
8. Commit with `git add src tests/combat && git commit -m "feat: add automatic overheating laser pistol"`.

### Task 7: Add Guards and Combat AI

**Files:**
- Create: `src/ai/Guard.ts`
- Create: `src/ai/updateGuard.ts`
- Create: `src/ai/navigation.ts`
- Create: `src/combat/damage.ts`
- Create: `tests/ai/updateGuard.test.ts`
- Create: `tests/ai/navigation.test.ts`
- Modify: `src/scenes/GameScene.ts`

**Steps:**

1. Write failing tests for idle patrol, sound investigation, line-of-sight detection, pursuit, attack range, cooldown, losing sight, taking damage, and death.
2. Write failing grid-path tests for navigating around walls and through unlocked doors.
3. Run `npm run test:run -- tests/ai`; expect failure.
4. Implement finite guard states and simple breadth-first grid navigation with local movement smoothing.
5. Add standard, assault, and armored configurations differing only in speed, health, fire rate, damage, armor color, and sprite scale.
6. Connect guard shots to player damage and player hitscan to guard damage; add directional billboard animation states.
7. Run automated tests, build, and playtest a detention encounter.
8. Commit with `git add src tests/ai && git commit -m "feat: add armed facility guards"`.

### Task 8: Add Interaction, Pickups, Doors, and HUD

**Files:**
- Create: `src/world/interactions.ts`
- Create: `src/ui/Hud.ts`
- Create: `tests/world/interactions.test.ts`
- Modify: `src/scenes/GameScene.ts`

**Steps:**

1. Write failing tests for E-key interaction range, pistol pickup, health limits, magazine reserves, keycard collection, locked doors, and unlocking with the correct keycard.
2. Run `npm run test:run -- tests/world/interactions.test.ts`; expect failure.
3. Implement interaction selection and pickup/door state changes.
4. Build the pixel HUD for health, magazine charge, reserves, heat, keycard, crosshair, interaction prompt, and objective text.
5. Add an animated door open fraction that affects collision and ray hits consistently.
6. Run tests and build; manually complete the detention tutorial and open its exit.
7. Commit with `git add src tests/world && git commit -m "feat: add facility interactions and HUD"`.

### Task 9: Build Campaign Progression and Reactor Finale

**Files:**
- Expand: `src/content/facilityMap.ts`
- Create: `src/campaign/Campaign.ts`
- Create: `src/campaign/objectives.ts`
- Create: `tests/campaign/Campaign.test.ts`
- Modify: `src/scenes/GameScene.ts`

**Steps:**

1. Write failing tests for the ordered objectives: escape cell, obtain pistol, obtain keycard, cross laboratory/security, enter reactor, sabotage reactor, and evacuate.
2. Write failing tests for countdown start, expiry failure, death during escape, emergency-door changes, and evacuation victory.
3. Run `npm run test:run -- tests/campaign`; expect failure.
4. Implement the campaign state machine and objective event API.
5. Expand the map into detention, laboratory/security, and reactor sectors with checkpoints, guard tiers, pickups, reactor controls, an emergency return route, and evacuation trigger.
6. Add alarm lighting, sparks, smoke, warning messages, and escalating spawn pressure during the countdown.
7. Run tests and build; play through the entire campaign and verify both timeout and victory paths.
8. Commit with `git add src tests/campaign && git commit -m "feat: add reactor sabotage campaign"`.

### Task 10: Add Scenes, Checkpoints, and Save Safety

**Files:**
- Create: `src/scenes/TitleScene.ts`
- Create: `src/scenes/PauseScene.ts`
- Create: `src/scenes/EndScene.ts`
- Create: `src/save/SaveStore.ts`
- Create: `tests/save/SaveStore.test.ts`
- Modify: `src/game/config.ts`
- Modify: `src/scenes/GameScene.ts`

**Steps:**

1. Write failing tests for save versioning, valid round trips, rejection of corrupt or outdated data, sector checkpoint restoration, and reactor-escape checkpoint restoration.
2. Run `npm run test:run -- tests/save/SaveStore.test.ts`; expect failure.
3. Implement a versioned localStorage adapter with runtime validation and safe new-game fallback.
4. Add title, pause, game-over, and victory scenes; connect new game, continue, resume, restart checkpoint, and return-to-title actions.
5. Save on sector entry and reactor activation; never save transient enemy projectile or animation state.
6. Run tests and build; manually test new game, continue, corrupt storage, death, timer failure, and victory.
7. Commit with `git add src tests/save && git commit -m "feat: add campaign saves and game states"`.

### Task 11: Replace Placeholders and Polish Presentation

**Files:**
- Create: `public/assets/textures/`
- Create: `public/assets/sprites/`
- Create: `public/assets/audio/`
- Create: `src/content/assets.ts`
- Modify: `src/scenes/BootScene.ts`
- Modify: `src/render/materials.ts`
- Modify: `src/scenes/GameScene.ts`
- Create: `ATTRIBUTION.md`

**Steps:**

1. Establish a small fixed asset manifest for wall textures, doors, three guard palettes, pistol frames, pickups, effects, ambience, weapons, UI, alarms, and music.
2. Add or create license-compatible pixel assets and record every external source and license in `ATTRIBUTION.md`.
3. Load assets in `BootScene` with visible progress and a recoverable error message.
4. Replace placeholder visuals and sounds; add damage feedback, guard hit/death animation, pistol animation, screen transitions, and sector ambience.
5. Run `npm run build`; expect no missing-asset warnings. Play through at 320×180 internal resolution and at common browser sizes.
6. Commit with `git add public src ATTRIBUTION.md && git commit -m "feat: add final pixel art and audio"`.

### Task 12: Final Verification and Release Build

**Files:**
- Create: `README.md`
- Create: `tests/e2e/manual-checklist.md`
- Modify: files discovered by verification only when a failing check demonstrates a defect

**Steps:**

1. Document install, development, test, build, controls, campaign goal, save behavior, and asset licensing in `README.md`.
2. Create a manual checklist covering Chrome and Firefox, pointer lock, keyboard controls, audio start restrictions, resize/fullscreen behavior, every objective, every guard type, death at each checkpoint, reload/overheat edge cases, timeout, and victory.
3. Run `npm run lint`, `npm run test:run`, and `npm run build`; expect zero errors and all tests passing.
4. Serve the production build locally with `npm run preview` and complete the checklist from a clean browser profile.
5. Fix only defects demonstrated by verification, adding a regression test before each code fix.
6. Repeat the full automated suite and campaign playthrough.
7. Commit with `git add . && git commit -m "docs: prepare raycast FPS release"`.
