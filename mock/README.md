# Mock implementation notes

Only Node built-ins. Starts from data/seed.json, changes live in memory, resets on restart. PORT=3001, MOCK_MODE=normal|slow|error|empty. Tokens derived from seeded user IDs survive restarts. Request log is method/path/status only, no credentials.

## Changes

- 2026-12-02: Listen on Node's default interfaces so a container port mapping and both localhost address families can reach the mock; request/response behavior stays unchanged.
- 2026-12-02: Ensure error mode takes precedence over body parsing on every non-login request, including malformed bodies; the already specified sign-in exception stays in force.
- 2026-12-02: Initial stateful implementation after API contract commit 2477c30.
- 2026-12-02: Formatting-only change in 79ebfa6; no behavior change.
- 2026-12-02: GET resources returns hours from current settings, following contract 935a0f6; implementation 9870a4b. No business rule changed.
- 2026-12-02: Negative testing found JSON null reached login field access and produced 500. Enforce an object body during parsing, returning shared 400 validation error as documented first in docs/api/README.md.
