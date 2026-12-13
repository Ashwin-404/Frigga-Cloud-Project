# AI-Assisted Development Log

> Fill this in honestly with what **you** do. Each entry needs: the prompt you gave the AI tool (Code0 / Claude), what it produced, and an **independent verification you ran yourself**. Delete any entry you did not actually do. The "Suggested verification" lines are what to run, not results; write your own observed result.

## Tools used
- Code0 (VS Code extension): <describe what you used it for>
- Claude (chat): initial architecture and code generation

## Entry 1 – Eligibility logic
- **Prompt:** "Write a function that checks a student's CGPA and department against a drive's minimum CGPA and allowed departments, returning reasons."
- **AI output:** `server/src/utils/eligibility.js`
- **Suggested verification:** Run `cd server && npx jest tests/eligibility.test.js`. Then deliberately change `<` to `<=` in the util and confirm a test fails (mutation check), then revert. Then in the UI, set your CGPA just below/above a drive's cutoff.
- **My result:** <fill in>

## Entry 2 – Duplicate application prevention
- **Prompt:** "Prevent a student applying to the same drive twice."
- **AI output:** unique index in `Application.js` + 409 check in `applicationController.js`
- **Suggested verification:** Apply twice with curl (second returns 409). In MongoDB Compass open `applications` → Indexes and confirm the unique `student_1_drive_1` index.
- **My result:** <fill in>

## Entry 3 – Role-based authorization
- **Prompt:** "Add JWT middleware and role-based authorization for admin-only routes."
- **AI output:** `middleware/auth.js`, route wiring
- **Suggested verification:** Use a student token on `POST /api/drives` and `PATCH /api/applications/:id/status`; expect 403. With no token expect 401.
- **My result:** <fill in>

## Entry 4 – Test generation
- **Prompt:** "Generate Jest + Supertest integration tests for auth, drives, and applications."
- **AI output:** `server/tests/api.test.js`
- **Suggested verification:** Run `npm test`. Break something on purpose (e.g. remove `authorize('admin')` from the create-drive route) and confirm the matching test fails. Note that tests were not executed by the AI in its sandbox (no MongoDB binary download), so your run is the first real one.
- **My result:** <fill in>

## Entry 5 – A bug you hit and fixed
- **Prompt:** <paste the error and your prompt>
- **Before / After:** <describe>
- **Verification:** <how you confirmed the fix>
