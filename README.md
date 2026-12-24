# SyncDoc client

React + Vite frontend for SyncDoc, a real-time collaborative document editor.

## TechStack: 
 Stack: React, Tiptap (the editor), Yjs (the merging), a Hocuspocus WebSocket server, and MongoDB.
 First goal: two browser tabs typing into the same document.

## What works now

- Login, document list (search, create, delete) and the editor, all animated and responsive.
- Rich text editor (Tiptap) with headings, lists, quotes, highlight and code.
- Light and dark themes.
- Documents are saved in your browser (IndexedDB), so they work offline.
- Installable as an app (PWA) after `npm run build`.

