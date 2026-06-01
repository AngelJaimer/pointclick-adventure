# Point-and-Click Adventure — a Claude Code skill

Make a complete, **playable** point-and-click adventure game — classic 90s
LucasArts / *Monkey Island 2* style — just by telling [Claude Code](https://claude.com/claude-code)
a story.

The result is a TypeScript + HTML5 Canvas web game with hand-drawn pixel art,
synthesized music, a 9-verb SCUMM interface, save games, mobile + PWA support,
and one-command deploy to a public link (GitHub Pages). Everything is original,
code-drawn — no copyrighted assets.

---

## Requirements

- **Claude Code** — https://claude.com/claude-code
- **Node.js 18+** (includes `npm`) — https://nodejs.org
- **macOS or Linux.** On Windows, run it inside **WSL** (Ubuntu).

## Install

### Option A — clone (recommended; lets you pull updates)

Clone straight into your Claude Code skills folder:

```bash
git clone https://github.com/AngelJaimer/pointclick-adventure.git ~/.claude/skills/pointclick-adventure
```

To update later when there are improvements:

```bash
cd ~/.claude/skills/pointclick-adventure && git pull
```

### Option B — download ZIP

Click the green **Code ▸ Download ZIP** above, unzip it, and move the
`pointclick-adventure` folder into `~/.claude/skills/` so you end up with
`~/.claude/skills/pointclick-adventure/SKILL.md`.

Then **start Claude Code** (or open a new session) in any folder. Claude Code
discovers skills in `~/.claude/skills/` automatically.

## Make a game

Just ask Claude Code, in plain language. For example:

> Make a point-and-click adventure about a detective cat in 1920s Paris who has
> to recover a stolen croissant recipe.

(or type `/pointclick-adventure`). Claude designs the puzzle, builds the game
from the bundled engine, plays through it to confirm it's winnable, shows you
screenshots, and hands you the commands to publish it.

The **first** build runs `npm install` in your new game folder — a one-time wait
of a minute or two. After that, edits are instant.

## What's inside

| Path | What it is |
|------|------------|
| `SKILL.md` | The skill itself — how Claude builds the game. |
| `references/` | Deep-dives Claude reads on demand: the data model, the art/font recipes, and audio/screens/deploy. |
| `kit/` | The game engine + a tiny finished example (a plaza + an inn). Claude copies it into a fresh folder for **each** game you make. |

## Tips

- The best input is a **story with a goal and an obstacle** — a thing the hero
  wants, and something in the way. Claude turns that into the puzzle.
- Keep the first version small (2–4 rooms). You can always ask Claude to add
  rooms, characters, or whole new episodes later.
- You can't click the game through Claude's preview (it's one `<canvas>`), but
  Claude tests it for you via a built-in debug hook — so "is it winnable?" is
  something it verifies itself.

Everything generated is original code-drawn art and music. A SCUMM-style
*homage* is fine; the engine keeps an "unofficial fan project" disclaimer in the
About box whenever a game references an existing IP.

Have fun, and send your friends the GitHub Pages link when you ship one. 🏴‍☠️
