# Party Time

Camera party games for up to 4 players, hosted by Buddy. First game: **Simon Says**.

- Runs entirely in the browser: on-device pose tracking (MediaPipe Pose Landmarker), no uploads, works offline after the first load (PWA).
- Landscape tablet, front camera, players stand side by side 3–4 m away.
- Buddy asks each player's name and level by voice (speech recognition needs internet; you can also tap to type or pick a level).
- **Test mode** (button at the top): single player plus a debug strip showing fps, tracking, move confidence and whether each move registered.

Structure: `js/core/` holds the shared camera, pose, players, voice, art and stage modules; `js/games/<game>/` holds one module per game.
