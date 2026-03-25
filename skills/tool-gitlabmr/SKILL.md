---
name: tool-gitlabmr
description: |
  Detailed instructions for creating a merge request. 
  Always use this skill when:
    - you are requested to create a merge request
---

Create merge requests. As the last line output full http link to it.

The merge request is created in GitLab.
**MANDATORY** For operations against GitLab, use glab cli, which is locally available.
**MANDATORY** When executing glab cli commands, always reference the tool-glab skill
If there are uncommited changes in the working directory, halt execution and notify user to commit them first.

# Follow these steps:

**CRITICAL ENFORCEMENT RULES:**
1. If Step 0 determines interactive mode for title or description, you MUST prompt the user
2. You MUST NOT proceed with MR creation until user has approved interactive content
3. You MUST NOT infer or assume descriptions from task context
4. If you cannot quote exact MR title/description text from user prompt → interactive mode
5. Breaking these rules is a critical skill violation

## Step 0: Parse user requirements

Analyze the user's prompt to determine the mode for each component:

**For Title:**
- **Non-interactive IF**: User explicitly provides one of:
  - Exact title text (e.g., "use title: 'Fix login bug'")
  - Format with placeholders (e.g., "title should be 'chore: TICKET-123 <description>'")
  - Template with variables (e.g., "use format: 'feat: PROJECT-{id} {summary}'")
- **Interactive OTHERWISE**: Generate and prompt user for feedback
- **IMPORTANT**: General task descriptions do NOT count as providing a title

**For Description:**
- **Non-interactive IF**: User explicitly provides one of:
  - Exact description text (e.g., "description: 'This PR fixes...'")
  - Format with placeholders (e.g., "description should be 'Updates: {list}'")
  - Template with variables (e.g., "use format: '## Summary\n{details}'")
- **Interactive OTHERWISE**: Generate and prompt user for feedback
- **CRITICAL**: If user does NOT explicitly provide/specify description → MUST use interactive mode
- **IMPORTANT**: General task descriptions do NOT count as providing an MR description

**For Target Branch:**
- If user explicitly specifies target branch → use it
- Otherwise → use tool-glab skill guidance to determine (query default branch)

**For MR Options (evaluate each separately):**
- **Delete source branch**: If user mentions it → respect their choice; otherwise → enable by default
- **Squash commits**: If user mentions it → respect their choice; otherwise → enable by default

## Step 1: push all local commits to remote repository

Push all commits to remote before creating the merge request.

## Step 2: Find out if merge request is already open

Find if merge request already exists for the current branch and target branch combination.

Use the command from tool-glab skill:
```bash
glab mr list --source-branch='<source-branch-name>' --target-branch='<target-branch-name>' --output=json | cat
```

If an MR already exists:
- Review and edit the existing MR's title and description according to the requirements from Step 0
- Skip MR creation, proceed to reviewer/assignee assignment

## Step 3: Draft/Determine merge request title

**CHECK Step 0 decision**: Review your Step 0 analysis for title mode.

**IF** title mode is non-interactive (user explicitly provided title):
- Use the provided title or apply the provided format/template
- Skip user feedback loop
- Proceed to Step 3.5

**ELSE** (no title information from user):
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
For example PTS-1994 or CO3-123. 
If the branch doesn't contain task number, or has NO-JIRA, the ticket value is NO-JIRA

