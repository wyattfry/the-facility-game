# AGENTS.md

Phaser-based raycast FPS. Custom grid raycaster; Phaser handles loop, input, audio, HUD.

## Commands
- `npm run dev` — start Vite dev server
- `npm run build` — `tsc --noEmit` then Vite build
- `npm test` / `npm run test:run` — vitest (watch / single run)
- `npm run lint` — eslint

Always run `tsc --noEmit` and `npm run test:run` after changes before calling work done.

## Layout
- `src/raycast/` — ray casting core (`castRay`, `castView`), pure, well-tested
- `src/render/` — `RaycastRenderer` (walls + billboards + volumetric props), `spriteProjection`, `materials`
- `src/world/` — map types, collision, map validation (`validateMap` enforces reachability/required entities)
- `src/content/facilityMap.ts` — level data: tiles, doors, pickups, guards, objectives
- `src/campaign/` — `CellEscape` (state machine for the opening escape sequence), `CellRuntime`
- `src/guards/` — guard patrol/AI state
- `src/cutscenes/` — scripted sequences (guard fight)
- `src/minigames/` — hacking minigames (wire match, symbol code, frequency tune, power pulse)
- `src/ui/` — `MinigameOverlay`, `MinigameInput`
- `src/scenes/` — Phaser scenes (`BootScene`, `GameScene` ties everything together)
- `src/player/` — `PlayerController` (movement, look, pointer lock)
- `src/audio/` — `CellAudio`
- Tests mirror `src/` under `tests/`

## Conventions
- Map data is plain data (`FacilityMap`), separate from rendering/logic — keep it that way when adding levels/entities.
- Doors are logical grid entries (`Door` in `world/types.ts`), not wall tiles — they don't render as walls; only `tiles` values `!= 0` are solid to the raycaster.
- Billboards (guards/pickups/props) are camera-facing sprites drawn by `RaycastRenderer`; props with `art` set render as volumetric shaded-box models (`ART_3D` table) instead of flat rects.
- `validateMap` is the guardrail against broken levels (missing player start, unreachable objectives, dangling door locks) — run it (via tests or app boot) after editing `facilityMap.ts`.
- TDD is the norm here: most features (collision, minigames, cutscenes, guard patrol) were built failing-test-first — follow that pattern for new gameplay logic.

## Docs
Design + implementation plans: `../../docs/plans/2026-07-11-phaser-raycast-fps-*.md` (one level up, outside this worktree).
