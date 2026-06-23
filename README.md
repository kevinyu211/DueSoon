# DueSoon

A simple iOS app that helps students track homework, exams, and deadlines with
clear reminders before things are due. DueSoon isn't a calendar — it's a
**deadline alarm app for students**. It answers one question at a glance:

> *"What do I need to finish, and when is it due?"*

This repository contains the **MVP (V1)** described in the product PRD.

## Features

- **Add assignments fast** — title, class, due date/time, reminder, and optional notes.
- **Deadline-first home screen** — assignments grouped by urgency:
  **Overdue · Today · Tomorrow · This Week · Later**, sorted by due time.
- **Local reminders** — iOS local notifications with flexible timing:
  at due time, 1 hour before, the morning of, 1 day before, or a custom time.
- **Mark as done / undo** — completed work moves to a Completed history with its
  completion date, and can be restored.
- **Class management** — create color-coded classes to organize and scan tasks.
- **Filter by class** — focus the home list on a single subject.
- **Edit & delete** — change any field (reminders reschedule automatically) or
  delete with confirmation (reminders are cancelled).
- **Permission-aware** — shows an in-app warning when notifications are disabled.

## Tech Stack

- **UI:** SwiftUI
- **Storage:** SwiftData (`Assignment`, `SchoolClass` models)
- **Notifications:** `UserNotifications` (local only — no server, no account)
- **Min iOS:** 17.0

## Project Structure

```
DueSoon/
├── DueSoonApp.swift            App entry, SwiftData container, notification setup
├── Models/
│   ├── Assignment.swift        The deadline item model
│   └── SchoolClass.swift       Class model + color palette / hex helpers
├── Logic/
│   ├── Urgency.swift           Urgency sections + grouping/sorting
│   ├── ReminderOption.swift    Reminder timing options + fire-date math
│   ├── NotificationManager.swift  Schedule / cancel local notifications
│   └── PreviewData.swift       In-memory sample data for SwiftUI previews
└── Views/
    ├── RootView.swift          Tab container
    ├── HomeView.swift          Urgency-grouped list, class filter, add button
    ├── TaskCardView.swift      Assignment row + completion checkbox
    ├── AddEditTaskView.swift   Create / edit / delete an assignment
    ├── ClassesView.swift       Manage classes (add / edit / delete)
    └── CompletedView.swift     Completed history with undo
```

The Xcode project uses file-system-synchronized groups, so new files added to
the `DueSoon/` folder are picked up automatically.

## Running

1. Open `DueSoon.xcodeproj` in Xcode 16 or later.
2. Select the **DueSoon** scheme and an iOS 17+ simulator or device.
3. Build & run (⌘R). Allow notifications when prompted to receive reminders.

## Data Model

**Assignment:** `id`, `title`, `schoolClass`, `dueDate`, `reminderOption` (+
optional custom date), `notes`, `isCompleted`, `createdAt`, `updatedAt`,
`completedAt`.

**SchoolClass:** `id`, `name`, `colorHex`, `createdAt`, `updatedAt`,
`assignments`.

## Roadmap

- **V1 (this MVP):** add tasks & classes, due dates, reminders, mark done, urgency sections.
- **V2:** calendar view, widgets, repeating tasks, daily summary notification.
- **V3:** AI features — scan a syllabus, extract due dates, suggest a study plan.
