# JECRC Grade Calculator

A responsive SGPA & CGPA calculator built with React, Vite, and Tailwind CSS.

## Features
- **Theory Subjects**: Assignment (`20`), In-Sem 1 (`40 → 15`), In-Sem 2 (`40 → 15`), End-Sem (`100 → 50`)
- **Inline Feasible End-Sem Suggestions**: Automatically estimates feasible End-Sem grade targets from your in-semester pace, plus an **End-Sem Target Planner** modal
- **Labs & NPTEL**: Labs out of `50` (doubled to `100`), NPTEL out of `100` (with optional direct grade mode)
- **Multi-Semester SGPA & CGPA**: Track multiple semesters and optionally combine with previous CGPA & completed credits

## Local Development
```bash
npm install
npm run dev
```

## Deploy to GitHub Pages
1. Push this repository to GitHub on the `main` branch.
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` workflow will automatically build and publish your site to `https://<your-username>.github.io/<repo-name>/`.
