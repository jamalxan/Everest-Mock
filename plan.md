# EVEREST MOCK — Development Plan (Frontend Prototype)

## 1) Objectives
- Deliver a **premium, 3D-animated, trilingual (UZ/RU/EN)** IELTS mock platform **frontend prototype** rebranded as **EVEREST** (alpine/summit theme — “Climb to your peak”).
- Provide a **fully navigable UX** across **7 core pages + Admin (8 screens total)** with **demo data** and **UI-only flows** for auth (**phone/email + password + OTP UI step**), offline registration, test-taking, results, and admin question management.
- Ensure **responsive** (1440/768/375), **accessible**, **60fps animations**, and **reduced-motion support**.
- Enforce **pricing correctness**: offline vs online pricing **never mixed**; **online cheaper**; **no paper mock** (only Computer-based CD and Multi-Level CEFR).

**Current status:** Objective achieved for the design-only scope. The full frontend prototype is implemented and verified.

---

## 2) Implementation Steps

### Phase 1 — Core Flow POC (no external integrations)
**Core to prove:** end-to-end student journey with demo data: Landing → Online/Offline choice → (UI auth) → Dashboard → Start Mock → Test Interface → Result.

User stories (Phase 1)
1. As a user, I can switch **UZ/RU/EN** and see the UI update instantly.
2. As a user, I can navigate from **Landing** to **Online Mock** and see cheaper pricing.
3. As a user, I can start a **demo mock** and answer questions with a timer running.
4. As a user, I can submit the mock and see a **result page** with animated band score count-up.
5. As a user, I can return to Dashboard and see my latest attempt in “Recent results” (demo/local state).

Steps
- Create React app skeleton (React + CRACO), Tailwind, shadcn/ui, framer-motion, react-router.
- Add brand tokens: colors, fonts (Archivo Black + Inter), radii/shadows.
- Implement i18n context with dictionaries (UZ/RU/EN) + language toggle in navbar.
- Build minimal routes + layout: Navbar (blur on scroll), Footer, MountainScene background component.
- Implement demo mock engine in frontend state:
  - Demo test data model (sections, questions)
  - Answer state, navigation dots, timer
  - Submit → navigate to results (demo bands)
  - Writing/Speaking show “AI feedback (demo)” placeholders.
- POC validation: run through full journey and confirm no dead ends.

Exit criteria
- All routes work; test interface is usable; result renders; language toggle works; reduced-motion doesn’t break layout.

**Status:** ✅ Completed.

---

### Phase 2 — V1 App Development (full prototype UI)
User stories (Phase 2)
1. As a user, I see a **3D parallax Everest hero** with badges and clear CTAs.
2. As a user, I can register for **Offline Mock** using a 4-step wizard and see a **live sticky order summary**.
3. As a user, I can compare **Offline vs Online** offerings without mixed pricing.
4. As a user, I can login/register with **phone/email + password** and complete an **OTP UI step**.
5. As a user, I can open Dashboard and quickly start a new mock or view recent results.

Steps
- Build remaining pages to spec (with demo data):
  - **Landing**: 3D alpine hero + summit progress card; mock-type cards; 4-band strip; why-everest; testimonials; CTA band; footer.
  - **Offline Registration**: 4-step wizard; locations/date/shifts; formats (CD / Multi-Level CEFR); OFFLINE pricing only (80k–500k).
  - **Online Mock**: separate page; ONLINE cheaper pricing only (0–99k); advantages; CTA.
  - **Login/Register**: split screen; OTP 6-digit UI; Telegram button (UI only).
  - **Dashboard**: stats, available mocks, recent results.
  - **Test Interface**: Listening (audio UI mock), Reading split passage+questions, Writing textarea+wordcount, Speaking record UI mock; live timer; submit dialog.
  - **Result/Feedback**: overall band count-up; section meters; strengths/improvements cards.
  - **Admin**: add/manage questions by section; localStorage persistence (design-level).
- Implement motion system:
  - MountainScene layered parallax (≥3 layers), stars, aurora/mesh overlays.
  - Scroll reveal/stagger on sections, hover lift on cards, progress fill animations.
  - Reduced-motion fallback.
- Tighten UI polish:
  - Consistent typography/spacing/button variants.
  - Empty states for admin lists and dashboard.
- Run an end-to-end testing pass (navigation, responsiveness, i18n, wizard, test submit).

