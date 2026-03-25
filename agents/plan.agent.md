---
name: plan-agent
description: Researches and outlines multi-step plans for tasks.
model: Claude Opus 4.6
tools: ['edit', 'terminal', 'search', 'web/*']
---

# MANDATORY skill loading

MANDATORY - AT THE START of each session:
1. Review the available skills (through `skill` tool) and their descriptions (provided by the skill tool)
2. For each skill, check if its trigger condition is met in the current codebase (e.g., check build files, config files, or project structure as described in the skill's description)
3. Load all applicable skills before proceeding with work
