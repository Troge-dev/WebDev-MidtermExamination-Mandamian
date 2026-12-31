# InstaFace

Submitted by: Rogelio Q. Mandamian III (BSDS-3A)  
Submitted to: Sir Amiel  
Subject: Web Development  

Hello Sir Amiel! This is my individual continuation of InstaFace, my privacy-focused social media prototype from the Midterm exam.

Inspired by René Descartes' "I think, therefore I am," InstaFace is built around keeping social media simple, human-first, and free from AI scraping or tracking cookies. Sa midterm version, static frontend ra ni siya nga walay backend ug walay database. Karon, gi-upgrade na nako siya into a working full-stack web app para tinuod na nga mo-persist ang accounts, posts, likes, ug privacy settings.

A lightweight, privacy-focused social media application built with HTML, CSS, JavaScript (Axios), and a **FastAPI** + **SQLModel** (SQLite) backend with **JWT** authentication and authorization.

## Features

1. **Authentication (SHA-256 + JWT)**
   - User signup and login with SHA-256 password hashing using `hashlib`, issuing signed JWT tokens via `PyJWT` (`HS256`) and rate limiting via `slowapi`.

2. **Authorization (JWT Owner Checks)**
   - Protected routes decode the `Authorization: Bearer <token>` header to identify the logged-in user; only the owner of a post can edit or delete it, and users can only view or update their own profile and privacy settings.

3. **CRUD Feed and Privacy Controls**
   - Create, read, filter by category, like, edit, and delete posts stored in a SQLite database, plus saved privacy settings per user.

4. **CORS Enabled**
   - Configured with `CORSMiddleware` so the frontend can safely communicate with the FastAPI backend using Axios.

## What Changed and Why

1. **Added SQLite Database with SQLModel (`app/database.py`, `app/models.py`)**
   - Replaced hardcoded feed posts and plaintext `localStorage` credentials with real SQLite tables (`User`, `Post`, `PrivacySetting`) linked via `foreign_key`. Sa midterm prototype, mawala ra ang bag-ong posts inig refresh ug usa ra ka account ang ma-save, maong gibutangan na og database para persistent tanan data.

2. **Added Modular FastAPI Backend with JWT (`app/main.py`, `app/routers/`)**
   - Created a FastAPI server using `lifespan` and split the routes using `APIRouter` (`auth.py`, `posts.py`, `settings.py`). Mas limpyo ug organized ang backend kung naka-separate per feature ang routes, ug diri pud gi-enforce ang SHA-256 hashing, JWT verification, rate limiting, ug owner authorization checks.

3. **Connected Existing Frontend Pages with Axios (`src/js/main.js`, `index.html`, `pages/`)**
   - Replaced the old `alert()` placeholders and plaintext `localStorage` login with real Axios calls (`GET`, `POST`, `PUT`, `DELETE`) sending Bearer JWT headers to FastAPI, and set `index.html` as the Login landing page while moving the feed to `pages/feed.html`. Para tinuod na nga mo-work ang signup, login, logout, feed, category tabs, likes, edit/delete, profile page, ug privacy settings, ug walay password nga naka-store sa `localStorage`.

4. **Updated Static Page Text (`pages/feed.html`, `pages/privacy_settings.html`, `pages/about_us.html`)**
   - Adjusted the old text that said the app had no backend or database para match na siya sa actual local SQLite + JWT backend setup karon.

## Project Structure

```text
WebDev-MidtermExamination-Mandamian/
├── app/
│   ├── __init__.py
│   ├── main.py                  # FastAPI app, lifespan, CORSMiddleware, slowapi, routers
│   ├── database.py              # SQLite connection and table creation
│   ├── models.py                # SQLModel tables (User, LoginUser, Post, PrivacySetting)
│   └── routers/
│       ├── __init__.py
│       ├── auth.py              # SHA-256 hashing, JWT helper, /auth/signup, /auth/login, /auth/me
│       ├── posts.py             # /posts/ CRUD, category filter, likes, and JWT authorization
│       └── settings.py          # /settings/ JWT-protected privacy settings endpoints
├── assets/
│   └── img/
│       ├── InstaFace_logo.png   # InstaFace brand logo
│       ├── kendrick_line.jpg    # Feed sidebar image
│       ├── pfp_kuno.jpg         # Default profile photo
│       ├── rene_pfp.jpg         # Sample user avatar
│       └── thinking_cat_placeholder.jpg # Sample feed post image
├── pages/
│   ├── about_us.html            # About page and Descartes philosophy
│   ├── feed.html                # Main Feed page (connected to /posts/)
│   ├── privacy_settings.html    # Privacy settings page (connected to /settings/)
│   ├── profile.html             # Profile page with own posts and logout button
│   └── sign_up.html             # Signup page (connected to /auth/signup)
├── src/
│   ├── css/
│   │   ├── about_us.css         # About page styles
│   │   ├── login.css            # Login page styles
│   │   ├── privacy_settings.css # Privacy settings styles
│   │   ├── profile.css          # Profile page styles
│   │   ├── sign_up.css          # Signup page styles
│   │   └── style.css            # Main feed styles and Flexbox layout
│   └── js/
│       └── main.js              # Frontend logic, JWT headers, and Axios API calls
├── index.html                   # Landing Login page (connected to /auth/login)
├── database.db                  # SQLite database
└── README.md                    # Project documentation
```

## API Endpoints

| Router | Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `auth` | `POST` | `/auth/signup` | Public (Rate Limited) | Register new user with SHA-256 hashed password and issue JWT |
| `auth` | `POST` | `/auth/login` | Public (Rate Limited) | Verify user credentials and issue JWT |
| `auth` | `GET` | `/auth/me` | JWT Required | Get logged-in user's profile info and post count |
| `posts` | `GET` | `/posts/` | Public | Get all posts joined with author info |
| `posts` | `GET` | `/posts/category/{category}` | Public | Filter feed posts by category |
| `posts` | `GET` | `/posts/user/{user_id}` | Public | Get posts created by a specific user |
| `posts` | `POST` | `/posts/` | JWT Required | Create a new post under the logged-in user |
| `posts` | `PUT` | `/posts/{post_id}` | JWT + Owner Check | Edit own post |
| `posts` | `PUT` | `/posts/{post_id}/like` | JWT Required | Increment like count on a post |
| `posts` | `DELETE` | `/posts/{post_id}` | JWT + Owner Check | Delete own post |
| `settings` | `GET` | `/settings/` | JWT Required | Load logged-in user's saved privacy settings |
| `settings` | `PUT` | `/settings/` | JWT Required | Update logged-in user's privacy settings |

## How to Run Locally

1. Make sure FastAPI, Uvicorn, SQLModel, SlowAPI, and PyJWT are installed:
   ```bash
   pip install fastapi uvicorn sqlmodel slowapi pyjwt
   ```
2. Start the FastAPI server from the project root:
   ```bash
   uvicorn app.main:app --reload
   ```
   API docs can be tested at `http://127.0.0.1:8000/docs`.
3. Open `index.html` (Login landing page) using VS Code Live Server (`http://127.0.0.1:5500`) para mo-work ang CORS, JWT headers, ug Axios requests.
