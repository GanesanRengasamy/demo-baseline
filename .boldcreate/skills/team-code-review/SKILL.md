---
name: team-code-review
description: Review the changes on a branch against the team code review checklist. Report findings by severity with file and line, and end with a verdict.
---

# Team code review

Use this skill when you are asked to review the changes on a branch.

1. Compare the branch with `main` and read every changed file.
2. Check each change against the team checklist in [references/checklist.md](references/checklist.md).
3. Report findings grouped by severity: **Blocker**, **Should fix**, **Nice to have**.
4. For each finding, give the file, the line, the problem and a suggested fix.
5. End with a one-line verdict: ready to merge, or not ready to merge.

Never approve or merge a pull request. A person approves.