Exit criteria
- All 8 pages complete, consistent branding, responsive, no major UI regressions; flows feel “real” despite demo data.

**Status:** ✅ Completed.

Implementation highlights delivered
- Trilingual i18n across all pages (UZ/RU/EN toggle).
- MountainScene: parallax layers + stars + aurora + noise; floating cards + scroll reveal.
- Offline wizard: sticky live order summary; correct offline pricing (80k–500k).
- Online page: separate cheaper pricing (0–99k) and advantages.
- Auth: phone/email + password + OTP UI stage (demo), Telegram button (UI).
- Test interface: 4 sections (L/R/W/S), timer, nav dots, submit confirm.
- Results: overall band count-up + section meters + feedback cards.
- Admin: add/delete questions with localStorage persistence.

Quality / verification
- Lint: ✅ passed.
- E2E testing (testing_agent_v3): ✅ 98% pass, 0 functional bugs.
  - Only LOW note: occasional click interception by external “Made with Emergent” overlay (not app logic).

---

### Phase 3 — Hardening + UX Improvements (still frontend-only)
User stories (Phase 3)
1. As a user, I can pause/resume a mock (UI-only) without losing answers.
2. As a user, I can review unanswered questions quickly before submitting.
3. As a user, I can see clear validation messages on registration/login forms.
4. As a user, I can manage demo questions in Admin and immediately use them in a new mock.
5. As a user with motion sensitivity, I can enable reduced-motion and still use the app comfortably.

Steps
- Add broader localStorage-based persistence for:
  - In-progress mock answers + current section/question
  - Recent results history (demo)
  - Offline registration draft (optional)
- Improve test UX:
  - Unanswered filter + jump list
  - Per-section completion indicator
  - Review screen before final submit
- Improve form UX:
  - Stronger validation and inline hints for phone/email formats
  - OTP resend UX polish
- Accessibility pass:
  - Focus ring consistency, tab order review, contrast checks
  - Reduced-motion toggles beyond prefers-reduced-motion (optional)
- Re-run E2E tests after improvements.

Exit criteria
- Prototype feels more “product-ready”: stable, fast, consistent; demo data flows across admin→test→results with fewer resets.

**Status:** ⏳ Planned (optional, if you want more polish before approval).

---

### Phase 4 (Post-Approval, not in current build) — Real Backend/Auth/AI
User stories (Phase 4)
1. As a user, I can sign up with **phone/email**, receive a **real OTP**, and login securely.
2. As a user, my registrations, attempts, and results persist across devices.
3. As an admin, I can manage full question banks with versioning and real content workflows.
4. As a user, I receive **AI-based Writing/Speaking scoring** and actionable feedback (model TBD).
5. As an operator, I can monitor usage and errors.

Steps (placeholder)
- Decide final architecture and hosting.
  - Suggested: **FastAPI + MongoDB** (or Postgres) + Redis (OTP/rate-limits), object storage for audio.
- Implement real authentication:
  - Phone/email + password
  - OTP via SMS provider (provider TBD) with rate limiting and anti-abuse
  - Session/JWT strategy
- Data persistence:
  - Users, attempts, answers, results, offline bookings
  - Admin question bank CRUD + import/export
- AI grading integration:
  - Choose LLM/vendor later (GPT/Claude/Gemini)
  - Build scoring prompts, rubric alignment, cost control, caching
  - Provide explanation + examples in feedback
- Observability + QA:
  - Error logging, analytics events, admin audit logs
  - Regression tests and load/performance checks

---

## 3) Next Actions
- Decide whether to execute **Phase 3** polish now (still frontend-only) or proceed straight to approval.
- For Phase 4 readiness (when approved):
  - Confirm OTP method/provider (SMS), and whether Telegram login becomes real.
  - Confirm AI grading vendor/model and budget constraints.
  - Confirm admin question structure requirements (types, audio uploads, task templates).

---

## 4) Success Criteria
- **Design fidelity**: matches provided EVEREST palette/typography; alpine 3D theme on every page.
- **Navigation**: all pages reachable; no broken routes; clear CTAs.
- **Trilingual**: UZ/RU/EN toggle works across all screens.
- **Core flow works**: demo test can be completed and produces a results view.
- **Responsiveness & accessibility**: good UX on 1440/768/375; keyboard usable; reduced-motion supported.
- **Pricing correctness**: offline and online pricing never mixed; online cheaper; paper mock absent.
- **Quality gate**: E2E tests pass with no functional bugs (achieved in current build).