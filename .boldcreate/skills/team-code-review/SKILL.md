---
name: team-code-review
description: Review a branch against the team's checklist and report findings by severity.
---
Steps
1. Compare the branch with main and read every changed file.
2. Check each change against references/checklist.md.
3. Report each finding with file, line, problem and suggested fix,
   grouped as Blocker, Should fix, Nice to have.
4. End with a one-line verdict: ready to merge, or not ready to merge.

Done when
- Every changed file is reviewed.
- Every finding has a file, a line and a suggested fix.
- The verdict is the last line.
