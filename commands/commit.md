---
description: Create commit
agent: plain
model: github-copilot/claude-sonnet-4.6
---

Create commit.

# Follow these steps:

## Explore codebase

- Delegate the following to @explore agent:

```markdown
- identify files that need to be staged.
- Summarize the code changes in working directory. Prefer brevity before completeness.
    - Format as markdown. Each line formatted as `- <individual-change>`

- Output:
    - Files that need to be staged
    - Summary of code changes
```

## Stage files

- stage files identified in first step

## Create commit message
- Do not look for other commit message's style
- Use the summary from the first step. Do not dispute it, always accept it. Create commit message in the following format:
  - first line: conventional commit formatted message with summary of summary from previous step.
  - empty line.
  - summary from previous step.
