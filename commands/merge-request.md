---
description: Create merge request
agent: plain
model: github-copilot/claude-sonnet-4.6
---

Create merge requests. As the last line output full http link to it.

The merge request is created in GitLab.
For operations against GitLab, use glab cli, which is locally available.
If there are uncommited changes in the working directory, halt execution and notify user to commit them first.

# Follow these steps:

## push all local commits to remote repository

## Find out if merge request is already open

- Find if merge request already exists. If it does, review and edit the title and description so it is according to the following step. 

## Draft merge request title and message

- Delegate the following to @explore agent:

```markdown
Summarize the change. Keep it simple and short.

- Feedback from last iteration:
    - <original output>
    - <user's feedback>

- Output:
    - Merge request title
    - Merge request description

### Merge request title rules:

We use conventional commits format with the following keywords allowed:
- feat
- fix
- chore

The merge request title has format:
<type>: <TICKET-123> <description>

The ticket can be derived from branch name. It is usually 3-4 character letter/number combination uppercase code, followed by dash and 3-5 character numeric code.
For example PTS-1994 or CO3-123

### Merge request description rules:
Summarize the change based on commits and their messages from the branch. Keep it simple and short.
```
With the agent output:
prompt user for feedback
When prompting user for feedback, give him the original title and description with the new title and description.

When the user provides feedback, repeat this step from the beginning, step by step.
When the user is satisfied with the content, continue with next step

## create or update merge request

Find out which branch is default and create merge request against it.
Use merge request title and description from previous step
The merge request must have options enabled:
- Delete source branch
- Squash commits

## assign reviewers

Assign all required reviewers that need to approve the merge request as merge request reviewers.

## Add assignee

Set assignee as your active logged in user.
