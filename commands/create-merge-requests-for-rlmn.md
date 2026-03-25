---
description: Create deployment MRs for RLMN release ticket
agent: manager
model: github-copilot/claude-sonnet-4.6
---

# RLMN Release Workflow

Workflow for processing RLMN release tickets — preparing deployment MRs for STAGE and PROD environments.

## Repositories

| Repository | GitLab path | Project ID | Branches |
|---|---|---|---|
| prod-deployment | `branka/release-management/prod-deployment` | 1238 | `PROD` (default) |
| non-prod-deployment | `branka/release-management/non-prod-deployment` | 1045 | `TEST` (default), `STAGE` |

## Branch naming conventions

- PROD MR: `feature/RLMN-XXXX-*`
- STAGE MR: `feat/RLMN-XXXX-*-stage-versions`

## Commit message convention

Format: `feat: RLMN-XXXX <description>`

## File structure

`services.yaml` contains all deployed services grouped by project:
```yaml
<project>:
  <service-name>:
    cluster: aws-app
    uhc: <version>
    version: <version>   # ← this is what we update
    owner: <team>
```

---

## Step 0: Setup — locate repository

For each repository needed (prod-deployment and/or non-prod-deployment), determine how to access it.

### 0.1: Check current working directory

```bash
git remote -v | grep -i gitlab
```

If output contains the expected repository remote → **LOCAL MODE**, use current directory.

### 0.2: If current directory doesn't match

Ask the user to choose:

1. **Enter path manually** → switch to that directory, verify remote, use **LOCAL MODE**
2. **Clone the repository** → clone to current directory, use **LOCAL MODE**
   ```bash
   git clone git@gitlab.pbk-lab.tech:branka/release-management/<repo>.git
   ```
3. **Work via glab API without local clone** → use **API MODE**

Remember the chosen mode and path for the rest of the session.

---

## Step 1: Read RLMN ticket

Load the RLMN ticket from Jira:
- Use `neuron_getJiraIssue` with `issueIdOrKey: "RLMN-XXXX"` and `responseContentFormat: "markdown"`
- Extract from the ticket:
  - **List of applications and target versions** (usually in a table in description)
  - **Link to existing prod-deployment MR** (if present)
  - **Release name** (e.g., "Release ED 26.2.II")

If Jira API is unavailable, ask the user to provide the version list manually.

---

## Step 2: Compare versions across environments

### 2.1: Load services.yaml from each environment

**LOCAL MODE:**
```bash
git show STAGE:services.yaml
git show TEST:services.yaml
git show PROD:services.yaml
```
(or from the prod MR source branch)

**API MODE:**
```bash
glab api "projects/<project-id>/repository/files/services.yaml/raw?ref=STAGE"
glab api "projects/<project-id>/repository/files/services.yaml/raw?ref=TEST"
```

### 2.2: Compare versions

For each application in the RLMN ticket:
1. Find its version in TEST, STAGE, and PROD (or prod MR branch)
2. Identify applications where TEST has a **newer version** than the planned release version

### 2.3: Get commit diff for newer versions

For applications with newer versions on TEST, compare the two tags in the application repository to see what changes would be missed:

```bash
glab api "projects/<url-encoded-app-path>/repository/compare?from=<release-version>&to=<test-version>"
```

This returns a list of commits between the two versions.

**If the API call fails** (tag not found, wrong version, project not found) → **report to the user** that the version is likely incorrect and continue with the next application.

### 2.4: Present findings

Present a summary table:

| Application | Release version | TEST version | Missed commits |
|---|---|---|---|
| app-name | 1.0.0 | 1.1.0 | commit1, commit2, ... |

---

> ⚠️ **Confirmation required:** Before making any changes, present the planned version changes to the user and ask:
> *"I'm about to update services.yaml in prod-deployment (PROD). Do you want to proceed? (yes/no)"*
> Wait for explicit confirmation before continuing.

## Step 3: Update versions in prod-deployment MR

