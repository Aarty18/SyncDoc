# SyncDoc client

React + Vite frontend for SyncDoc, a real-time collaborative document editor.

## Run it

```bash
npm install
npm run dev
```

Open the printed address. Sign in with any name (demo sign-in, stored in this browser only).

## What works now

- Login, document list (search, create, delete) and the editor, all animated and responsive.
- Rich text editor (Tiptap) with headings, lists, quotes, highlight and code.
- Light and dark themes.
- Documents are saved in your browser (IndexedDB), so they work offline.
- Installable as an app (PWA) after `npm run build`.

## Turn on live sync

1. Copy `.env.example` to `.env`.
2. Start the Hocuspocus server (the `server/` folder in the roadmap).
3. Restart `npm run dev`. The status pill changes from "Saved on this device" to "Live",
   and other people's cursors and avatars appear.

## Where things are

```
src/
  pages/        Login, Dashboard, DocumentPage
  components/   Toolbar, Presence, HeroDemo, Toast, Icon ...
  lib/          store (document list), auth (demo), useCollab (Yjs + server), theme
```

`src/lib/store.js` and `src/lib/auth.js` use localStorage. Replace them with API calls
when the backend has a database and real login.
