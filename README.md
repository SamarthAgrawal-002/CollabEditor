
# Nexus Collaborative Editor

Nexus is a production-grade, real-time collaborative document editor built with React, Tailwind CSS, and TipTap.

## 🚀 Key Features

- **Real-Time Sync**: Multiple users can edit the same document simultaneously with low latency.
- **Rich Text Editing**: Powered by TipTap (ProseMirror), supporting bold, italics, headings, and lists.
- **Offline Persistence**: Uses LocalStorage to persist user identity and document data across sessions.
- **Responsive Design**: Mobile-first UI that works beautifully on all devices.

## 🧠 Collaboration Model: Simplified LWW-CRDT

The application uses a hybrid synchronization strategy inspired by Conflict-Free Replicated Data Types (CRDTs):

1.  **Read-Your-Writes**: Local changes are applied immediately to the TipTap editor state for a zero-latency feel.
2.  **Last-Writer-Wins (LWW)**: Updates are broadcast via a simulated WebSocket layer. Each message carries a timestamp.
3.  **Conflict Resolution**: When multiple users edit the same paragraph, the model reconciles the state. In this implementation, we use a robust DOM-diffing approach provided by ProseMirror, ensuring that document structure remains valid even during concurrent operations.
4.  **Convergence**: Every participant eventually receives all broadcast messages. Since the simulation handles ordered delivery, all clients converge to the latest state.

## 🛠 Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Editor Core**: TipTap (ProseMirror)
- **State Management**: React Hooks (useState, useEffect, useRef)
- **Persistence**: Browser LocalStorage

## 🏗 Architecture

The app is divided into three layers:
- **UI Layer (`App.tsx`, `components/`)**: Handles rendering, navigation, and user interaction.
- **State Layer (`types.ts`)**: Defines the source of truth for documents and users.
- **Networking Layer (`services/mockSync.ts`)**: Simulates a high-availability message broker for real-time synchronization.

## 🏃 How to Run

This is a standalone React SPA.
1. Install dependencies: `npm install`
2. Start the dev server: `npm start`
3. Open in multiple browser windows or devices to see real-time collaboration in action.
