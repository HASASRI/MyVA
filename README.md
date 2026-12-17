# MyVA — Your Career Companion

<p align="center">
  <img src="src/assets/images/myva_logo_1797491805537.jpg" alt="MyVA Logo" width="110" />
</p>

<p align="center">
  <strong>An all-in-one CSE/IT career guidance, placement command center, AI mentorship, and live India tech job hub built for students and early-career engineers.</strong>
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Express" src="https://img.shields.io/badge/Express-Backend-000000?style=flat-square&logo=express&logoColor=white" />
  <img alt="Gemini AI" src="https://img.shields.io/badge/Gemini_AI-Mentor-4285F4?style=flat-square&logo=google&logoColor=white" />
</p>

---

## Overview

**MyVA — Your Career Companion** helps Computer Science & IT students (B.Tech / M.Tech) eliminate career confusion and prepare systematically for campus placements and off-campus SDE roles across India.

### Key Highlights

- **Secure Auth & Onboarding**: Continue with Google account picker, Email/Password sign-in & signup, OTP-based Forgot Password recovery, 2FA/audit security logs, and guided student profile setup.
- **Live Auto-Updating India Tech Job Drives**: Pulls 100% India-only tech openings directly from official company career boards (**Greenhouse**, **Lever**, **SmartRecruiters**) and **LinkedIn India**, auto-refreshing every 5 minutes with dedicated city filters for:
  - **Hyderabad**
  - **Bengaluru**
  - **Chennai**
  - **Pune**
  - **Pondicherry**
  - **Mumbai**
  - **Delhi NCR**
  - **Remote (India)**
- **Personalized AI Career Mentor & Roadmap Generator**: Powered by the Gemini API (`@google/genai`) on the Express backend to generate tailored 4-phase SDE roadmaps, evaluate mock interview answers with STAR scoring, and answer placement queries.
- **Placement Readiness & Analytics**: Live placement readiness meter (`90%`), daily DSA practice tracker, Pomodoro study timer, LeetCode & GitHub stats cards, and interactive company OA pattern mocks.
- **ATS Resume Checker, Courses & Capstone Projects**: Curated CSE/IT learning platforms, trackable courses, and resume-ready capstone project blueprints.

---

## Screenshots

### 1. Career Dashboard & Readiness Overview
Track placement readiness, active sprint milestones, Pomodoro focus sessions, coding streaks, and live India job drives in one unified workspace.

![MyVA Dashboard](docs/screenshots/dashboard.png)

---

### 2. Live India Tech Job Openings (City-Wise Hub)
Filter verified tech, AI/ML, cloud, and fresher/intern openings across **Hyderabad, Bengaluru, Chennai, Pune, Pondicherry, Mumbai, Delhi NCR, and Remote (India)**—updated automatically every 5 minutes.

![Live India Tech Job Openings](docs/screenshots/placements-india.png)

---

### 3. AI Career Roadmap Generator
Generate a customized 4-phase learning progression based on degree program, branch, current coding comfort, target SDE role, and weekly study hours.

![Personalized Career Roadmap](docs/screenshots/roadmap.png)

---

### 4. Secure Authentication & Account Protection
Access-gated workspace featuring Google Sign-In, Email/Password auth, Forgot Password OTP verification, and account security controls.

![MyVA Sign In Modal](docs/screenshots/auth-login.png)

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion |
| **Backend** | Node.js, Express 4, TSX, `@google/genai` (Gemini API) |
| **Build Tooling** | Vite 8, `@tailwindcss/vite` |
| **Live Job Sources** | Greenhouse Boards API, Lever Postings API, SmartRecruiters India API, LinkedIn India Public Feed |

---

## Project Structure

```text
├── server.ts                  # Express backend, Gemini AI endpoints & /api/jobs/live India aggregator
├── index.html                 # App entry HTML & metadata
├── src/
│   ├── App.tsx                # Root workspace shell, auth gate & 5-min live jobs polling
│   ├── types/                 # TypeScript interfaces (LiveJobDrive, IndiaJobCity, UserProfile, etc.)
│   ├── services/              # aiService.ts, authService.ts, jobsService.ts
│   ├── data/                  # Curated platforms, courses, campus portals & placement questions
│   └── components/            # Dashboard, Placements, Roadmap, Courses, Projects, Auth & Profile views
└── docs/
    └── screenshots/           # Application screenshots for documentation
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- A Gemini API key (`GEMINI_API_KEY`) for AI Mentor, Roadmap Generator, and Mock Interview evaluation (optional fallback responses included if omitted)

### Installation & Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```
   The app and API server run together at `http://localhost:3000`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express + Vite development server on port `3000` |
| `npm run build` | Builds the production frontend bundle (`dist/`) |
| `npm run start` | Starts the production server via `tsx server.ts` |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |

---

## License

Built for CSE/IT students and engineers preparing for campus placements and software engineering careers in India.
