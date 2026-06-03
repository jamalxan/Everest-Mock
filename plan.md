# EVEREST MOCK — Development Plan (Frontend Prototype)

## 1) Objectives
- Deliver a **premium, 3D-animated, trilingual (UZ/RU/EN)** IELTS mock platform **frontend prototype** rebranded as **EVEREST** (alpine/summit theme).
- Implement **fully navigable UX** across 7 core pages + Admin, with **demo data** and **UI-only flows** for auth (phone/email + password + OTP), registration, test-taking, and results.
- Ensure **responsive** (1440/768/375), **accessible**, **60fps animations**, and **reduced-motion support**.
- Keep **offline vs online prices separated** (online cheaper), **NO paper mock**.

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
- Create React app skeleton (React + Vite), Tailwind, shadcn/ui, framer-motion, react-router.
- Add brand tokens: colors, fonts (Archivo Black + Inter), radii/shadows.
- Implement i18n context with dictionaries (UZ/RU/EN) + language toggle in navbar.
- Build minimal routes + layout: Navbar (blur on scroll), Footer, MountainScene background component.
- Implement **demo mock engine** in frontend state:
  - Demo test data model (sections, questions, correct answers for L/R)
  - Answer state, navigation dots, timer
  - Submit → compute Listening/Reading raw score → band mapping (simple demo mapping)
  - Writing/Speaking show “AI feedback (demo)” placeholders.
- POC validation: manually run through the full journey and confirm no dead ends.

Exit criteria
- All routes work; test interface is usable; result renders; language toggle works; reduced-motion doesn’t break layout.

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
  - **Landing**: hero, mock-type cards, 4-band strip, why-everest, testimonials, CTA band, footer.
  - **Offline Registration**: 4-step wizard; locations/date/shifts; formats (CD / Multi-Level CEFR); OFFLINE pricing only.
  - **Online Mock**: separate page; ONLINE cheaper pricing; benefits; CTA.
  - **Login/Register**: split screen; OTP 6-digit UI; Telegram button (UI only).
  - **Dashboard**: stats, available mocks, recent results.
  - **Test Interface**: Listening (audio UI), Reading split pane, Writing textarea+wordcount, Speaking record UI (no real recording).
  - **Result/Feedback**: overall band count-up, section meters, strengths/improvements cards.
  - **Admin**: add/manage questions UI by section; save to localStorage (design-level persistence).
- Implement motion system:
  - MountainScene layered parallax (>=3 layers), stars, aurora/mesh gradient.
  - Scroll reveal/stagger on sections, hover lift on cards, progress fill animations.
  - Reduced-motion fallback.
- Tighten UI polish:
  - Consistent typography, spacing, button variants, form validation states.
  - Error/empty states for admin lists and dashboard.
- Conclude Phase 2 with one end-to-end testing pass (navigation, responsiveness, i18n, wizard, test submit).

Exit criteria
- All 8 pages complete, consistent branding, responsive, no major UI regressions; flows feel “real” despite demo data.

---

### Phase 3 — Hardening + UX Improvements (still frontend-only)
User stories (Phase 3)
1. As a user, I can pause/resume a mock (UI-only) without losing answers.
2. As a user, I can review unanswered questions quickly before submitting.
3. As a user, I can see clear validation messages on registration/login forms.
4. As a user, I can manage demo questions in Admin and immediately use them in a new mock.
5. As a user with motion sensitivity, I can enable reduced-motion and still use the app comfortably.

Steps
- Add localStorage-based persistence for:
  - Language choice, last in-progress mock state, recent results, admin-added questions.
- Improve test UX:
  - Unanswered filter, confirm submit modal, per-section completion indicator.
- Add structured demo feedback templates for Writing/Speaking (to later swap with real AI).
- Accessibility pass: focus states, keyboard navigation, contrast checks.
- Conclude Phase 3 with another end-to-end testing pass.

Exit criteria
- Prototype feels stable, fast, and consistent; demo data flows across admin→test→results.

---

### Phase 4 (Post-Approval, not in current build) — Real Backend/Auth/AI
User stories (Phase 4)
1. As a user, I can sign up with phone/email, receive a real OTP, and login securely.
2. As a user, my registrations, attempts, and results persist across devices.
3. As an admin, I can manage full question banks with versioning.
4. As a user, I receive AI-based Writing/Speaking scoring and actionable feedback.
5. As an operator, I can monitor usage and errors.

Steps (placeholder)
- Decide stack (DB + API) and AI model; run AI scoring POC; then integrate incrementally.

---

## 3) Next Actions
- Confirm: offline locations list is final + any additional branches?
- Confirm: exact RU/EN translations style (formal vs friendly).
- Start Phase 1 implementation: scaffold app + i18n + core demo mock flow.

---

## 4) Success Criteria
- **Design fidelity**: matches provided EVEREST palette/typography; alpine 3D theme on every page.
- **Navigation**: all pages reachable; no broken routes; clear CTAs.
- **Trilingual**: UZ/RU/EN toggle works across all screens.
- **Core flow works**: demo test can be completed and produces a results view.
- **Responsiveness & accessibility**: good UX on 1440/768/375; keyboard usable; reduced-motion supported.
- **Pricing correctness**: offline and online pricing never mixed; online is cheaper; paper mock absent.
