# premium-web-motion

An agent skill for building websites that look and feel expensive. It follows the open Agent Skills format (`SKILL.md` plus folders), so one copy works in many coding agents.

## Install

Copy the whole `premium-web-motion` folder, not just `SKILL.md`. The folder must keep its name.

| Agent | In one project | For all projects | Call it by name |
|---|---|---|---|
| **Codex** | `.agents/skills/` | `~/.agents/skills/` | `$premium-web-motion` |
| **Cursor** | `.agents/skills/` or `.cursor/skills/` | `~/.agents/skills/` or `~/.cursor/skills/` | `/premium-web-motion` |
| **Antigravity** | `.agents/skills/` | `~/.gemini/config/skills/` | `/premium-web-motion` |
| **OpenCode** | `.agents/skills/` or `.opencode/skills/` | `~/.agents/skills/` or `~/.config/opencode/skills/` | "Use the premium-web-motion skill" |
| **Claude Code** | `.claude/skills/` | `~/.claude/skills/` | `/premium-web-motion` |

**Simplest for a project:** put it in `.agents/skills/premium-web-motion/`. Codex, Cursor, Antigravity and OpenCode all read that place. For Claude Code, add a copy in `.claude/skills/`.

macOS or Linux, from the project folder:
```bash
mkdir -p .agents/skills && cp -R /path/to/premium-web-motion .agents/skills/
```
Windows PowerShell:
```powershell
New-Item -ItemType Directory -Force .agents\skills; Copy-Item -Recurse C:\path\to\premium-web-motion .agents\skills\
```
**Codex, one extra step.** From version 0.176.0 its command line shows the model only the names of skills, not their descriptions, so it may not pick this one by itself. Either call it with `$premium-web-motion`, add the two lines under "Any other agent" to your `AGENTS.md`, or put this in `~/.codex/config.toml` and restart:
```toml
[features]
omit_skill_descriptions = false
```

If the skill does not appear, restart the agent. Folder locations change now and then; the agent's own documentation has the last word.

**Any other agent:** put the folder in the project and add this to the file it always reads (`AGENTS.md`, a rules file or the system prompt):
```
For any website, landing page, animation or redesign task, first read
.agents/skills/premium-web-motion/SKILL.md and follow it step by step.
```

## Use
Just ask: "Make me a website for my pottery studio", "Add animation to this site", "Give this site a new look but keep our logo and colours". The agent asks a few questions with suggested answers, then builds.

## Optional tools
| For | Install |
|---|---|
| Checking pages in a real browser | `pip install playwright`, then `playwright install chromium` |
| Full 3D rooms | `pip install bpy opencv-python-headless pillow`, or Blender itself |

Some agents run in a sandbox and will ask permission to install these or to open a browser. Without them the skill still works, but pages go unchecked and full 3D rooms are not possible.

A model that can view images gives clearly better results, because it can judge its own screenshots.
