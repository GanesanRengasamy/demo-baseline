# Team code review checklist

Every pull request into `main` is checked against this list.

## Blocker

- New or changed logic has tests.
- Empty, loading and error states are handled (for example, an action with nothing selected).
- No secrets, tokens or personal data in code or logs.
- The build and existing tests pass.

## Should fix

- No debug output left in (`console.log`, `debugger`).
- No unused imports, variables or commented-out code.
- User-facing text is in sentence case.

## Nice to have

- Names say what things are (no `data`, `tmp`, `x` or `arr2`).
- Small functions with one job; split long components.
- Comments explain why, not what.
