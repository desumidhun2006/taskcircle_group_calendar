# 🚀 TaskCircle — Project Journey

> **A chronicle of the TaskCircle Group Calendar & Real Notification Hub from concept to code, commit by commit.**

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Design Philosophy & Vision](#design-philosophy--vision)
3. [Tech Stack](#tech-stack)
4. [Commit History — Detailed Walkthrough](#commit-history--detailed-walkthrough)
5. [Architecture Overview](#architecture-overview)
6. [Feature Map](#feature-map)
7. [Design System Reference](#design-system-reference)

---

## Project Overview

**TaskCircle** is a zero-login, browser-based group calendar and task notification system built for small teams, project managers, and community organizers who need a fast, low-friction tool to:

- Create named groups (circles) with color-coded identities
- Schedule tasks on a visual calendar (month view)
- Dispatch **real email notifications** to every group member when a task is created or updated
- View a live **Mailbox log** of all dispatched emails
- Manage and track all tasks via a dedicated "All Tasks" list view

The guiding UX principle is **zero-login**: no accounts, no passwords. The app identifies the creator by their self-entered name, email, and phone — making coordination immediate and effortless.

---

## Design Philosophy & Vision

The design system is codified in `taskcircle/DESIGN.md` and follows the aesthetic of **Collaborative Minimalism**.

### Core Design Tenets

| Tenet | Description |
|---|---|
| **Zero-friction** | No login required. Immediate, trustworthy interface. |
| **Collective Progress** | Visual language prioritizes groups over individuals. |
| **Modern SaaS Aesthetic** | Developer tool precision + documentation software approachability. |
| **Tonal Depth** | Depth via layered neutral tones, not aggressive shadows. |
| **4px Rhythm** | All spacing follows a 4px unit scale. |

### Color Palette (Material You — Light Theme)

| Role | Hex | Usage |
|---|---|---|
| `primary` | `#3525cd` | CTAs, active nav, current-day highlight |
| `primary-container` | `#4f46e5` | Hover states for primary buttons |
| `secondary` | `#006a61` | Completed tasks, success states |
| `tertiary` | `#95002b` | Urgent deadlines, destructive actions |
| `surface` | `#f8f9fb` | App background |
| `surface-container-lowest` | `#ffffff` | Card surfaces (lifted over background) |
| `on-surface` | `#191c1e` | Primary text |

### Typography — Inter Font

| Scale | Size | Weight | Usage |
|---|---|---|---|
| `display` | 36px | 700 | Page headings |
| `headline-lg` | 24px | 600 | Section titles |
| `headline-md` | 20px | 600 | Card headings |
| `body-lg` | 16px | 400 | Descriptions |
| `body-md` | 14px | 400 | Calendar grid, dense content |
| `label-md` | 12px | 600 | Tags, metadata |
| `label-sm` | 11px | 500 | Avatar counters |

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | HTML5 + Vanilla CSS + Vanilla JS | UI, calendar rendering, state management |
| **CSS** | Custom design system (CSS variables, `styles.css`) | Full Material You token implementation |
| **Backend** | Node.js + Express.js | API server for notifications |
| **Email** | Nodemailer | Real SMTP email dispatch |
| **Config** | `dotenv` (.env) | SMTP credentials, environment config |
| **Storage** | `localStorage` (browser) | Persistent groups & tasks (no DB) |
| **Email Archive** | `sent_emails.json` + in-memory array | Mailbox log file persistence |
| **Icons** | Google Material Symbols Outlined | All UI icons |
| **Font** | Google Fonts — Inter | All typography |

---

## Commit History — Detailed Walkthrough

---

### Commit 1 — `f320722` · Initial Commit

**Date:** 2026-08-13 · 10:25 AM IST
**Author:** Desu Midhun
**SHA:** `f3207222df745e35b9b52445987057590a807595`

#### What happened in this commit?

This was the **genesis** of the TaskCircle project. The entire front-end UI, design system, and project scaffolding were laid down in a single foundational commit.

#### Files Added (14 files, 908 insertions)

| File | Description |
|---|---|
| `.gitignore` | Git ignore rules — initially just `node_modules` excluded |
| `taskcircle/DESIGN.md` | The full design system specification: colors, typography, spacing, elevation, shape language, and component definitions. This is the source of truth for all visual decisions. |
| `all_tasks_list/code.html` | Tailwind-based prototype HTML for the "All Tasks List" view, showing a flat list of all tasks across all groups, with filtering and status chips. |
| `all_tasks_list/screen.png` | Screenshot/mockup of the All Tasks List screen. |
| `calendar_view/code.html` | Tailwind-based prototype HTML for the monthly calendar grid view, showing tasks as colored chips inside 7-column date cells. |
| `calendar_view/screen.png` | Screenshot/mockup of the Calendar View screen. |
| `create_group/code.html` | Tailwind-based prototype HTML for the "Create Group" modal/form — includes group name, description, color picker, and member email entry. |
| `create_group/screen.png` | Screenshot/mockup of the Create Group flow. |
| `create_task_modal/code.html` | Tailwind-based prototype HTML for the task creation modal — title, description, date, time, group selector, and organizer contact fields. |
| `create_task_modal/screen.png` | Screenshot/mockup of the Create Task Modal. |
| `groups_list/code.html` | Tailwind-based prototype HTML for the "Groups" view — card grid with avatar stacks, task counts, and group color indicators. |
| `groups_list/screen.png` | Screenshot/mockup of the Groups List screen. |
| `professional_headshot_of_a_friendly_man_in_his_30s_warm_lighting_neutral/screen.png` | AI-generated avatar image used as a placeholder for the user profile in design mockups. |
| `taskcircle_logo/screen.png` | The TaskCircle brand logo asset. |

#### Key Design Decisions Made

- **No login required** — The app was designed from day one to be zero-login. User identity is established through a self-described profile stored in `localStorage`.
- **Material You design language** — The full Material 3 color token system was adopted, ensuring a systematic, accessible, and consistent visual hierarchy.
- **Tailwind-based prototypes** — The HTML prototype files used Tailwind CSS with the full Material You token config injected via CDN. These served as the living design specification before the final implementation.
- **Component-driven design** — Each screen/feature was designed as a standalone HTML file (`code.html`) alongside its screenshot (`screen.png`), enabling rapid visual prototyping and design review before code integration.

---

### Commit 2 — `fd8c91c` · chore: initialize project dependencies and node_modules directory

**Date:** 2026-08-13 · 11:18 AM IST
**Author:** Desu Midhun
**SHA:** `fd8c91c22cc3af39cf2b6a45080b19a5f2a72a1a`

#### What happened in this commit?

This commit marked the **transition from pure front-end prototyping to full-stack implementation**. The complete production codebase — frontend application, backend server, and all dependencies — was committed together.

#### Files Added (687+ files, 89,172+ insertions)

**Core Application Files:**

| File | Size | Description |
|---|---|---|
| `index.html` | 21,869 bytes | The complete single-page application shell. Contains all semantic HTML for: sidebar navigation (Calendar / Groups / All Tasks / Mailbox), top navbar with current-date display, the full monthly calendar grid, groups card grid, all tasks list view, create task modal, create group modal, user profile setup modal, and task detail slide-in panel. All views are managed via JS show/hide rather than multi-page navigation. |
| `styles.css` | 17,078 bytes | The complete custom CSS design system implementation using CSS custom properties (variables). Implements all Material You color tokens, typography scales, spacing units, elevation levels, component styles (task chips, avatar stacks, group tags, nav items, modals, calendar cells), and micro-animations/transitions. Replaces the Tailwind CDN approach of the prototypes with a production-grade vanilla CSS system. |
| `app.js` | 36,441 bytes | The core frontend JavaScript application engine (~1,028 lines). Contains: global STATE object, group color palette, date helpers, notification chime (Web Audio API), 7-day auto-purge for expired tasks, localStorage persistence for groups and tasks, full calendar rendering (month view with day-of-week headers and task chips), groups view rendering (card grid with avatar stacks and task counts), all-tasks view rendering (sortable flat list), task creation modal logic, group creation modal logic, user profile modal, notification dispatch to backend API, task detail panel, and all navigation/view-switching logic. |
| `server.js` | 7,188 bytes | The Node.js/Express backend server (~200 lines). Provides: `GET /api/health` (status + SMTP config info), `GET /api/mailbox` (JSON list of all sent emails), `GET /mailbox` (interactive HTML email log viewer UI — rendered server-side), `POST /api/notify` (accepts task data + recipients array, builds HTML email body, stores in memory + file, and dispatches via Nodemailer SMTP if configured). |
| `package.json` | 394 bytes | NPM project manifest. Defines: project name `taskcircle-notification-server`, version `1.0.0`, `start` script (`node server.js`), `dev` script (`node --watch server.js`), and four production dependencies. |
| `package-lock.json` | 31,112 bytes | Lockfile for exact dependency version pinning. |
| `sent_emails.json` | 1,267 bytes | Persistent JSON file for the email mailbox log. Pre-populated with sample email entries to demonstrate the mailbox viewer on first launch. |
| `.env` | 338 bytes | Environment config file. Contains SMTP host, port, user, password, and secure flag for real email delivery. If empty/absent, the app gracefully falls back to the built-in Mailbox UI. |

**Node.js Dependencies Installed (`node_modules/`):**

| Package | Version | Role |
|---|---|---|
| `express` | `^4.19.2` | HTTP server framework — handles routing, middleware, JSON parsing |
| `cors` | `^2.8.5` | CORS middleware — allows browser fetch from `localhost:3001` to work |
| `nodemailer` | `^6.9.13` | Email transport library — sends real SMTP emails to group members |
| `dotenv` | `^16.4.5` | Loads `.env` file into `process.env` for SMTP credentials |

#### Key Implementation Details

**State Management (app.js):**
The app uses a single global `STATE` object:

```javascript
const STATE = {
  currentView: 'calendar',       // Active view: 'calendar' | 'groups' | 'tasks'
  calendarMode: 'month',         // Calendar zoom: 'month' (only mode implemented)
  selectedDate: new Date(),      // Currently focused date
  userProfile: null,             // { name, email, phone } — the task creator
  groups: [],                    // Array of group objects with members
  tasks: [],                     // Array of task objects
  notificationLogs: [],          // Log of dispatched notifications
  activeTaskId: null,            // Currently open task in detail panel
  backendUrl: 'http://localhost:3001'  // Notification server URL
};
```

**Auto-Purge System:**
Tasks older than 7 days past their scheduled date/time are automatically removed on app load via `cleanupExpiredTasks()`. This prevents calendar clutter without requiring manual deletion.

**Notification Architecture:**

```
Browser (app.js)
  └── POST /api/notify → server.js
        ├── Builds HTML email body
        ├── Saves to sent_emails.json (persistence)
        ├── If SMTP configured → sends real email via Nodemailer
        └── Returns previewUrl pointing to /mailbox
```

**Backend Mailbox UI:**
The server renders a complete, styled HTML mailbox viewer at `http://localhost:3001/mailbox` — a server-side rendered page that lists every dispatched email with sender, recipients, subject, timestamp, and full HTML body preview. This is accessible directly from the sidebar "Open Mailbox ↗" link.

**Audio Feedback:**
The app uses the Web Audio API (oscillator + gain node) to play a subtle two-tone chime sound when a notification is successfully dispatched — no external audio files needed.

---

### Commit 3 — `docs: add journey.md — full project history and architecture guide`

**Date:** 2026-08-13 · 11:25 AM IST
**Author:** Desu Midhun (via Antigravity AI assistant)
**Files Changed:** `journey.md` (this file — added)

#### What happened in this commit?

The project's historical journey was documented in detail. This `journey.md` file was created to serve as:

- A **technical chronicle** of every commit, with rationale for decisions made
- A **design system reference** for future contributors
- A **feature map** showing the current state of the app
- An **architecture guide** explaining how all the pieces connect

This file will be updated with every future commit to maintain a living record of the project's evolution.

---

## Architecture Overview

```
taskcircle_group_calendar/
│
├── index.html          ← Single-page app shell (all views as hidden divs)
├── styles.css          ← Full CSS design system (Material You tokens)
├── app.js              ← Frontend JS engine (~1,028 lines)
│
├── server.js           ← Express backend (notifications + mailbox)
├── package.json        ← NPM manifest + scripts
├── .env                ← SMTP credentials (gitignored)
├── sent_emails.json    ← Persistent email log (JSON file)
│
├── journey.md          ← This file — project chronicle
│
├── taskcircle/
│   └── DESIGN.md       ← Design system specification (colors, type, spacing)
│
├── [component prototypes]/   ← Design-phase HTML mockups + screenshots
│   ├── all_tasks_list/
│   ├── calendar_view/
│   ├── create_group/
│   ├── create_task_modal/
│   ├── groups_list/
│   └── taskcircle_logo/
│
└── node_modules/       ← NPM dependencies (gitignored in later commits)
```

---

## Feature Map

| Feature | Status | Implementation |
|---|---|---|
| Monthly Calendar View | ✅ Live | `app.js` → `renderCalendar()` + `styles.css` |
| Task Chips on Calendar | ✅ Live | Colored chips with group accent bar, rendered per-day |
| Create Task Modal | ✅ Live | Full form: title, description, date, time, group, organizer |
| Groups View (Card Grid) | ✅ Live | `app.js` → `renderGroupsView()` with avatar stacks |
| Create Group Modal | ✅ Live | Name, description, color, member email/name/phone list |
| All Tasks List View | ✅ Live | Flat sortable list, status + date + group tags |
| User Profile Setup | ✅ Live | One-time modal: name, email, phone (saved to localStorage) |
| Task Detail Panel | ✅ Live | Slide-in panel with full task info + notify button |
| Real Email Notifications | ✅ Live | `server.js` → Nodemailer → SMTP dispatch |
| Mailbox Log Viewer | ✅ Live | `http://localhost:3001/mailbox` — server-side HTML |
| 7-Day Task Auto-Purge | ✅ Live | `cleanupExpiredTasks()` runs on every page load |
| Audio Chime on Notify | ✅ Live | Web Audio API oscillator — no files needed |
| localStorage Persistence | ✅ Live | Groups + tasks survive page refresh |
| SMTP Fallback (no config) | ✅ Live | Falls back to mailbox log if `.env` SMTP not set |
| Dark Mode | 🔲 Planned | Color tokens support it; CSS media query not yet implemented |
| Week View | 🔲 Planned | `calendarMode: 'week'` in STATE but not yet rendered |
| Day View | 🔲 Planned | `calendarMode: 'day'` in STATE but not yet rendered |
| SMS Notifications | 🔲 Planned | Phone field captured; Twilio/SMS API not yet integrated |
| Recurring Tasks | 🔲 Planned | Future enhancement |
| Individual Task Assignment | 🔲 Planned | Currently group-level only |

---

## Design System Reference

### CSS Custom Properties (Key Tokens)

```css
/* Colors */
--color-primary:             #3525cd;
--color-primary-container:   #4f46e5;
--color-primary-light:       #e2dfff;
--color-secondary:           #006a61;
--color-tertiary:            #95002b;
--color-surface:             #f8f9fb;
--color-surface-card:        #ffffff;
--color-on-surface:          #191c1e;
--color-on-surface-variant:  #464555;

/* Spacing */
--space-unit:      4px;
--space-stack:     8px;
--space-gutter:    12px;
--space-container: 24px;
--space-section:   32px;

/* Radius */
--radius-sm:   0.25rem;   /*  4px */
--radius-md:   0.5rem;    /*  8px  — default for chips, inputs */
--radius-lg:   0.75rem;   /* 12px */
--radius-xl:   1rem;      /* 16px — modals, large cards */
--radius-full: 9999px;    /* pill shape for tags/avatars */
```

### Elevation Levels

| Level | Color | Shadow | Used For |
|---|---|---|---|
| 0 (Base) | `#f8f9fb` | none | App background |
| 1 (Surface) | `#ffffff` | `0 1px 4px rgba(0,0,0,0.04)` | Calendar grid, task cards |
| 2 (Elevated) | `#ffffff` | `0 10px 25px -5px rgba(79,70,229,0.12)` | Modals, popovers |

### Component Patterns

**Task Chip:**
- Full-width within a calendar day cell
- 2px left accent bar in group color
- `border-radius: var(--radius-md)`
- Hover: slight lift + shadow

**Group Tag:**
- Pill shape (`border-radius: var(--radius-full)`)
- Background: 10% opacity of group color
- Text: dark foreground

**Avatar Stack:**
- `-8px` negative margin between avatars
- White `2px` border stroke to separate
- `+N` counter at end in `label-sm` type

---

*This document is auto-maintained. Last updated: 2026-08-13 · Commit 3*
*Repository: [github.com/desumidhun2006/taskcircle_group_calendar](https://github.com/desumidhun2006/taskcircle_group_calendar)*
