---
name: convention-commits
description: |
  Commit message conventions (Conventional Commits).
  Use when:
    - user is creating a commit or writing a commit message
    - user mentions "commit"
    - you are about to run `git commit`
---

# Conventional Commit Messages

Based on [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) with an extension for JIRA ticket reference.

Source: [Confluence COD — Commit messages](https://projektpb.atlassian.net/wiki/spaces/COD/pages/3020783657/Commit+messages)

## Format

```
<type>[!]: <TICKET-123> <description>
```

- First word after `:` is the JIRA ticket ID
- Optional `!` between type and `:` marks a BC break (backward compatibility breaking change)

## Commit types

| Type | Description | Version impact |
|------|-------------|----------------|
| `feat` | adds new functionality | +0.1.0 (minor) |
| `fix` | fixes existing functionality | +0.0.1 (patch) |
| `chore` | maintenance work, dependency updates | +0.0.1 (patch) |
| `<type>!` | BC break (any type with `!`) | +1.0.0 (major) |

## Semver and combining

When multiple commits accumulate since the last tag, the highest change wins:
- 1 fix + 2 feat = minor bump (+0.1.0)
- 3 fix = patch bump (+0.0.1)
- 1 feat! + anything = major bump (+1.0.0)

## Squash rule

> Each feature is squashed into a single commit before merge. Exception: multiple commits are OK if they represent logically separate steps (e.g. first refactor, then new behavior).

## Examples

```
fix: BRAN-666 platby už neodchází samovolně
```
→ patch bump (+0.0.1), references BRAN-666

```
feat: BRAN-123 moje pěkná nová funkcionalita
```
→ minor bump (+0.1.0), references BRAN-123

```
fix!: BRAN-666 breaking fix
```
→ major bump (+1.0.0), BC break

