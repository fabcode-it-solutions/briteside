# Briteside — Events & Community Platform

A production-grade web application for discovering, hosting, and managing live events, groups, and social communities — built with **Next.js 15**, **React 19**, and **TypeScript**.

This repository showcases the frontend architecture and implementation of Briteside, a full-featured event and social platform. It is shared here as a portfolio reference; some integration details and internal configuration have been omitted.

## Overview

Briteside brings together event discovery, ticketing, live streaming, and social community features into a single platform. The application supports multiple user roles — attendees, event organizers, group admins, and platform administrators — each with a dedicated experience.

## Key Features

- **Event Discovery & Ticketing** — browse, create, and manage paid or free events, with ticket sales, QR check-in, and door sales support
- **Organizer Dashboard** — analytics, subscription plans, scheduling, and check-in tooling for event organizers
- **Groups & Community** — create and manage groups, discussions, and community posts
- **Social Feed** — profiles, posts, stories, and real-time chat
- **Live Streaming & Video** — go-live broadcasting and video calling powered by Stream.io
- **Admin Panel** — platform-wide analytics, category management, subscription oversight, and user administration
- **Payments** — integrated checkout and organizer payouts via Stripe
- **Maps & Location** — venue discovery and directions with Google Maps
- **Internationalization** — multi-language support via `next-intl`
- **Responsive, Accessible UI** — built with Radix UI primitives, Tailwind CSS, and Framer Motion

## Tech Stack

| Category        | Technology                                          |
| --------------- | --------------------------------------------------- |
| Framework       | Next.js 15 (App Router, Turbopack)                  |
| Language        | TypeScript                                          |
| UI              | Radix UI, Radix Themes, Tailwind CSS, Framer Motion |
| State & Data    | Zustand, TanStack Query, React Hook Form + Zod      |
| Real-time       | Socket.IO, Stream.io (Video & Chat)                 |
| Payments        | Stripe                                              |
| Media & Storage | AWS S3, `react-pdf`, `html-to-image`                |
| Maps            | Google Maps / Mapbox GL                             |
| Tooling         | ESLint, Prettier                                    |

## Project Structure

```
src/
├── app/            # Next.js App Router routes (auth, main, admin, user activity)
├── components/      # Feature-organized UI components
├── contexts/         # React context providers
├── hooks/            # Custom React hooks
├── lib/               # API client, auth, and utility modules
├── providers/          # App-level providers (e.g. Stream video)
├── stores/              # Zustand state stores
└── types/                # Shared TypeScript types
```

## Getting Started

> This repository is intended for review purposes. Certain environment configuration, backend endpoints, and infrastructure credentials required to run a live instance are not included.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## About This Project

This project was developed by [Gurdit](mailto:gurdit@thefabcode.org) as a full-stack engagement covering frontend architecture, UI implementation, and third-party integrations (payments, live video, maps, cloud storage).

Interested in working together? [Reach out on Upwork](https://www.upwork.com) or contact me directly.
