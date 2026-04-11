# Order Management Automation (OMA)

Shopify order ingestion, department KOT PDFs, and local printing via an Electron print agent. This repository implements the specifications attached to [issue #6](https://github.com/ME14-pravin/Pravin-AI/issues/6) (README, frontend, backend, API, database, Electron, Figma tree).

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, Socket.IO client |
| Backend | Node.js, Express, Socket.IO, MySQL |
| Desktop | Electron, socket.io-client, optional `pdf-to-printer` (Windows) |
| PDF | PDFKit |

## Quick start

1. **MySQL** — create database `oma` (see `backend/src/migrations/001_schema.sql`).
2. **Backend** — `cd backend && cp .env.example .env`, edit credentials, `npm install`, `npm run migrate`, `npm run dev` (port **8000**).
3. **Frontend** — `cd frontend && npm install`, `npm run dev` (port **3000**, proxies `/api` to 8000).
4. **Desktop** — `cd desktop && npm install`, set `OMA_BACKEND_URL` if needed, `npm run dev`.

## Project layout

```
oma/
├── backend/          # Express API + Socket.IO + migrations
├── frontend/         # React UI (Figma-aligned: #F1F1F1 shell, tabs, tables)
├── desktop/          # Electron print agent
└── README.md
```

## API & sockets

- REST base: `http://localhost:8000/api`
- WebSocket namespaces: `/frontend` (React), `/electron` (print agent)
- See issue attachments for full `api-endpoints.md`, `database-schema.md`, and `backend-spec.md`.

## Figma

Design reference: [Liliyum Order Lifecycle Management](https://www.figma.com/design/0qssJMSoyVrLEejeEB2qwo/Liliyum-Order-Lifecycle-Management) (file key `0qssJMSoyVrLEejeEB2qwo`).

## License

Private / internal use only.
