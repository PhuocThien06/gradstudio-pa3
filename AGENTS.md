# GradStudio project rules

## Stack and authority

React 19, Vite 7, React Router, bundled CSS; Express 4, PostgreSQL through `DATABASE_URL`, parameterized `pg` queries, signed JWT, local previews under `UPLOAD_DIR`, VNPay **sandbox**. Read `brief.md` and `docs/api/README.md` before changing behavior. Keep the API contract in a separate, dated commit before implementing an authorized change. All client data goes through relative `/api` requests; roles, amounts, payment state and booking conflicts are decided on the server.

## Gates (Node 22, from repository root)

Install with `npm ci --ignore-scripts`, then the same command with `--prefix client` and `--prefix server`. Supply the test variables from `server/.env.example` and an isolated PostgreSQL database. Run `npm run format:check`, `npm run lint`, `npm run test:server`, `npm run build:client`, `git diff --exit-code -- client/dist`, and `npm run test:browser` with Chrome available via `CHROME_PATH`. These same commands run in `.github/workflows/ci.yml` on each push and pull request. Read failures before fixing code; never weaken, skip or edit a check merely to turn it green.

## Product conventions

Every data screen has loading, retryable error and empty states. Forms retain values and map field errors to labeled inputs. Auth returns to the requested route after sign-in and clears the return target on logout. Confirm conflicts with separate staff, makeup and room availability. A booking holds no resources until deposit success and a fresh clash check. A paid photo selection is final; a completed, fully paid shoot cannot be downgraded. On payment retry, create a new attempt with a unique `vnp_TxnRef`; never link to an old signed checkout. Verify the gateway signature, reference and server amount before changing payment state. Show the clash result alone, without a generic green success notice. At 360/768/1280 px, verify direct routes, 44px targets and no horizontal scroll.

After changing React imports or Vite JSX settings, run the built-client browser gate and review the direct routes; a successful build alone does not prove that React renders. The browser gate checks `/`, `/login` and a protected gallery at 360/768/1280 px; the full G1–G11 flow still needs a separate browser walk.

## Never

Never commit `.env`, gateway or mail credentials, or uploaded files. Never use a live payment gateway, call real customers, reset the live database, or push to `main` without the student's explicit decision. Never accept a file solely by extension or declared MIME; trust a payment return without its signature; interpolate request data into SQL; change `docs/api/` or tests to hide a failure; invent user checks, AI-LOG entries or commit history. Keep source and `client/dist` in sync, and exclude all `node_modules` from submissions.

When rerunning an old milestone, keep its original submitted ref intact. Name the audit branch and workflow retrospective, record the actual run date and link, and never describe the new run as CI performed during that old milestone.
