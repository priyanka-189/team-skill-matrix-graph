# Team Skill Matrix Graph

Interactive single-page app for visualizing a team's people, skills, and proficiency relationships.

## Stack

- Next.js 15 + TypeScript
- React Flow for the graph canvas
- Radix Themes for UI components
- `localStorage` for persistence

## Features

- Distinct person and skill node types
- Proficiency edges with labels and color-coding
- Detail panel for person, skill, and edge inspection
- Add, edit, and delete people, skills, and connections
- Seeded CSV data on first load
- Persistent graph state across refreshes
- Selection highlighting to show relevant neighbors
- Summary cards for common skills and single-owner gaps

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```

## Notes

- Seed data is loaded only when no saved graph exists in `localStorage`.
- Updating an existing person-skill connection from the form overwrites the proficiency level instead of creating a duplicate edge.
