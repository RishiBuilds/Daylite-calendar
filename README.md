# Daylite

A modern, full-stack calendar application built with Next.js and Sanity. Daylite is designed around clarity — clean architecture, intuitive event management, and a UI that stays out of your way while keeping everything you need within reach.

---

## Overview

Daylite gives users a fluid, interactive interface for organizing their daily schedule. Events are created and updated through a polished modal experience, with all data persisted reliably through Sanity's content platform. The application is architected around Next.js's App Router, with a deliberate separation between server-side logic and client-side interactivity to keep performance sharp and the codebase maintainable.

---

## Features

- **Interactive calendar view** — Navigate your schedule with a responsive, day-level interface built for speed and clarity.
- **Full event lifecycle** — Create, view, and edit events through a thoughtfully designed modal with clean state handling.
- **Server/Client separation** — Server Actions handle all data mutations; Client Components manage only what the user sees and touches.
- **Sanity-powered backend** — A headless CMS that gives you a real content API, structured schemas, and a built-in studio without needing a separate backend.
- **Styled with intention** — `styled-components` enables component-scoped styles that scale cleanly as the UI grows.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) — App Router |
| Language | TypeScript |
| Styling | [styled-components](https://styled-components.com/) |
| Backend / CMS | [Sanity](https://www.sanity.io/) |

---

## Getting Started

### Prerequisites

- **Node.js** — v18 or later recommended
- A package manager: `npm`, `yarn`, `pnpm`, or `bun`
- A [Sanity](https://www.sanity.io/) account and project

### 1. Clone the repository

```bash
git clone https://github.com/RishiBuilds/Daylite-calendar.git
cd Daylite
```

### 2. Install dependencies

```bash
npm install
# or
yarn install
pnpm install
```

### 3. Configure environment variables

Copy the example env file and fill in your Sanity project credentials:

```bash
cp .env.example .env.local
```

Open `.env.local` and set the following:

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=your_api_token
```

You can find your project ID and dataset in the [Sanity Manage](https://manage.sanity.io/) dashboard. The API token should have write access if you intend to create or update events.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app. The Sanity Studio is available at [http://localhost:3000/studio](http://localhost:3000/studio).

---

## Project Structure

```
src/
├── app/                  # Next.js App Router — pages, layouts, and Server Actions
│   └── studio/           # Embedded Sanity Studio
└── components/           # Shared UI components (Client and Server)
```

Server Actions in `src/app` handle all reads and writes to Sanity. Client Components in `src/components` are responsible for rendering and user interaction only — no direct data fetching.

---

## License

This project is private and intended for internal use only. Redistribution or use outside the organization is not permitted without explicit written approval.