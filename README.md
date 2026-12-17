# JECRC Grade Calculator

A full-stack SGPA & CGPA student portal and admin dashboard built with React, Vite, Tailwind CSS, and Supabase.

## Features
- **Authentication**: Email/Password sign-up & sign-in, password reset, and Google Sign-In (`@supabase/supabase-js`)
- **Cloud Persistence**: Multi-semester subjects, marks, and previous CGPA records saved per student in PostgreSQL with Row-Level Security (RLS)
- **Theory Subjects**: Assignment (`20`), In-Sem 1 (`40 → 15`), In-Sem 2 (`40 → 15`), End-Sem (`100 → 50`) with inline **Feasible End-Sem** targets and **End-Sem Target Planner** modal
- **Labs & NPTEL**: Labs out of `50` (doubled to `100`), NPTEL out of `100` (with optional direct grade mode)
- **Admin Control Panel** (`abhishah9784@gmail.com`): Live online presence, student directory with search/branch/status filters, CSV export, and detailed semester-by-semester marks inspector

## Local Development
```bash
npm install
npm run dev
```

## Supabase Auth Setup (Required Once for Google Sign-In & Redirects)
1. In your Supabase project (`yuutztmxgjhtjveaumid`), open **Authentication → URL Configuration**:
   - Add `http://localhost:5173/**` and `https://abhishah9784.github.io/jecrc-grade-calculator/**` to **Redirect URLs**.
   - Set **Site URL** to `https://abhishah9784.github.io/jecrc-grade-calculator/`.
2. For **Google Sign-In**, open **Authentication → Providers → Google**, enable it, and paste your Google Cloud OAuth Client ID & Secret (with authorized redirect URI `https://yuutztmxgjhtjveaumid.supabase.co/auth/v1/callback`).
3. *(Optional)* To let students sign in immediately without clicking an email confirmation link, disable **Confirm email** under **Authentication → Providers → Email**.
