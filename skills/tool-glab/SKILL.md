---
name: tool-glab
description: Always use when interacting with glab cli.
---

# glab cli manual

## What I do

- Provide examples of gitlab cli commands

## When to use me

Use this ALWAYS when you are interacting with glab cli.

## Always do FIRST

### Verify GitLab Remote
Run this before any glab command. If no match, STOP—this skill doesn't apply.

`git remote -v | grep -i gitlab`

## All command rules

**Mandatory** If a glab command fails, re-read this skill before trying alternatives. ALWAYS warn the user about the failure and your intended workaround.
**Mandatory** Only valid gitlab hostname is `https://gitlab.pbk-lab.tech`. Never login or work towards another gitlab repository

### Verify gitlab login
Run this once. If not authenticated, prompt user to run `glab auth login`

`glab auth status`

**Mandatory** The response should always contain only valid gitlab hostname. No other gitlab instances should be present. stop execution if you see other hostnames and warn the user about this and ask for remediation.

## Examples

### Access file structure of a repository

`glab api projects/:id/repository/tree`
You can alternatively specify more params:
`glab api projects/:id/repository/tree?path=src&recursive=true&ref=2.2.3&per_page=100`

For the `id` you can use url encoded path to the project

### View content of a file

`glab api projects/:id/repository/files/:file_path/raw?ref=main`

The `file_path` must be url encoded

### Find active open merge request for current branch

- you can find information about merge request id this way, which is needed for some commands.
- you must provide --target-branch parameter
- you must extract the iid parameter from the output json

`glab mr list --source-branch='<source-branch-name>' --target-branch='<target-branch-name>' --output=json | cat`

### Find information about concrete merge request

- you can find information about
  - title
  - description
  - assignee
  - reviewers
  - approval rules
  - changes
  - web url or merge request

`glab mr view '<merge-request-id>' --output=json | cat`

### Find repository main branch

`glab repo view --output=json | cat`

### Create merge request
`glab mr create --title "chore: PTS-1194 add test branch for experimentation in README.md" --description "Add test branch documentation for experimentation purposes in README.md" --target-branch dev --remove-source-branch --squash-before-merge --yes`

### Find out current logged in user

`glab auth status 2>&1 | cat`

### Set merge request assignee

`glab mr update <branch> --assignee <username>`

### Find out merge request approval rules

`glab api projects/:fullpath/approval_rules | grep -A 10 '"eligible_approvers"' || echo "No approval rules found or API call failed"`

### Assign reviewers

`glab mr update <branch> --reviewer <username> --reviewer <other-username>`

> **⚠️ Warning:** `--reviewer` replaces the entire reviewer list. It does NOT add to existing reviewers. Always specify ALL desired reviewers in a single command. For example, to add a second reviewer to an MR that already has one, you must include both:
>
> `glab mr update <branch> --reviewer <existing-username> --reviewer <new-username>`

### Read MR discussion comments

Returns all discussions (threads) on a merge request, including diff notes and their authors. Filter out system notes (where `"system": true`) to get only human comments.

`glab api projects/:id/merge_requests/:iid/discussions | cat`

### Resolve MR discussion

Marks a resolvable discussion thread as resolved. The `:discussion_id` is the `id` field from the discussions list.

`glab api --method PUT projects/:id/merge_requests/:iid/discussions/:discussion_id --field resolved=true | cat`
