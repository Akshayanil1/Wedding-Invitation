Music drop-in
=============

Drop your background track here as:

    bgm.mp3

Requirements:
- Royalty-free / properly licensed audio (no copyrighted songs).
- MP3, ideally 128-256 kbps.
- Keep the filename exactly "bgm.mp3" or update src.config.invite.ts -> music.src.

The site references this path from src/config/invite.ts (music.src).
If the file is missing, the player must degrade gracefully (no audio, no crash).
