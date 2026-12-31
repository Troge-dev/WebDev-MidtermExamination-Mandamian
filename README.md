# InstaFace

Submitted by: Rogelio Q. Mandamian III (BSDS-3A)  
Submitted to: Sir Amiel  
Subject: Web Development  

Hello Sir Amiel! This is my individual continuation of InstaFace, my privacy-focused social media prototype from the Midterm exam.

Inspired by René Descartes' "I think, therefore I am," InstaFace is built around keeping social media simple, human-first, and free from AI scraping or tracking cookies. Sa midterm version, static frontend ra ni siya nga walay backend ug walay database. Karon, gi-upgrade na nako siya into a working full-stack web appfor everything to actually persist like the accounts, posts, likes, ug privacy settings.

A lightweight, privacy-focused social media application built with HTML, CSS, JavaScript (Axios), and a **FastAPI** + **SQLModel** (SQLite) backend with **JWT** authentication and authorization.

## 🔗 Features

<dl>
<dd>

For authentication, passwords are hashed using SHA-256 (`hashlib`) before saving to the database, and when a user signs up or logs in, the backend issues a signed JWT token (`PyJWT`) with `slowapi` rate limiting para protected siya against spam requests. For authorization, the backend checks the `Authorization: Bearer` token on protected routes para ang owner ra gyud sa post ang maka-edit or maka-delete, and only the logged-in user can view or update their own profile and privacy settings.

The app also has a full CRUD feed powered by SQLite and SQLModel where users can create, view, filter by category, like, edit, and delete posts, plus save their own privacy preferences. `CORSMiddleware` is also enabled in FastAPI para the frontend pages can communicate properly with the backend using Axios without getting blocked by the browser.

</dd>
</dl>

## 🔗 What Changed and Why

<dl>
<dd>

Sa midterm prototype, static frontend ra gyud ni siya with hardcoded posts and plaintext `localStorage` login, maong mawala ra ang bag-ong posts when you refresh and only one account could be saved. Because of that, I added a SQLite database (`database.db`) with SQLModel tables (`User`, `Post`, and `PrivacySetting`) linked via `foreign_key` para persistent na tanan data and properly structured.

I also added a FastAPI backend under `app/` split using `APIRouter` (`auth.py`, `posts.py`, and `settings.py`) para mas limpyo and organized ang routes instead of putting everything in one file. This is also where SHA-256 password hashing, JWT verification, rate limiting, and owner authorization checks are handled.

On the frontend side, I connected the existing pages and `src/js/main.js` to the backend using Axios with Bearer JWT headers instead of the old `alert()` placeholders and plaintext `localStorage`. I also made `index.html` the Login landing page and moved the feed to `pages/feed.html`, then adjusted some of the old text that said there was no backend or database para consistent siya with the actual FastAPI and SQLite setup now.

</dd>
</dl>

## 🔗 Project Structure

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

## 🔗 API Endpoints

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

## 🔗 How to Run Locally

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
