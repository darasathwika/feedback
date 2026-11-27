# FeedPulse — Immutable Feedback Management System

A modern, responsive SaaS-style **Feedback Management System** built with **HTML5, CSS3, Vanilla JavaScript (ES6+), and LocalStorage** for B.Tech CSE project demonstration and faculty evaluation.

---

## Core Architectural Guarantee: Immutable Read-Only Feedback

- **One-Way Submission:** Once feedback is submitted, it is permanently appended to LocalStorage and frozen via `Object.freeze()`.
- **Zero Edit or Delete Capabilities:** Neither standard users nor administrators have any Edit or Delete buttons, menus, or functions anywhere in the application (`FeedbackStore` exposes only `getAll()`, `add()`, and `computeStats()`).
- **Production Enforcement Note:** For production deployments, enforce the exact same immutability on the backend API (no `PUT`, `PATCH`, or `DELETE` routes) and database role permissions (`INSERT` and `SELECT` only).

---

## Demo Login Credentials

Pre-seeded accounts are created automatically on first launch (and can also be auto-filled with one click on the Login screen):

| Role | Email ID | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@fms.com` | `admin123` | Overall dashboard, category/monthly analytics, sentiment analysis, read-only feedback table, registered users directory (no edit/delete on feedback) |
| **User** | `john.doe@gmail.com` | `user123` | Sign up, login, submit feedback, searchable category selection, dashboard analytics, read-only feedback view, contact form |

---

## Project File Structure

```text
feedback-management-system/
├── index.html      # Complete semantic markup (Auth, Sidebar Shell, 7 Pages, Modals)
├── style.css       # Blue & Light Purple SaaS theme, responsive layout, animations
├── script.js       # Auth, immutable FeedbackStore, Canvas charts, searchable category select
└── README.md       # Documentation, demo credentials & VS Code setup instructions
```

---

## How to Run in VS Code

### Option 1: Using VS Code Live Server (Recommended)
1. Open **Visual Studio Code**.
2. Click **File → Open Folder...** and select the `feedback-management-system` directory.
3. Install the **Live Server** extension by Ritwick Dey (if not already installed).
4. Right-click `index.html` in the Explorer panel and choose **"Open with Live Server"**.
5. Your browser will open at `http://127.0.0.1:5500/index.html`.

### Option 2: Direct Browser Launch
1. Open the `feedback-management-system` folder in File Explorer.
2. Double-click `index.html` to launch it directly in Chrome, Edge, or Firefox (zero build tools or external servers required).

---

## Key Features Implemented

1. **Login & Signup Pages:** Full validation, Show/Hide password toggle, Remember Me, Forgot Password recovery, password strength indicator, duplicate email prevention, and 1-click demo credential fill.
2. **Interactive Dashboard:** 5 dynamic KPI cards (Total, Positive, Negative, Neutral, Average Rating), Monthly Feedback Trend Canvas chart, Positive vs Negative Donut chart, Category-wise Bar chart, 1–5 Star Distribution bars, Recent Feedbacks, and Admin Registered Users Directory.
3. **Feedback Submission Form:** Auto-fills logged-in user Name & Email, interactive 1–5 star selector, unique ID generator (`FB-YYYY-XXXX`), automatic timestamp, thank-you confirmation modal, and form reset.
4. **Searchable Category Selection:** Custom input with clickable search icon, live keyword filtering across 8 categories (`Product`, `Service`, `Website`, `Customer Support`, `Delivery`, `Application`, `Overall Experience`, `Other`), `"No categories found"` state, clear button, and full keyboard support.
5. **Read-Only Feedback Management Page:** Live search (by ID, Name, Email, Title), category filter, rating/sentiment filter, sorting (date & rating), pagination, click-to-inspect read-only details modal, and read-only CSV export.
6. **Categories, About Us & Contact Us Pages:** Interactive category cards with drill-down read-only records, project overview, and validated Contact Us form.
