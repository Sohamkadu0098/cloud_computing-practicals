# Practical 1 — PC-to-Phone Data Sync (React + Express)

**Roll No:** C065  
**Practical Report:** [C065 - cloud prac1.docx](./C065%20-%20cloud%20prac1.docx)

## Overview
A full-stack web application that lets a PC and a mobile phone on the same Wi-Fi network read and write shared form entries stored in a local JSON file (`data.json`).

## Tech Stack
- **Frontend:** React (`src/App.jsx`) built into `dist/`
- **Backend:** Node.js + Express (`link.js`)
- **Storage:** Local JSON file (`data.json`) via Node's `fs` module

## Folder Structure
```text
pc to phone/
├── C065 - cloud prac1.docx
├── README.md
├── link.js
├── data.json
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx
    └── App.css