# Phaser Raycast FPS Design

## Concept

A short, retro pixel-art 2.5D first-person shooter built with Phaser 3 and TypeScript. The player begins imprisoned in a hostile sci-fi facility, escapes the detention block, steals an automatic laser pistol, sabotages the facility reactor, and races to evacuation before it explodes.

The first release targets desktop browsers with keyboard and mouse controls.

## Technical Approach

The game uses a custom grid-based raycaster rather than true 3D. Phaser manages the game loop, input, audio, menus, HUD, and drawing. The raycaster converts tile-map data into a first-person corridor view and handles wall depth. Enemies, pickups, doors, and effects appear as depth-sorted billboard sprites. Mouse pitch provides wider limited visual vertical look, clamped to ±48 internal pixels, by shifting the horizon, walls, billboards, and weapon; collision and hitscan remain horizontal.

Maps store walls, doors, locked passages, pickups, enemies, the player start, checkpoints, and objectives as data. This keeps level changes separate from core game logic.

## Campaign Flow

1. The player awakens unarmed in a prison cell.
2. A system failure opens the cell, allowing the player to evade or overpower the first guard and obtain an automatic laser pistol.
3. The player escapes the detention block and obtains a security keycard.
4. Facility records reveal that the reactor powers an enemy weapons program.
5. The player fights through the laboratory and security sectors.
6. The player enters the reactor sector and activates the destruction sequence.
7. A countdown begins, and the player follows newly opened emergency routes back to an evacuation lift or shuttle.
8. Reaching evacuation before time expires wins the game.

The prison block doubles as a tutorial for movement, aiming, interaction, shooting, overheating, and reloading. The cell door begins locked, and the player must search the cell and complete a multi-stage transmitter hack to escape.

## Cell Escape Puzzle

The cell contains a toilet, a single-use food tray, and a damaged Wi-Fi transmitter. Centering an interactive object shows an E-key prompt. The player removes a loose metal piece from the toilet, uses it to break open the transmitter, matches colored wires to hot-wire it, tunes into the maintenance frequency, reconstructs a rotating three-symbol access code, and sends an overload signal during a power fluctuation. Only the final signal opens the cell door.

The minigames appear as pixel-art overlays over a dimmed first-person view. Escape closes an overlay without counting as failure. Completed stages remain complete after a guard investigation. The food can be eaten once to restore health up to the maximum. Death restarts the cell puzzle and restores the food.

Failing a minigame causes an electrical shock effect but does not remove health. A nearby guard shouts, “WHAT WAS THAT? DID ONE OF YOU GUYS TRY TO HACK SOMETHING?” There is a 25% chance that he enters to investigate. If he enters, a five-second side-view pixel cutscene fades in: the guard enters, the prisoner throws two punches, the guard blocks and counters, and the prisoner falls. Only this beating removes health. Damage is applied before the view fades back to first person at the cell position, and it is fatal when it reduces health to zero.

The first three guard cutscenes must play fully. Starting with the fourth viewing, an “Esc or Space to skip” prompt appears. The completed-viewing count persists with campaign save data.

Before escape, the guard visibly patrols back and forth outside the cell and sometimes pauses to look through the doorway. His patrol pauses while a minigame overlay is open. After a failure he warns the player from the corridor; only the 25% investigation outcome makes him unlock and enter the cell for the cutscene. His patrol resets afterward so he cannot permanently block the player. He cannot be attacked during the cell puzzle.

## Controls

- WASD: move
- Mouse: turn and aim with limited vertical look
- Left mouse button: hold to fire
- Shift: sprint
- E: interact
- R: reload
- Escape: pause and release pointer lock

## Weapon and Combat

The player's laser pistol fires automatically while the trigger is held. It has two independent constraints:

- Each shot consumes energy from the current magazine. An empty magazine requires a manual reload, which takes a short amount of time.
- Each shot adds heat. Heat falls while the weapon is not firing. At maximum heat, the weapon locks until it cools below a safe threshold.

These systems reward controlled bursts. The first version has one weapon and no inventory screen or weapon switching.

Human guards wear readable sci-fi armor and carry energy rifles. Color and silhouette distinguish standard guards, faster assault guards, and heavily armored guards. Guards patrol, react to sound, pursue the player, and fire when they have line of sight. Elaborate squad tactics and a full stealth system are outside the first version.

Pickups include health packs, energy magazines, and keycards. Death restarts the current sector. During the finale, death or an expired timer restarts the reactor escape sequence.

## World and Visual Direction

The game renders at a low internal resolution with crisp scaling. It uses industrial pixel-art wall textures, colored sector lighting, animated doors, warning panels, and machinery. Guards are billboard sprites with directional movement and combat animation.

The connected facility contains three visually distinct areas:

- **Detention block:** cold blue lighting, prison cells, solid wall framing around readable door openings, guard stations, and a guided tutorial route. The cell door starts closed and opens only after the transmitter escape puzzle, while the keycard exit remains closed.
- **Laboratory and security wing:** brighter machinery, branching rooms, locked doors, and increased resistance.
- **Reactor sector:** dark industrial spaces, red warning lights, stronger guards, and the sabotage controls.

After sabotage, alarms, sparks, smoke, red lighting, newly opened emergency doors, and fresh guard deployments transform the return route without requiring a second map.

## Interface and Audio

The HUD displays health, current magazine charge, reserve magazines, weapon heat, keycard status, and the current objective. The finale adds a prominent countdown.

Audio includes pistol fire, dry-fire and overheat cues, guard alerts, footsteps, doors, pickups, ambient machinery, reactor alarms, and escalating countdown music. Placeholder assets are acceptable until the gameplay loop is stable.

## Game States and Saving

The game includes a title screen, active campaign, pause menu, game-over state, and victory screen. Progress saves to browser storage at the start of each sector. Missing or invalid save data safely starts a new campaign.

If pointer lock is lost, aiming pauses and the game explains how to resume. Map loading validates required player starts, objectives, doors, and reachable critical paths and reports useful development errors.

## Testing

Automated tests cover:

- Raycasting and distance calculations
- Player and projectile collision
- Heat, overheat recovery, ammunition, and reload rules
- Enemy line of sight and state changes
- Keycards and locked doors
- Checkpoint and save-data behavior
- Reactor activation and countdown outcomes

Browser playtests verify pointer-lock controls, rendering, audio, performance, combat balance, objective clarity, and completion of the full campaign.

## Initial Scope Boundaries

The first playable campaign excludes multiplayer, mobile controls, true 3D geometry, multiple weapons, an inventory screen, elaborate stealth, procedural maps, and advanced squad AI. These can be reconsidered only after the complete short campaign is playable.
