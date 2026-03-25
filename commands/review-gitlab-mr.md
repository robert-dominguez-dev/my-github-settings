---
description: Review a Gitlab merge request and post issues as comments
agent: plain
---

For the GitLab MR URL `$1` do:
# 1. Parse URL & Fetch data
```bash
# Extract: gitlab.pbk-lab.tech/<project_path>/-/merge_requests/<MR_NUMBER>
glab mr view <MR_NUMBER> --repo <url_without_mr_number>
glab mr diff <MR_NUMBER> --repo <url_without_mr_number> 
```

# 2. Review
Do review on the diff using `/review` command

# 3. Post to MR
For the GitLab MR URL `$1` do:

## 1. Parse URL & Fetch data
```bash
# Extract: gitlab.pbk-lab.tech/<project_path>/-/merge_requests/<MR_NUMBER>

# Get project ID (numeric)
glab api projects/<url_encoded_path> | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])"

# Get SHAs for inline comments
glab api projects/<url_encoded_path>/merge_requests/<MR>/versions | python3 -c "
import sys,json; v=json.load(sys.stdin)[0]
print(f'base={v[\"base_commit_sha\"]}\nhead={v[\"head_commit_sha\"]}\nstart={v[\"start_commit_sha\"]}')"
```

## 2. Post inline comments
```python
import subprocess, json

def post_inline(project_id, mr_iid, body, file_path, new_line, base_sha, head_sha, start_sha):
    payload = json.dumps({
        "body": body,
        "position": {
            "position_type": "text",
            "base_sha": base_sha,
            "head_sha": head_sha,
            "start_sha": start_sha,
            "old_path": file_path,
            "new_path": file_path,
            "new_line": new_line
        }
    })
    subprocess.run(
        ["glab", "api", f"projects/{project_id}/merge_requests/{mr_iid}/discussions",
         "-X", "POST", "--input", "-", "-H", "Content-Type:application/json"],
        input=payload, text=True
    )

# Call post_inline() for each finding
```

## 3. Summary
Show: total comments and affected files.

## Style
- Comments in English (unless specified)
- `**CRITICAL:**` prefix for critical issues
- Concise, specific, with suggested fix
- Use backticks for code
