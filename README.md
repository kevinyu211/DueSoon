# DueSoon

A simple iOS app that helps students track homework, exams, and deadlines with
clear reminders before things are due. DueSoon isn't a calendar — it's a
**deadline alarm app for students**. It answers one question at a glance:

> *"What do I need to finish, and when is it due?"*

This repository contains the **MVP (V1)** described in the product PRD, built
with **Expo (React Native)**.

## Features

- **Add assignments fast** — title, class, due date/time, reminder, and optional notes.
- **Deadline-first home screen** — assignments grouped by urgency:
  **Overdue · Today · Tomorrow · This Week · Later**, sorted by due time.
- **Local reminders** — `expo-notifications` local notifications with flexible timing:
  at due time, 1 hour before, the morning of, 1 day before, or a custom time.
  Reminders reschedule on edit and cancel on complete/delete.
- **Mark as done / undo** — completed work moves to a Completed history with its
  completion date, and can be restored.
- **Class management** — create color-coded classes to organize and scan tasks.
- **Filter by class** — focus the home list on a single subject.
- **Edit & delete** — change any field or delete with confirmation.
- **Permission-aware** — shows an in-app warning when notifications are disabled.

## Tech Stack

- **Framework:** [Expo](https://expo.dev) SDK 56 (React Native 0.85, React 19)
- **Navigation:** Expo Router (file-based, typed routes)
- **Storage:** AsyncStorage (local-only — no server, no account)
- **Notifications:** `expo-notifications` (local)
- **Language:** TypeScript (strict)

## Project Structure

```
app/                       File-based routes (Expo Router)
├── _layout.tsx            Root stack + providers (DataProvider, SafeArea, gestures)
├── (tabs)/
│   ├── _layout.tsx        Tab bar: Due Soon · Completed · Classes
│   ├── index.tsx          Home — urgency-grouped list, class filter, add
│   ├── completed.tsx      Completed history with undo / delete
│   └── classes.tsx        Class list
├── assignment/
│   ├── new.tsx            Add assignment (modal)
│   └── [id].tsx           Edit assignment
└── class/
    ├── new.tsx            Add class (modal)
    └── [id].tsx           Edit class

src/
├── types.ts               Assignment & SchoolClass models
├── theme.ts               Colors + class color palette
├── store/
│   ├── DataContext.tsx    App state, persistence, notification syncing
│   └── storage.ts         AsyncStorage load/save
├── logic/
│   ├── urgency.ts         Urgency buckets + grouping/sorting
│   ├── reminders.ts       Reminder options + fire-date math
│   ├── notifications.ts   Schedule / cancel local notifications
│   └── datetime.ts        Date formatting helpers
└── components/            TaskCard, ClassChip, forms, headers, etc.
```

## Running

```bash
npm install
npm run ios       # open in iOS Simulator (needs macOS + Xcode)
# or
npm start         # then scan the QR code with Expo Go on a device
```

Allow notifications when prompted to receive deadline reminders.
`npm run typecheck` runs `tsc --noEmit`.

> Notifications: local notifications work in a development build or a real
> device. In the iOS Simulator they schedule but may not always present;
> Expo Go is fine for everything else.

## Data Model

**Assignment:** `id`, `title`, `classId`, `dueDate`, `reminderOption` (+ optional
`customReminderDate`), `notes`, `isCompleted`, `createdAt`, `updatedAt`,
`completedAt`, `notificationId`.

**SchoolClass:** `id`, `name`, `colorHex`, `createdAt`, `updatedAt`.

## Roadmap

- **V1 (this MVP):** add tasks & classes, due dates, reminders, mark done, urgency sections.
- **V2:** calendar view, widgets, repeating tasks, daily summary notification.
- **V3:** AI features — scan a syllabus, extract due dates, suggest a study plan.