### 3.1: Find existing MR

**LOCAL MODE:**
```bash
glab mr list --source-branch='feature/RLMN-XXXX-*' --target-branch='PROD' --output=json | cat
```

**API MODE:**
```bash
glab api "projects/1238/merge_requests?state=opened&target_branch=PROD&search=RLMN-XXXX" | cat
```

### 3.2: Update services.yaml

**LOCAL MODE:**
```bash
git checkout <mr-source-branch>
git pull
# edit services.yaml — update version fields
git add services.yaml
git commit -m "feat: RLMN-XXXX <description of version changes>"
git push
```

**API MODE:**

First, get the current file content and last commit ID:
```bash
glab api "projects/1238/repository/files/services.yaml?ref=<mr-source-branch>" | cat
```
Extract `last_commit_id` from response.

Then update the file:
```bash
glab api "projects/1238/repository/commits" --method POST \
  -f branch="<mr-source-branch>" \
  -f commit_message="feat: RLMN-XXXX <description>" \
  -f "actions[][action]=update" \
  -f "actions[][file_path]=services.yaml" \
  -f "actions[][content]=<full-updated-content>"
```

### 3.3: If no MR exists — create one

Use `tool-gitlabmr` skill to create a new MR.

- Source branch: `feature/RLMN-XXXX-release-<name>`
- Target branch: `PROD`
- Create branch from `PROD` first:

**LOCAL MODE:**
```bash
git checkout PROD && git pull
git checkout -b feature/RLMN-XXXX-release-<name>
```

**API MODE:**
```bash
glab api "projects/1238/repository/branches" --method POST \
  -f branch="feature/RLMN-XXXX-release-<name>" \
  -f ref="PROD"
```

Then update services.yaml (see 3.2) and create MR via `tool-gitlabmr` skill.

---

> ⚠️ **Confirmation required:** Before making any changes, present the planned version changes to the user and ask:
> *"I'm about to update services.yaml in non-prod-deployment (STAGE). Do you want to proceed? (yes/no)"*
> Wait for explicit confirmation before continuing.

## Step 4: Update versions on STAGE (non-prod-deployment)

### 4.1: Check if STAGE MR already exists

```bash
glab mr list --source-branch='feat/RLMN-XXXX' --target-branch='STAGE' --output=json | cat
```

### 4.2: If MR exists — add commit to existing branch

**LOCAL MODE:**
```bash
git checkout <existing-branch>
git pull
# edit services.yaml
git add services.yaml
git commit -m "feat: RLMN-XXXX <description>"
git push
```

**API MODE:**
Use the commit API as described in Step 3.2.

### 4.3: If MR doesn't exist — create new one

Create branch from STAGE:

**LOCAL MODE:**
```bash
git checkout STAGE && git pull
git checkout -b feat/RLMN-XXXX-<name>-stage-versions
# edit services.yaml
git add services.yaml
git commit -m "feat: RLMN-XXXX <description>"
git push -u origin feat/RLMN-XXXX-<name>-stage-versions
```

**API MODE:**
```bash
glab api "projects/1045/repository/branches" --method POST \
  -f branch="feat/RLMN-XXXX-<name>-stage-versions" \
  -f ref="STAGE"
```
Then commit via API (see Step 3.2 with project ID 1045).

Create MR using `tool-gitlabmr` skill:
- Target branch: `STAGE`
- Follow all `tool-gitlabmr` steps for title, description, reviewers, etc.

---

## Step 5: Output summary

After completing all operations, present a summary:

```
## Release RLMN-XXXX Summary

### MRs
| Environment | Repository | MR URL |
|---|---|---|
| PROD | prod-deployment | <url> |
| STAGE | non-prod-deployment | <url> |

### Version changes
| Application | PROD (current) | New version |
|---|---|---|
| ... | ... | ... |

### Warnings
- List any applications with newer versions on TEST that are NOT included in this release
- List any failed version comparisons (tag not found, etc.)
```
