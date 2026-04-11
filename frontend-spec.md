# Order Management Automation (OMA)

## Overview

OMA automates the complete lifecycle of Shopify orders — from webhook ingestion to department-level Kitchen Order Ticket (KOT) printing. It eliminates manual intervention by automatically evaluating business rules, generating department-specific PDFs, and dispatching print jobs to local printers via an Electron desktop app.

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | React | 18.x |

# OMA – Frontend Specification (React 17)

## General Requirements

- **Framework:** React 18
- **Responsive Design:** All pages and components MUST be fully responsive (mobile, tablet, desktop)
- **Real-time Updates:** WebSocket (Socket.IO client) for live status updates
- **Pagination:** 20 orders per page
- **No Authentication:** No login required (V1)

---
- **MAIN FIGMA LINK:** https://www.figma.com/design/0qssJMSoyVrLEejeEB2qwo/Liliyum-Order-Lifecycle-Management?node-id=1438-5757&p=f&t=Mz7OCAPeknFGvgNl-0

**Canonical Figma index:** For `frontend/` UI, use only the **MAIN** and **COMPONENT** links in this file (per section). You can paste one **COMPONENT FIGMA LINK** at a time when working in the editor—that node is the implementation target; this document still holds the full list. Project Cursor rules (`.cursor/rules/workflow-figma-sql-agents.mdc`) align with that workflow.
---

## 1. Action Required Tab :
- **COMPONENT FIGMA LINK:** https://www.figma.com/design/0qssJMSoyVrLEejeEB2qwo/Liliyum-Order-Lifecycle-Management?node-id=1438-6295&p=f&t=Mz7OCAPeknFGvgNl-0


## 2. All Orders Tab
- **COMPONENT FIGMA LINK:** https://www.figma.com/design/0qssJMSoyVrLEejeEB2qwo/Liliyum-Order-Lifecycle-Management?node-id=1438-5759&p=f&t=Mz7OCAPeknFGvgNl-0


---

## 3. Department Status Buttons
- **COMPONENT FIGMA LINK:** https://www.figma.com/design/0qssJMSoyVrLEejeEB2qwo/Liliyum-Order-Lifecycle-Management?node-id=1438-5759&p=f&t=Mz7OCAPeknFGvgNl-0

## 4. IGNORE Button (Action Required Tab Only)

- **COMPONENT FIGMA LINK:** https://www.figma.com/design/0qssJMSoyVrLEejeEB2qwo/Liliyum-Order-Lifecycle-Management?node-id=1438-6811&t=Mz7OCAPeknFGvgNl-0


## 5. Filters & Search
- **COMPONENT FIGMA LINK:** https://www.figma.com/design/0qssJMSoyVrLEejeEB2qwo/Liliyum-Order-Lifecycle-Management?node-id=1438-5759&p=f&t=Mz7OCAPeknFGvgNl-0

## 6. Timeline Column
- **COMPONENT FIGMA LINK:** https://www.figma.com/design/0qssJMSoyVrLEejeEB2qwo/Liliyum-Order-Lifecycle-Management?node-id=1438-8942&p=f&t=Mz7OCAPeknFGvgNl-0



## 7. Settings Page (Printer Configuration) 
- **COMPONENT FIGMA LINK:** https://www.figma.com/design/0qssJMSoyVrLEejeEB2qwo/Liliyum-Order-Lifecycle-Management?node-id=1438-7041&p=f&t=Mz7OCAPeknFGvgNl-0
