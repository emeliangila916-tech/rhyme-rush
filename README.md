# rhyme-rush

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/emeliangila916-tech/rhyme-rush/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/emeliangila916-tech/rhyme-rush/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Rhyme Rush is a fast rhyme-chain word game: rhyme with the word on screen, grow your chain, beat the clock — and mind the Letter Lock. 224 words across 18 rhyme families, all offline, no install.

## How to play

- We show you a word — say **LIGHT**. Type any word that rhymes with it: NIGHT, BRIGHT, KITE…
- Every rhyme extends your **chain** and scores points (longer chain, bigger points). A correct rhyme also adds **3 seconds** to the clock.
- A wrong rhyme costs a **strike** and 5 seconds. **Three strikes** — or an empty clock — ends the round.
- Use every word of a rhyme family for a **+50 bonus**, and a fresh family begins.
- 🔒 **The twist — Letter Lock:** every 5th link, the next rhyme must also start with a shown letter. Break the lock for a **+30 bonus**.
- **Controls:** type your rhyme, press **Enter** (or the Rhyme! button). Click **Hint** for a word (−10 points). Your best score is kept on your device.

## Run it

```sh
python3 -m http.server 8000 --directory game
```

Then open http://localhost:8000 in a browser. No build step, no network requests — every file the game loads lives under `game/`.

## Files

- `game/index.html` — the page: start screen, play screen, game-over screen
- `game/styles.css` — the look
- `game/src/words.js` — the word bank (18 rhyme families, 224 words)
- `game/src/rules.js` — what counts as a rhyme, scoring, the Letter Lock
- `game/src/game.js` — the round: timer, strikes, chain, families
- `game/src/render.js` — draws the state into the page
- `game/src/sound.js` — tiny WebAudio blips, no audio files
- `game/src/shots.js` — the `?shot=start|play|lock|end` screenshot scenes
- `game/src/main.js` — wiring: buttons, keyboard, clock, best score
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — screenshots of the game, taken from the real app in a browser

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
