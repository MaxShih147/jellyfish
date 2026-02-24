# Jellyfish

A deep-sea themed todo terminal app built with React 19 and Vite, wrapped as a native iOS app using Capacitor.

## Features

- Terminal-style UI with deep ocean aesthetics
- Todo commands: `add`, `ls`, `done`, `rm`
- Command history navigation
- Ambient deep-sea particle background
- localStorage persistence
- Native iOS app via Capacitor

## Tech Stack

- **Frontend**: React 19, Vite 7
- **Styling**: Custom CSS with glassmorphism and bioluminescent glow effects
- **Native**: Capacitor 8 (iOS)
- **Storage**: localStorage (Firebase sync planned)

## Getting Started

```bash
npm install
npm run dev
```

## iOS Development

Build and sync web assets to the iOS project:

```bash
npm run cap:sync
```

Open in Xcode:

```bash
npm run cap:open:ios
```

Then select a simulator and hit Run in Xcode.

## Commands

| Command | Description |
|---------|-------------|
| `add <text>` | Add a new todo |
| `ls` | List all todos |
| `done <id>` | Mark a todo as done |
| `rm <id>` | Remove a todo |
| `clear` | Clear the terminal |
| `help` | Show available commands |

## Project Structure

```
src/
  App.jsx              — App root
  index.css            — Deep-sea terminal styles
  components/
    Terminal.jsx        — Terminal container and command input
    OutputLine.jsx      — Rendered output lines
    DeepSeaBackground.jsx — Ambient particle effects
  hooks/
    useTodos.js         — Todo state and CRUD logic
    useCommandHistory.js — Arrow-key command recall
  services/
    storage.js          — localStorage read/write
capacitor.config.ts     — Capacitor iOS config
ios/                    — Xcode project (generated)
```
