# Cinderline

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/ep0019842-blip/makefun-racing-game/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/ep0019842-blip/makefun-racing-game/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

A ridge grand prix that runs in a desktop browser from the files in `game/`. Three circuits, four cars, and a field that brakes for the corners.

## Play

Node.js 22 or later:

```bash
node serve.ts --port 43123
```

Open http://127.0.0.1:43123

- **A / D** or the mouse steers. The mouse measures from the middle of the window.
- **W** or the left mouse button is the throttle.
- **S** or the right mouse button brakes.
- **Space** kicks the tail out.
- **Enter** starts a race. **R** restarts it. **Esc** pauses, then leaves for the track list.

Pick a track and a car, then Drive. Wait for the green lights. Braking before a hairpin keeps you on the asphalt; arriving flat throws the car onto the gravel. Three laps, six cars.

Kiln Spine is the switchback ridge. Glass Ribbon is the coastal S. Night Loom is the fast oval with a chicane.

## Hand-in

`main.ts` copies `game/` and `screenshots/` and writes `dossier.json`. Outside the grader:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>
