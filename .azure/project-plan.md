# Project Plan

**Status**: Planning
**Created**: 2026-10-13
**Mode**: NEW

---

## 1. Project Overview

**Goal**: Build a frontend accommodation app that lets users sign in with a verified email and then complete username/password authentication through Firebase Authentication. The project is designed so that every module is independently testable.

**App Type**: Static + API

**API Login**: Yes

**Mode**: NEW

**Deployment Plan**: No deployment plan found

---

## 2. Accommodation App — Frontend

| Component | Technology |
|-----------|-----------|
| **Language** | TypeScript |
| **Runtime** | Node |
| **Package Manager** | npm |
| **Test Runner** | vitest |
| **Mocking Library** | vi.mock |
| **Test Command** | npm test |
| **Orchestration** | docker-compose |

---

## 3. Services Required

| Azure Service | Role in App | Environment Variable | Default Value (Local) | Classification |
|---------------|------------|---------------------|----------------------|----------------|
| Azure Static Web Apps | Host the accommodation frontend and serve the Vite app in production | PUBLIC_SITE_URL | http://localhost:5173 | Essential |

---

## 4. Prerequisites

### Run

| Tool | Purpose | Required |
|------|---------|----------|
| Node.js 20 LTS | JavaScript runtime for React + Vite app | Yes |
| npm | Dependency management and scripts | Yes |
| Firebase project | Provides Firebase Authentication and email verification flow | Yes |
| Browser | Local UI testing and account sign-in | Yes |

### Debug

| Tool | Purpose | Required |
|------|---------|----------|
| VS Code | Editor for source, tests, and project operations | Yes |
| Git | Version tracking and change management | Yes |
| Firebase Emulator Suite | Local auth debugging and validation | Recommended |
| Browser dev tools | Inspect network/auth behavior and UI state | Yes |

---

## 5. Design System & UI

| Component | Value |
|-----------|-------|
| **Color Palette** | Coastal blue, slate, white, and warm amber accents for trust and clarity |
| **Typography** | Inter, Segoe UI, sans-serif |
| **Style Direction** | Balanced, modern, approachable, and conversion-focused |
| **Component Library** | Fluent UI v9 |
| **Pages** | Login page, post-auth dashboard, accommodation overview shell |
| **Primary CTA** | Continue / Sign In |

The interface should feel premium yet practical: a clean card-based login screen, soft elevation, strong legibility, and clear state feedback for email verification and sign-in errors. A minimal accommodation theme can use a subtle travel aesthetic without overpowering the required authentication workflow.

---

## 6. Project Structure

```text
project-root/
├── .azure/
│   ├── project-plan.md
│   └── .preview-temp/
│       ├── manifest.json
│       ├── theme.css
│       └── login.html
├── .env.example
├── .gitignore
├── package.json
├── index.html
├── vite.config.ts
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   └── routes.tsx
│   ├── components/
│   │   ├── Auth/
│   │   │   └── LoginForm.tsx
│   │   └── Layout/
│   │       └── Shell.tsx
│   ├── config/
│   │   └── firebase.ts
│   ├── hooks/
│   │   └── useAuth.ts
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   └── DashboardPage.tsx
│   ├── styles/
│   │   └── theme.css
│   └── lib/
│       └── auth.ts
├── tests/
│   └── auth/
│       └── login.test.tsx
└── README.md
```

---

## 7. Route Definitions

| Route | Purpose | Access |
|-------|---------|--------|
| `/` | Login experience for email verification and username/password sign-in | Public |
| `/dashboard` | Welcome screen after successful authentication | Protected |
| `/account` | User profile or session details shell | Protected |

---

## 8. Next Steps

1. Initialize the React + Vite TypeScript app and install Firebase and testing dependencies.
2. Configure Firebase Authentication with email verification and username/password signin providers.
3. Build the login UI and validation flow, including clear feedback for invalid or unverified users.
4. Add a protected dashboard route that appears only after successful authentication.
5. Write tests for login state transitions, validation handling, and protected-route behavior.
6. Validate the app locally with Firebase auth and prepare deployment assets for Azure Static Web Apps.