### Merge request description rules:
Summarize the change based on commits and their messages from the branch. Keep it simple and short.
```

- With the agent output, prompt user for feedback
- When prompting user for feedback, show them the generated title and description
- When the user provides feedback, repeat this step from the beginning
- When the user is satisfied with the content, continue with next step

## Step 3.5: Log parsing decisions (MANDATORY)

Before proceeding, explicitly state your Step 0 analysis in your response to the user:

**Title mode decision:**
- [ ] Non-interactive: User provided: "<exact quote from user prompt>"
- [ ] Interactive: No title information found in user prompt (user approved: "<approved title>")

**Description mode decision:**
- [ ] Non-interactive: User provided: "<exact quote from user prompt>"
- [ ] Interactive: No description information found in user prompt (status: "<pending/approved>")

**STOP**: If you cannot quote exact text from the user prompt for non-interactive mode, you MUST use interactive mode.

## Step 4: Draft/Determine merge request description

**CHECK Step 0 decision**: Review your logged decision from Step 3.5 for description mode.

**IF** description mode is non-interactive (user explicitly provided description):
- Use the exact description text or apply the provided format/template
- Skip user feedback loop
- Proceed to Step 5

**ELSE** description mode is interactive (no description provided by user):
  
  **CASE A**: If Step 3 was interactive (used @explore agent):
  - The description was already generated alongside the title
  - That description was already approved by user in Step 3
  - Use that approved description and proceed to Step 5
  
  **CASE B**: If Step 3 was non-interactive (title was provided, but description was not):
  - **MANDATORY**: Delegate to @explore agent to generate description:
    ```markdown
    Generate a merge request description for the changes in this branch.
    
    ### Merge request description rules:
    Summarize the change based on commits and their messages from the branch. Keep it simple and short.
    ```
  - **MANDATORY**: Present generated description to user
  - **MANDATORY**: Ask user: "Please review this MR description. Reply with feedback for changes, or 'approve' to proceed."
  - **MANDATORY**: Wait for user response
  - **MANDATORY**: If user provides feedback, regenerate and repeat
  - **MANDATORY**: Only proceed when user explicitly approves
  - Update Step 3.5 decision log to mark description as approved

## Step 5: Determine target branch

**IF** user explicitly specified target branch in their prompt:
- Use the specified target branch

**ELSE**:
- Use tool-glab skill guidance to determine the target branch
- Query the default branch using: `glab repo view --output=json | cat`
- Extract the default branch from the response

## Step 6: Determine MR options

Evaluate each option separately based on Step 0 analysis:

**Delete source branch:**
- If user mentioned preference → use their choice
- Otherwise → enable with `--remove-source-branch`

**Squash commits:**
- If user mentioned preference → use their choice
- Otherwise → enable with `--squash-before-merge`

## Step 6.5: Pre-creation validation (MANDATORY)

Before creating the MR, verify and explicitly confirm in your response:

- [ ] Title is finalized (either user-provided or user-approved)
- [ ] Description is finalized (either user-provided or user-approved)
- [ ] If interactive mode was used, user explicitly approved the content
- [ ] Target branch is determined

**STOP**: If any checkbox is unchecked, you have skipped a required step. Go back and complete it.

## Step 7: create or update merge request

Using the title, description, target branch, and options determined in previous steps:

**IF** MR already exists (from Step 2):
- Update the existing MR:
```bash
glab mr update <mr-id> --title "..." --description "..."
```

**ELSE**:
- Create new MR:
```bash
glab mr create --title "..." --description "..." --target-branch <target> [--remove-source-branch] [--squash-before-merge] --yes
```

Capture the MR number/ID from the output for use in subsequent steps.

## Step 8: assign reviewers (ALWAYS EXECUTE)

This step ALWAYS executes regardless of interactive/non-interactive mode.

1. Get the current project's full path (use it for API calls)

2. Query approval rules:
```bash
glab api projects/:fullpath/approval_rules --output=json | cat
```

3. Parse the response to extract ALL eligible approvers from all approval rules

4. **IF** approval rules are found with eligible approvers:
   - Assign ALL eligible approvers as reviewers:
   ```bash
   glab mr update <branch-or-mr-id> --reviewer <user1> --reviewer <user2> --reviewer <user3> ...
   ```

5. **IF** no approval rules found OR API call fails OR no eligible approvers:
   - Halt execution
   - Notify user: "No approval rules found or unable to retrieve them. Please manually specify reviewers."
   - Ask user to provide reviewer usernames
   - Once provided, assign them:
   ```bash
   glab mr update <branch-or-mr-id> --reviewer <user1> --reviewer <user2> ...
   ```

## Step 9: Add assignee (ALWAYS EXECUTE)

This step ALWAYS executes regardless of interactive/non-interactive mode.

1. Get the currently logged-in user. Use tool-glab skill guidance:
```bash
glab auth status 2>&1 | cat
```

2. Parse the username from the output (look for "Logged in to ... as <username>")

3. Set the assignee to the logged-in user:
```bash
glab mr update <branch-or-mr-id> --assignee <username>
```

## Step 10: Output MR URL

As the last line of output, print the full HTTP link to the merge request.

If you created a new MR, the URL is in the `glab mr create` output.
If you updated an existing MR, construct the URL or retrieve it using:
```bash
glab mr view <mr-id> --output=json | cat
```

Extract and output the `web_url` field.
