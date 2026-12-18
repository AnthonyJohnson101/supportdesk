# SupportDesk

A complete browser-local service desk demo by Tony Johnson, built with React, JavaScript, and Vite. It is designed as an interactive portfolio project.

## Start here

1. Install Node.js 24.
2. Extract the archive and open a terminal in the `supportdesk` folder containing `package.json`.
3. Run:

```sh
npm ci
npm run dev
```

`npm start` is also available as an alias for the development server. Open the local URL printed by Vite.

## What you can try

- An overview dashboard with actual queue counts, ticket activity, priorities, and agent workloads.
- A searchable ticket list with combined status, priority, category, and assignee filters.
- Sorting, pagination, selection, bulk status updates, and assignment to the current agent.
- A board view with drag-and-drop status changes and keyboard-accessible status menus.
- New-ticket and editing forms with field validation.
- Ticket details with status, priority, category, and assignee controls.
- Internal notes and timestamped activity history.
- Reports for the last 7, 14, or 30 days with CSV downloads and accessible chart data tables.
- Workspace name and current-agent preferences, plus saved light/dark themes.
- JSON backup export, validated backup import with a review step, and confirmed demo reset.
- Responsive layouts, native accessible dialogs, keyboard focus management, a skip link, and a global search shortcut (Ctrl/Cmd + K).

The initial workspace is a fictional IT support desk named Northstar IT. Its 36 sample requests use `example.com` email addresses, and dates are generated relative to the first visit. You can reset the sample data from Workspace settings.

## Data and scope

Tickets, notes, activity, and preferences are saved in IndexedDB. If IndexedDB is unavailable, the app tries browser local storage, then falls back to a session-only workspace with a visible notice. Save failures are shown and do not prevent exporting the current in-memory data.

This is a single-user, browser-local demo. Agents and requesters are sample records. The app does not send emails, authenticate users, or synchronize accounts between devices. Use a JSON backup to transfer a workspace. Clearing site data can remove saved tickets; export a backup to keep a copy. The source and build do not contain user-created tickets or notes.

Backup import checks the schema version, fields, timestamps, statuses, agent references, and duplicate ticket IDs/numbers. CSV export escapes quoted fields and prefixes formula-like cells. User-supplied ticket and note text is rendered through React text nodes.
