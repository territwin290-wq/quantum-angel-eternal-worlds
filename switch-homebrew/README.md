# Eternal Worlds: Switch Homebrew Prototype

This is a separate native Nintendo Switch homebrew test target. It does **not** replace or modify the Babylon.js browser game in `3d-preview.html`.

## First milestone

The initial build is a small libnx application shell that verifies:
- the homebrew app starts,
- controller input is received,
- a simple Hearthmere exploration state updates,
- the app exits cleanly.

This is a foundation test, not yet the 3D game or a complete Switch port.

## Build

Use a devkitPro environment with devkitA64 and libnx installed:

```sh
cd switch-homebrew
make
```

The build produces `eternal-worlds-switch.nro`. An NRO is a homebrew executable, **not** an installable commercial Switch package (NSP/XCI).

## Hokkaido testing

Hokkaido must support launching homebrew NRO files for this build to run. Emulator support varies by version and device, so successful compilation does not guarantee it will launch or run well on a Pixel 10. No Nintendo firmware, keys, game dumps, or copyrighted system files are included.

## Next stages

1. Confirm homebrew launch and controller input.
2. Add a small 3D Hearthmere scene and camera.
3. Port player movement and collision.
4. Add NPC interaction and save data.
5. Profile performance on the target emulator/device.

The browser build remains the source of truth while this native test branch develops independently.
