# LogSpace API — Complete Documentation

> **Version:** 1.0.0  
> **Stack:** Express.js · ES Modules · Node.js built-in SQLite (`node:sqlite`)  
> **Base URL:** `http://localhost:3000`

---

## Table of Contents

1. [Configuration & Setup](#1-configuration--setup)
2. [Conventions](#2-conventions)
3. [Data Models](#3-data-models)
4. [Authentication](#4-authentication)
5. [Posts](#5-posts)
6. [Users](#6-users)
7. [Explore & Discovery](#7-explore--discovery)
8. [Search](#8-search)
9. [Categories](#9-categories)
10. [File Upload](#10-file-upload)
11. [Health Check](#11-health-check)
12. [Error Reference](#12-error-reference)
13. [Quick Reference Table](#13-quick-reference-table)

---

## 1. Configuration & Setup

### 1.1 Environment Variables

Copy `.env.example` to `.env` before starting the server. Every variable is described below.

| Variable         | Required | Default         | Description                                                    |
|------------------|----------|-----------------|----------------------------------------------------------------|
| `JWT_SECRET`     | **Yes**  | —               | Secret key used to sign JWTs. Use a long random string in production. The server refuses to start if this is missing. |
| `PORT`           | No       | `3000`          | TCP port the HTTP server binds to.                             |
| `JWT_EXPIRES_IN` | No       | `7d`            | Token lifetime. Accepts any value `jsonwebtoken` understands: `7d`, `12h`, `3600`. |
| `DB_PATH`        | No       | `./logspace.db` | Path to the SQLite database file, resolved from `process.cwd()`. |
| `UPLOADS_DIR`    | No       | `./uploads`     | Directory where uploaded media files are stored on disk.       |

**Example `.env`:**
```
PORT=3000
JWT_SECRET=x7k2mP9qRvL4nWdY8jBsZuFhTcEaOiGb
JWT_EXPIRES_IN=7d
DB_PATH=./data/logspace.db
UPLOADS_DIR=./public/uploads
```

### 1.2 Running the Server

```bash
# Install dependencies (Node 22+ required — uses built-in node:sqlite)
npm install

# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
```

The server logs its URL on startup:
```
✅  Seeded default categories     ← only on first run
🚀  LogSpace API    →  http://localhost:3000
📋  Health check   →  http://localhost:3000/api/health
```

### 1.3 Database Bootstrap

On first start the server automatically:
- Creates all 9 tables with indexes and foreign-key constraints
- Seeds 10 default categories: Technology, AI, Design, Science, Gaming, Politics, Business, Health, Art, Sports
- Enables WAL journal mode and foreign-key enforcement

No migration tool is needed; `CREATE TABLE IF NOT EXISTS` makes re-starts idempotent.

### 1.4 Token Blacklist Maintenance

Logged-out tokens are stored in a `token_blacklist` table and are purged automatically every hour. They are also purged opportunistically on every logout call.

---

## 2. Conventions

### 2.1 Request Format

All endpoints consume and produce **JSON**.

```
Content-Type: application/json
Accept:       application/json
```

File upload endpoints use `multipart/form-data` (handled automatically by `curl -F`).

### 2.2 Authentication

Protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <token>
```

Endpoints are marked as:
- **Required** — request is rejected with `401` without a valid token
- **Optional** — request succeeds without a token, but authenticated callers get extra fields (`is_liked`, `is_saved`, `is_following`)
- **Public** — no token ever needed

### 2.3 Response Envelope

Every response is a JSON object. Successful responses wrap data in a named key. Error responses always use the `error` key.

```jsonc
// Success
{ "post": { ... } }
{ "posts": [...], "total": 42, "limit": 20, "offset": 0 }
{ "message": "Logged out successfully" }

// Error
{ "error": "Authentication required" }
```

### 2.4 Pagination

List endpoints accept `limit` and `offset` query parameters and always return a `total` count.

| Param    | Type    | Default | Max | Description            |
|----------|---------|---------|-----|------------------------|
| `limit`  | integer | `20`    | `100` | Items per page        |
| `offset` | integer | `0`     | —   | Number of items to skip |

```bash
# Page 1: items 1-20
GET /api/posts?limit=20&offset=0

# Page 2: items 21-40
GET /api/posts?limit=20&offset=20
```

### 2.5 Enumerations

**Post types** — `type` field on all post objects:

| Value     | Description                                    |
|-----------|------------------------------------------------|
| `text`    | Plain text post, no media required             |
| `image`   | Single image post                              |
| `gallery` | Multiple images                                |
| `video`   | Video post (thumbnail recommended)             |
| `preview` | Link preview card                              |

**Sort modes** — `sort` param on `GET /api/posts`:

| Value    | Sort Logic                                                 |
|----------|------------------------------------------------------------|
| `latest` | Newest first (default)                                     |
| `hot`    | `likes_count + (replies_count × 2)` descending, then newest |
| `rising` | Most-replied first, then newest                            |
| `top`    | Most-liked first, then newest                              |

**Profile tabs** — `tab` param on `GET /api/posts` (use with `author_id`):

| Value     | Returns                                              |
|-----------|------------------------------------------------------|
| `posts`   | Top-level posts only — `parent_id IS NULL` (default) |
| `replies` | Only posts that are replies — `parent_id IS NOT NULL`|
| `media`   | Only image / gallery / video posts by this user      |

### 2.6 Hashtag Extraction

Hashtags are extracted automatically from `content` and `title` when a post is created or edited. Any `#word` token becomes a hashtag record — no manual tagging needed.

---

## 3. Data Models

### 3.1 User Object

Returned by all user-related endpoints. `password_hash` is never included in responses.

```jsonc
{
  "id":              "uuid",               // UUID v4, primary key
  "username":        "alice",             // Unique, lowercase, letters/numbers/underscores
  "name":            "Alice Johnson",     // Display name
  "email":           "alice@example.com", // Unique, lowercase (only in /me responses)
  "avatar_url":      "https://...",       // Profile picture URL (nullable)
  "banner_url":      "https://...",       // Profile header image URL (nullable)
  "bio":             "Web dev & writer",  // Short biography (default: "")
  "karma":           42,                  // Total likes received on all posts
  "followers_count": 100,                 // Cached follower count
  "following_count": 55,                  // Cached following count
  "posts_count":     18,                  // Cached total posts created
  "created_at":      "2026-01-15 09:30:00",

  // Extra fields added in specific contexts:
  "is_following":    false                // Present in GET /api/users/:username
}
```

> `email` is returned in `GET /api/users/me` but **not** in `GET /api/users/:username`.

### 3.2 Post Object

Every post-returning endpoint returns this shape.

```jsonc
{
  "id":            "uuid",
  "author_id":     "uuid",
  "parent_id":     null,              // null for top-level posts; UUID for replies
  "type":          "text",            // text | image | gallery | video | preview
  "category":      "AI",              // nullable — from the categories table
  "title":         "My First Post",   // nullable — top-level posts only
  "content":       "Hello #world",    // post body
  "media_urls":    [],                // array of strings (parsed from stored JSON)
  "thumbnail_url": null,              // nullable — used for video preview image
  "likes_count":   12,
  "replies_count": 4,
  "created_at":    "2026-01-15 10:00:00",

  // Author fields (joined from users table)
  "author_username": "alice",
  "author_name":     "Alice Johnson",
  "author_avatar":   null,

  // Computed / aggregated
  "hashtags":      ["world"],         // array of tag names extracted from content/title
  "is_liked":      false,             // true if the requesting user has liked this post
  "is_saved":      false              // true if the requesting user has saved this post
}
```

### 3.3 Category Object

```jsonc
{
  "id":         "uuid",
  "name":       "Technology",
  "post_count": 34
}
```

### 3.4 Hashtag Object

```jsonc
{
  "name":       "logspace",
  "uses_count": 7
}
```

---

## 4. Authentication

Base path: `/api/auth`

---

### `POST /api/auth/register`

Create a new user account. Returns the user profile and a signed JWT.

**Auth:** Public

**Request Body:**

| Field      | Type   | Required | Constraints                                         |
|------------|--------|----------|-----------------------------------------------------|
| `username` | string | Yes      | Letters, numbers, underscores only. Stored lowercase. |
| `name`     | string | Yes      | Display name, any characters.                       |
| `email`    | string | Yes      | Valid email. Stored lowercase.                      |
| `password` | string | Yes      | Minimum 8 characters.                               |

**Response `201`:**
```jsonc
{
  "user": {
    "id":         "2f519bc8-6ac7-47c2-9831-0f9fd8b23085",
    "username":   "alice",
    "name":       "Alice Johnson",
    "email":      "alice@example.com",
    "avatar_url": null,
    "bio":        "",
    "karma":      0,
    "created_at": "2026-01-15 09:30:00"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**

| Status | `error` value                                              | Cause                          |
|--------|------------------------------------------------------------|--------------------------------|
| 400    | `username, name, email, and password are all required`     | Missing field                  |
| 400    | `Password must be at least 8 characters`                   | Password too short             |
| 400    | `Username may only contain letters, numbers, and underscores` | Invalid username characters |
| 409    | `Username is already in use`                               | Duplicate username             |
| 409    | `Email is already in use`                                  | Duplicate email                |

**curl:**
```bash
curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice",
    "name":     "Alice Johnson",
    "email":    "alice@example.com",
    "password": "supersecret123"
  }'
```

---

### `POST /api/auth/login`

Authenticate with email and password. Returns the full user record and a JWT.

**Auth:** Public

**Request Body:**

| Field      | Type   | Required |
|------------|--------|----------|
| `email`    | string | Yes      |
| `password` | string | Yes      |

**Response `200`:**
```jsonc
{
  "user": {
    "id":              "2f519bc8-...",
    "username":        "alice",
    "name":            "Alice Johnson",
    "email":           "alice@example.com",
    "avatar_url":      null,
    "banner_url":      null,
    "bio":             "",
    "karma":           0,
    "followers_count": 0,
    "following_count": 0,
    "posts_count":     0,
    "created_at":      "2026-01-15 09:30:00"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**

| Status | `error` value                          | Cause                    |
|--------|----------------------------------------|--------------------------|
| 400    | `email and password are required`      | Missing field            |
| 401    | `Invalid credentials`                  | Wrong email or password  |

**curl:**
```bash
curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":    "alice@example.com",
    "password": "supersecret123"
  }'
```

**Capture token for subsequent requests:**
```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"supersecret123"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")

echo $TOKEN
```

---

### `POST /api/auth/logout`

Revokes the current Bearer token by adding it to the blacklist. The token cannot be used again even if it hasn't expired.

**Auth:** Required

**Request Body:** None

**Response `200`:**
```json
{ "message": "Logged out successfully" }
```

**Errors:**

| Status | `error` value                                        | Cause              |
|--------|------------------------------------------------------|--------------------|
| 401    | `Authentication required`                            | No token provided  |
| 401    | `Token has been revoked — please log in again`       | Already blacklisted |

**curl:**
```bash
curl -s -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer $TOKEN"
```

---

## 5. Posts

Base path: `/api/posts`

---

### `GET /api/posts`

Paginated list of posts with flexible filtering and sorting.

**Auth:** Optional (authenticated callers get `is_liked` / `is_saved` hydrated)

**Query Parameters:**

| Param       | Type    | Default  | Description                                              |
|-------------|---------|----------|----------------------------------------------------------|
| `sort`      | string  | `latest` | `latest` · `hot` · `rising` · `top`                     |
| `category`  | string  | —        | Filter by category name (exact match, case-sensitive)    |
| `type`      | string  | —        | Filter by post type                                      |
| `author_id` | UUID    | —        | Filter to a specific user's posts                        |
| `tab`       | string  | `posts`  | `posts` · `replies` · `media` (best used with `author_id`) |
| `limit`     | integer | `20`     | Max 100                                                  |
| `offset`    | integer | `0`      | Pagination offset                                        |

**Response `200`:**
```jsonc
{
  "posts":  [ /* Post objects */ ],
  "total":  84,
  "limit":  20,
  "offset": 0
}
```

**curl — basic feed:**
```bash
curl -s "http://localhost:3000/api/posts"
```

**curl — hot posts, AI category:**
```bash
curl -s "http://localhost:3000/api/posts?sort=hot&category=AI&limit=10"
```

**curl — image/gallery posts only:**
```bash
curl -s "http://localhost:3000/api/posts?type=image"
```

**curl — user's top-level posts (profile "Posts" tab):**
```bash
curl -s "http://localhost:3000/api/posts?author_id=USER_UUID&tab=posts"
```

**curl — user's replies (profile "Replies" tab):**
```bash
curl -s "http://localhost:3000/api/posts?author_id=USER_UUID&tab=replies"
```

**curl — user's media posts (profile "Media" tab):**
```bash
curl -s "http://localhost:3000/api/posts?author_id=USER_UUID&tab=media"
```

**curl — authenticated (gets is_liked/is_saved per post):**
```bash
curl -s "http://localhost:3000/api/posts?sort=hot" \
  -H "Authorization: Bearer $TOKEN"
```

**curl — paginated (page 3):**
```bash
curl -s "http://localhost:3000/api/posts?limit=20&offset=40"
```

---

### `GET /api/posts/:id`

Returns a single post and all its direct replies. Replies are ordered oldest-first.

**Auth:** Optional

**Path Parameters:**

| Param | Type | Description   |
|-------|------|---------------|
| `id`  | UUID | The post's ID |

**Response `200`:**
```jsonc
{
  "post":    { /* Post object — includes is_liked, is_saved */ },
  "replies": [ /* Post objects — direct children, ASC by created_at */ ]
}
```

**Errors:**

| Status | `error` value    | Cause           |
|--------|------------------|-----------------|
| 404    | `Post not found` | Invalid post ID |

**curl:**
```bash
curl -s "http://localhost:3000/api/posts/POST_UUID"
```

**curl — authenticated (hydrates is_liked/is_saved):**
```bash
curl -s "http://localhost:3000/api/posts/POST_UUID" \
  -H "Authorization: Bearer $TOKEN"
```

---

### `POST /api/posts`

Create a new post or reply. Hashtags are extracted automatically from `content` and `title`.

**Auth:** Required

**Request Body:**

| Field           | Type     | Required   | Description                                                  |
|-----------------|----------|------------|--------------------------------------------------------------|
| `type`          | string   | No         | Default `text`. One of: `text` `image` `gallery` `video` `preview` |
| `content`       | string   | Conditional| Required if `media_urls` is empty. The post body.            |
| `media_urls`    | string[] | Conditional| Required if `content` is empty. Array of media URLs.         |
| `category`      | string   | No         | Category name. Creates the category if it doesn't exist.     |
| `title`         | string   | No         | Optional title (typically for top-level posts).              |
| `thumbnail_url` | string   | No         | Thumbnail image URL (used for video posts).                  |
| `parent_id`     | UUID     | No         | Omit for a new post. Provide to reply to an existing post.   |

**Response `201`:**
```jsonc
{
  "post": { /* Full Post object with author fields and hashtags */ }
}
```

**Side effects on create:**
- `parent.replies_count` is incremented if replying
- `author.posts_count` is incremented
- `category.post_count` is incremented (category is created if new)
- All `#hashtag` tokens in `content` + `title` are upserted and linked

**Errors:**

| Status | `error` value                                          | Cause                      |
|--------|--------------------------------------------------------|----------------------------|
| 400    | `type must be one of: text, image, gallery, video, preview` | Invalid type          |
| 400    | `Post must have content or at least one media URL`     | Both content and media empty |
| 404    | `Parent post not found`                                | `parent_id` doesn't exist  |

**curl — text post:**
```bash
curl -s -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type":     "text",
    "category": "AI",
    "title":    "Thoughts on LLMs",
    "content":  "Large language models are evolving fast. #AI #MachineLearning"
  }'
```

**curl — image post:**
```bash
curl -s -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type":       "image",
    "category":   "Design",
    "content":    "New UI mockup for the dashboard #design #ui",
    "media_urls": ["http://localhost:3000/uploads/1234567890-image.png"]
  }'
```

**curl — gallery post:**
```bash
curl -s -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type":       "gallery",
    "category":   "Art",
    "content":    "My latest series #art #painting",
    "media_urls": [
      "http://localhost:3000/uploads/img1.jpg",
      "http://localhost:3000/uploads/img2.jpg",
      "http://localhost:3000/uploads/img3.jpg"
    ]
  }'
```

**curl — video post:**
```bash
curl -s -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "type":          "video",
    "content":       "Build log day 5 #devlog",
    "media_urls":    ["http://localhost:3000/uploads/build-log.mp4"],
    "thumbnail_url": "http://localhost:3000/uploads/thumbnail.jpg"
  }'
```

**curl — reply to a post:**
```bash
curl -s -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "content":   "Great insight! I totally agree.",
    "parent_id": "POST_UUID"
  }'
```

---

### `PATCH /api/posts/:id`

Edit an existing post. Only the post's author can edit. Send only the fields you want to change.

**Auth:** Required (must be post author)

**Path Parameters:**

| Param | Type | Description   |
|-------|------|---------------|
| `id`  | UUID | The post's ID |

**Request Body (all fields optional, at least one required):**

| Field           | Type     | Description                                 |
|-----------------|----------|---------------------------------------------|
| `content`       | string   | New post body. Hashtags re-extracted on update. |
| `title`         | string   | New title.                                  |
| `category`      | string   | New category.                               |
| `media_urls`    | string[] | Replaces the entire media_urls array.       |
| `thumbnail_url` | string   | New thumbnail URL.                          |

**Response `200`:**
```jsonc
{ "post": { /* Updated Post object */ } }
```

**Errors:**

| Status | `error` value                      | Cause                             |
|--------|------------------------------------|-----------------------------------|
| 400    | `No updatable fields provided`     | Empty body                        |
| 403    | `Forbidden`                        | Not the post author               |
| 404    | `Post not found`                   | Invalid post ID                   |

**curl — update content:**
```bash
curl -s -X PATCH "http://localhost:3000/api/posts/POST_UUID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "content": "Updated body text. #updated #edited"
  }'
```

**curl — update title and category:**
```bash
curl -s -X PATCH "http://localhost:3000/api/posts/POST_UUID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title":    "A Better Title",
    "category": "Technology"
  }'
```

**curl — replace media:**
```bash
curl -s -X PATCH "http://localhost:3000/api/posts/POST_UUID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "media_urls": ["http://localhost:3000/uploads/new-image.jpg"]
  }'
```

---

### `DELETE /api/posts/:id`

Permanently delete a post. Cascades to all replies, likes, and saves associated with it.

**Auth:** Required (must be post author)

**Side effects on delete:**
- `parent.replies_count` is decremented if the post was a reply
- `category.post_count` is decremented
- `author.posts_count` is decremented

**Response `200`:**
```json
{ "message": "Post deleted successfully" }
```

**Errors:**

| Status | `error` value    | Cause               |
|--------|------------------|---------------------|
| 403    | `Forbidden`      | Not the post author |
| 404    | `Post not found` | Invalid post ID     |

**curl:**
```bash
curl -s -X DELETE "http://localhost:3000/api/posts/POST_UUID" \
  -H "Authorization: Bearer $TOKEN"
```

---

### `POST /api/posts/:id/like`

Toggle the like status of a post. Calling it twice returns to the unliked state.
Updates the post's `likes_count` and the author's `karma` in real-time.

**Auth:** Required

**Request Body:** None

**Response `200`:**
```jsonc
{
  "liked":       true,   // true = now liked | false = now unliked
  "likes_count": 13      // updated count
}
```

**Errors:**

| Status | `error` value    | Cause           |
|--------|------------------|-----------------|
| 404    | `Post not found` | Invalid post ID |

**curl — toggle like:**
```bash
curl -s -X POST "http://localhost:3000/api/posts/POST_UUID/like" \
  -H "Authorization: Bearer $TOKEN"
```

---

### `POST /api/posts/:id/save`

Toggle the bookmark status of a post. Saved posts can be retrieved via `GET /api/saved`.

**Auth:** Required

**Request Body:** None

**Response `200`:**
```jsonc
{
  "saved": true   // true = now saved | false = now unsaved
}
```

**Errors:**

| Status | `error` value    | Cause           |
|--------|------------------|-----------------|
| 404    | `Post not found` | Invalid post ID |

**curl — toggle save:**
```bash
curl -s -X POST "http://localhost:3000/api/posts/POST_UUID/save" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 6. Users

Base path: `/api/users`

---

### `GET /api/users/me`

Get the full profile of the currently authenticated user. Includes `email` and all cached counts.

**Auth:** Required

**Response `200`:**
```jsonc
{
  "user": {
    "id":              "uuid",
    "username":        "alice",
    "name":            "Alice Johnson",
    "email":           "alice@example.com",    // only present in /me
    "avatar_url":      null,
    "banner_url":      null,
    "bio":             "Builder & thinker",
    "karma":           42,
    "followers_count": 100,
    "following_count": 55,
    "posts_count":     18,
    "created_at":      "2026-01-15 09:30:00"
  }
}
```

**curl:**
```bash
curl -s "http://localhost:3000/api/users/me" \
  -H "Authorization: Bearer $TOKEN"
```

---

### `PATCH /api/users/me`

Update the current user's profile fields. All fields are optional — only send what you want to change.

**Auth:** Required

**Request Body (all optional, at least one required):**

| Field        | Type   | Description                              |
|--------------|--------|------------------------------------------|
| `name`       | string | New display name.                        |
| `bio`        | string | New biography (can be empty string to clear). |
| `avatar_url` | string | URL of new profile picture.              |
| `banner_url` | string | URL of new profile banner image.         |

**Response `200`:**
```jsonc
{ "user": { /* Full updated user object (same shape as /me) */ } }
```

**Errors:**

| Status | `error` value                    | Cause      |
|--------|----------------------------------|------------|
| 400    | `No updatable fields provided`   | Empty body |

**curl — update bio and avatar:**
```bash
curl -s -X PATCH "http://localhost:3000/api/users/me" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "bio":        "API developer & open source contributor",
    "avatar_url": "http://localhost:3000/uploads/my-avatar.jpg"
  }'
```

**curl — update banner:**
```bash
curl -s -X PATCH "http://localhost:3000/api/users/me" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{ "banner_url": "http://localhost:3000/uploads/my-banner.jpg" }'
```

**curl — clear bio:**
```bash
curl -s -X PATCH "http://localhost:3000/api/users/me" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{ "bio": "" }'
```

---

### `POST /api/users/me/password`

Change the current user's password. Current password must be supplied for verification.

**Auth:** Required

**Request Body:**

| Field              | Type   | Required | Constraints             |
|--------------------|--------|----------|-------------------------|
| `current_password` | string | Yes      | Must match stored hash  |
| `new_password`     | string | Yes      | Minimum 8 characters    |

**Response `200`:**
```json
{ "message": "Password updated successfully" }
```

**Errors:**

| Status | `error` value                                       | Cause                    |
|--------|-----------------------------------------------------|--------------------------|
| 400    | `current_password and new_password are required`    | Missing field            |
| 400    | `New password must be at least 8 characters`        | New password too short   |
| 401    | `Current password is incorrect`                     | Wrong current password   |

**curl:**
```bash
curl -s -X POST "http://localhost:3000/api/users/me/password" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "current_password": "supersecret123",
    "new_password":     "mynewpassword456"
  }'
```

---

### `DELETE /api/users/me`

Permanently delete the authenticated account. Cascades to all posts, likes, saves, and follows.
Password confirmation is required as a safety gate.

**Auth:** Required

**Request Body:**

| Field      | Type   | Required | Description                 |
|------------|--------|----------|-----------------------------|
| `password` | string | Yes      | Current password to confirm |

**Response `200`:**
```json
{ "message": "Account permanently deleted" }
```

**Errors:**

| Status | `error` value                                                    | Cause              |
|--------|------------------------------------------------------------------|--------------------|
| 400    | `Password confirmation is required to delete your account`       | Missing `password` |
| 401    | `Incorrect password`                                             | Wrong password     |

**curl:**
```bash
curl -s -X DELETE "http://localhost:3000/api/users/me" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{ "password": "supersecret123" }'
```

---

### `GET /api/users/:username`

Get a user's public profile by their username handle. Does **not** expose `email`.

**Auth:** Optional (authenticated callers receive the `is_following` field)

**Path Parameters:**

| Param      | Type   | Description                               |
|------------|--------|-------------------------------------------|
| `username` | string | The user's handle (case-insensitive match)|

**Response `200`:**
```jsonc
{
  "user": {
    "id":              "uuid",
    "username":        "alice",
    "name":            "Alice Johnson",
    // email is NOT included
    "avatar_url":      null,
    "banner_url":      null,
    "bio":             "Builder & thinker",
    "karma":           42,
    "followers_count": 100,
    "following_count": 55,
    "posts_count":     18,
    "created_at":      "2026-01-15 09:30:00",
    "is_following":    false   // true if the token holder follows this user
  }
}
```

**Errors:**

| Status | `error` value     | Cause               |
|--------|-------------------|---------------------|
| 404    | `User not found`  | Username doesn't exist |

**curl — unauthenticated:**
```bash
curl -s "http://localhost:3000/api/users/alice"
```

**curl — authenticated (gets is_following):**
```bash
curl -s "http://localhost:3000/api/users/alice" \
  -H "Authorization: Bearer $TOKEN"
```

---

### `POST /api/users/:id/follow`

Toggle follow status for another user. Calling it twice unfollows. Updates `followers_count` and `following_count` in real-time.

**Auth:** Required

**Path Parameters:**

| Param | Type | Description               |
|-------|------|---------------------------|
| `id`  | UUID | The target user's UUID    |

**Response `200`:**
```jsonc
{ "following": true }    // true = now following | false = now unfollowed
```

**Errors:**

| Status | `error` value              | Cause                                  |
|--------|----------------------------|----------------------------------------|
| 400    | `Cannot follow yourself`   | `id` matches the authenticated user's ID |
| 404    | `User not found`           | Invalid user UUID                      |

**curl — toggle follow:**
```bash
curl -s -X POST "http://localhost:3000/api/users/TARGET_USER_UUID/follow" \
  -H "Authorization: Bearer $TOKEN"
```

---

### `GET /api/users/:id/followers`

List users who follow the given user. Returns newest followers first.

**Auth:** Public

**Path Parameters:**

| Param | Type | Description       |
|-------|------|-------------------|
| `id`  | UUID | The user's UUID   |

**Query Parameters:** `limit` (default 20), `offset` (default 0)

**Response `200`:**
```jsonc
{
  "followers": [
    {
      "id":              "uuid",
      "username":        "bob",
      "name":            "Bob Smith",
      "avatar_url":      null,
      "bio":             "...",
      "karma":           5,
      "followers_count": 3
    }
  ]
}
```

**curl:**
```bash
curl -s "http://localhost:3000/api/users/USER_UUID/followers"
```

**curl — paginated:**
```bash
curl -s "http://localhost:3000/api/users/USER_UUID/followers?limit=10&offset=20"
```

---

### `GET /api/users/:id/following`

List users the given user follows. Returns newest follows first.

**Auth:** Public

**Path Parameters:** same as `/followers`

**Query Parameters:** `limit` (default 20), `offset` (default 0)

**Response `200`:**
```jsonc
{
  "following": [
    {
      "id":              "uuid",
      "username":        "carol",
      "name":            "Carol White",
      "avatar_url":      null,
      "bio":             "...",
      "karma":           12,
      "followers_count": 8
    }
  ]
}
```

**curl:**
```bash
curl -s "http://localhost:3000/api/users/USER_UUID/following"
```

---

## 7. Explore & Discovery

---

### `GET /api/explore/trending`

Returns the sidebar data for the discovery page: top categories by post volume, top hashtags by usage, and up to 5 suggested users for the viewer to follow.

**Auth:** Optional (authenticated callers exclude already-followed users from suggestions)

**Response `200`:**
```jsonc
{
  "categories": [
    { "name": "AI",         "post_count": 34 },
    { "name": "Technology", "post_count": 21 }
    // ... up to 10
  ],
  "hashtags": [
    { "name": "logspace",   "uses_count": 15 },
    { "name": "ai",         "uses_count": 11 }
    // ... up to 10
  ],
  "suggested_users": [
    {
      "id":              "uuid",
      "username":        "carol",
      "name":            "Carol White",
      "avatar_url":      null,
      "bio":             "...",
      "karma":           55,
      "followers_count": 120
    }
    // ... up to 5
  ]
}
```

**curl — unauthenticated:**
```bash
curl -s "http://localhost:3000/api/explore/trending"
```

**curl — authenticated (excludes already-followed users from suggestions):**
```bash
curl -s "http://localhost:3000/api/explore/trending" \
  -H "Authorization: Bearer $TOKEN"
```

---

### `GET /api/saved`

Retrieve the authenticated user's bookmarked posts, sorted by save date (newest first).

**Auth:** Required

**Query Parameters:** `limit` (default 20, max 100), `offset` (default 0)

**Response `200`:**
```jsonc
{
  "posts":  [ /* Post objects with is_liked=true and is_saved=true */ ],
  "total":  7,
  "limit":  20,
  "offset": 0
}
```

**curl:**
```bash
curl -s "http://localhost:3000/api/saved" \
  -H "Authorization: Bearer $TOKEN"
```

**curl — paginated:**
```bash
curl -s "http://localhost:3000/api/saved?limit=10&offset=0" \
  -H "Authorization: Bearer $TOKEN"
```

---

### `POST /api/user/export`

Export all account data as a downloadable JSON file. The response is sent with a `Content-Disposition: attachment` header. Includes posts, liked posts, saved posts, followers, and following list. Password hash is never included.

**Auth:** Required

**Request Body:** None

**Response `200`:**

```
Content-Disposition: attachment; filename="logspace-export-alice.json"
Content-Type: application/json
```

```jsonc
{
  "exported_at": "2026-06-12T10:00:00.000Z",
  "user": {
    "id": "uuid", "username": "alice", "name": "Alice Johnson",
    "email": "alice@example.com", "bio": "...", "karma": 42,
    "followers_count": 100, "following_count": 55, "posts_count": 18,
    "created_at": "2026-01-15 09:30:00"
  },
  "posts": [
    { /* All posts authored by this user, media_urls parsed */ }
  ],
  "liked_posts": [
    { /* Posts the user has liked */ }
  ],
  "saved_posts": [
    { /* Posts the user has bookmarked */ }
  ],
  "following": [
    { "id": "uuid", "username": "bob", "name": "Bob Smith" }
  ],
  "followers": [
    { "id": "uuid", "username": "carol", "name": "Carol White" }
  ]
}
```

**curl — save to file:**
```bash
curl -s -X POST "http://localhost:3000/api/user/export" \
  -H "Authorization: Bearer $TOKEN" \
  -o "my-logspace-export.json"
```

**curl — pipe to pretty-print:**
```bash
curl -s -X POST "http://localhost:3000/api/user/export" \
  -H "Authorization: Bearer $TOKEN" \
  | python3 -m json.tool
```

---

## 8. Search

---

### `GET /api/search`

Global full-text search across posts, users, and hashtags. Posts match on `title`, `content`, or author `name`. Supports multi-value category and tag filters.

**Auth:** Optional (authenticated callers get `is_liked` / `is_saved` on posts)

**Query Parameters:**

| Param          | Type     | Description                                                         |
|----------------|----------|---------------------------------------------------------------------|
| `q`            | string   | Search term. Matched with SQL `LIKE %q%`. Empty string returns everything. |
| `categories[]` | string[] | Narrow results to specific categories. Repeatable param.            |
| `tags[]`       | string[] | Narrow results to posts containing specific hashtags. Repeatable.   |
| `limit`        | integer  | Default 20, max 100 (applies to posts only)                         |
| `offset`       | integer  | Default 0 (applies to posts only)                                   |

**Response `200`:**
```jsonc
{
  "posts": [ /* Post objects matching the query */ ],
  "users": [
    {
      "id":              "uuid",
      "username":        "alice",
      "name":            "Alice Johnson",
      "avatar_url":      null,
      "bio":             "...",
      "karma":           42,
      "followers_count": 100
    }
    // up to 10 users
  ],
  "tags": [
    { "name": "ai", "uses_count": 11 }
    // up to 10 tags
  ],
  "query": {
    "q":          "machine learning",
    "categories": ["AI"],
    "tags":       ["python"]
  }
}
```

**curl — simple text search:**
```bash
curl -s "http://localhost:3000/api/search?q=machine+learning"
```

**curl — search with category filter:**
```bash
curl -s "http://localhost:3000/api/search?q=model&categories[]=AI"
```

**curl — search with multiple categories:**
```bash
curl -s "http://localhost:3000/api/search?q=&categories[]=AI&categories[]=Technology"
```

**curl — search filtered by hashtag:**
```bash
curl -s "http://localhost:3000/api/search?q=tutorial&tags[]=python"
```

**curl — combined filters (category + multiple tags):**
```bash
curl -s "http://localhost:3000/api/search?q=api&categories[]=Technology&tags[]=rest&tags[]=nodejs"
```

**curl — authenticated search:**
```bash
curl -s "http://localhost:3000/api/search?q=react" \
  -H "Authorization: Bearer $TOKEN"
```

**curl — return everything (empty query):**
```bash
curl -s "http://localhost:3000/api/search?q=&limit=50"
```

---

## 9. Categories

---

### `GET /api/categories`

Returns all categories sorted by post count descending. Includes both seeded defaults and any categories created dynamically from posts.

**Auth:** Public

**Response `200`:**
```jsonc
{
  "categories": [
    { "id": "uuid", "name": "AI",         "post_count": 34 },
    { "id": "uuid", "name": "Technology", "post_count": 21 },
    { "id": "uuid", "name": "Design",     "post_count": 14 },
    { "id": "uuid", "name": "Science",    "post_count": 9  },
    // ...
  ]
}
```

**curl:**
```bash
curl -s "http://localhost:3000/api/categories"
```

---

## 10. File Upload

Base path: `/api/upload`

Uploaded files are saved to disk (the `UPLOADS_DIR` directory) and immediately served as static files from `/uploads/`. The returned URL can be used directly in `media_urls` or `thumbnail_url` when creating posts.

**Accepted types:** `jpg` `jpeg` `png` `gif` `webp` `mp4` `webm` `mov`  
**Max file size:** 50 MB per file

> For production, swap `multer.diskStorage` with `multer-s3` and an S3 bucket. The returned URL structure will change but the response shape stays the same.

---

### `POST /api/upload`

Upload a single file.

**Auth:** Required

**Request:** `multipart/form-data` with field name `file`

**Response `201`:**
```jsonc
{
  "url":      "http://localhost:3000/uploads/1718182800000-342156789.jpg",
  "filename": "1718182800000-342156789.jpg",
  "size":     204800,      // bytes
  "mimetype": "image/jpeg"
}
```

**Errors:**

| Status | `error` value                                                                         |
|--------|---------------------------------------------------------------------------------------|
| 400    | `No valid file received. Allowed: jpg, jpeg, png, gif, webp, mp4, webm, mov`          |

**curl — upload an image:**
```bash
curl -s -X POST "http://localhost:3000/api/upload" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/path/to/photo.jpg"
```

**curl — upload a video:**
```bash
curl -s -X POST "http://localhost:3000/api/upload" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/path/to/clip.mp4"
```

**curl — capture URL for use in a post:**
```bash
MEDIA_URL=$(curl -s -X POST "http://localhost:3000/api/upload" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/path/to/photo.jpg" \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['url'])")

# Now use $MEDIA_URL in a post
curl -s -X POST "http://localhost:3000/api/posts" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"type\":       \"image\",
    \"content\":    \"Fresh upload test #photo\",
    \"media_urls\": [\"$MEDIA_URL\"]
  }"
```

---

### `POST /api/upload/multiple`

Upload up to 10 files in a single request.

**Auth:** Required

**Request:** `multipart/form-data` with field name `files` (repeated per file)

**Response `201`:**
```jsonc
{
  "urls": [
    {
      "url":      "http://localhost:3000/uploads/1718182800001-111111111.jpg",
      "filename": "1718182800001-111111111.jpg",
      "size":     102400,
      "mimetype": "image/jpeg"
    },
    {
      "url":      "http://localhost:3000/uploads/1718182800002-222222222.png",
      "filename": "1718182800002-222222222.png",
      "size":     87654,
      "mimetype": "image/png"
    }
  ]
}
```

**Errors:**

| Status | `error` value                                                                         |
|--------|---------------------------------------------------------------------------------------|
| 400    | `No valid files received. Allowed: jpg, jpeg, png, gif, webp, mp4, webm, mov`         |

**curl — upload two images:**
```bash
curl -s -X POST "http://localhost:3000/api/upload/multiple" \
  -H "Authorization: Bearer $TOKEN" \
  -F "files=@/path/to/photo1.jpg" \
  -F "files=@/path/to/photo2.png"
```

**curl — capture all URLs for a gallery post:**
```bash
URLS=$(curl -s -X POST "http://localhost:3000/api/upload/multiple" \
  -H "Authorization: Bearer $TOKEN" \
  -F "files=@img1.jpg" \
  -F "files=@img2.jpg" \
  -F "files=@img3.jpg" \
  | python3 -c "import sys,json; d=json.load(sys.stdin); print(json.dumps([u['url'] for u in d['urls']]))")

curl -s -X POST "http://localhost:3000/api/posts" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"type\":       \"gallery\",
    \"content\":    \"My photo series #photography\",
    \"media_urls\": $URLS
  }"
```

---

## 11. Health Check

---

### `GET /api/health`

Confirms the server is running. Useful as a load-balancer probe or smoke test.

**Auth:** Public

**Response `200`:**
```json
{
  "status":    "ok",
  "timestamp": "2026-06-12T10:00:00.000Z"
}
```

**curl:**
```bash
curl -s "http://localhost:3000/api/health"
```

---

## 12. Error Reference

All error responses share the same envelope:

```json
{ "error": "Human-readable message describing what went wrong" }
```

### HTTP Status Codes Used

| Code | Meaning            | When Used                                                 |
|------|--------------------|-----------------------------------------------------------|
| 200  | OK                 | Successful GET, PATCH, DELETE, toggle endpoints           |
| 201  | Created            | Successful POST (register, create post, upload)           |
| 400  | Bad Request        | Validation failure, missing required fields               |
| 401  | Unauthorized       | Missing or invalid token, wrong password                  |
| 403  | Forbidden          | Authenticated but not the resource owner                  |
| 404  | Not Found          | Entity doesn't exist                                      |
| 409  | Conflict           | Duplicate username or email on register                   |
| 500  | Internal Server Error | Unhandled exception (check server logs)                |

### Common Error Messages

| `error` value                                  | Status | Route                    |
|------------------------------------------------|--------|--------------------------|
| `Authentication required`                      | 401    | Any protected route      |
| `Token has been revoked — please log in again` | 401    | Any protected route      |
| `Invalid or expired token`                     | 401    | Any protected route      |
| `Forbidden`                                    | 403    | PATCH / DELETE post      |
| `Post not found`                               | 404    | Any `/posts/:id` route   |
| `User not found`                               | 404    | Any `/users/:id` route   |
| `Parent post not found`                        | 404    | POST `/posts` with `parent_id` |
| `Cannot follow yourself`                       | 400    | POST `/users/:id/follow` |
| `No updatable fields provided`                 | 400    | PATCH routes             |
| `Post must have content or at least one media URL` | 400 | POST `/posts`           |
| `Cannot ${METHOD} ${PATH}`                     | 404    | Unknown route            |

---

## 13. Quick Reference Table

| Method | Endpoint                        | Auth     | Description                        |
|--------|---------------------------------|----------|------------------------------------|
| GET    | `/api/health`                   | Public   | Server health check                |
| POST   | `/api/auth/register`            | Public   | Create account                     |
| POST   | `/api/auth/login`               | Public   | Sign in, get token                 |
| POST   | `/api/auth/logout`              | Required | Revoke token                       |
| GET    | `/api/posts`                    | Optional | Paginated post feed                |
| GET    | `/api/posts/:id`                | Optional | Single post + replies              |
| POST   | `/api/posts`                    | Required | Create post or reply               |
| PATCH  | `/api/posts/:id`                | Required | Edit own post                      |
| DELETE | `/api/posts/:id`                | Required | Delete own post                    |
| POST   | `/api/posts/:id/like`           | Required | Toggle like                        |
| POST   | `/api/posts/:id/save`           | Required | Toggle bookmark                    |
| GET    | `/api/users/me`                 | Required | Own full profile                   |
| PATCH  | `/api/users/me`                 | Required | Update profile fields              |
| POST   | `/api/users/me/password`        | Required | Change password                    |
| DELETE | `/api/users/me`                 | Required | Delete account                     |
| GET    | `/api/users/:username`          | Optional | Public profile                     |
| POST   | `/api/users/:id/follow`         | Required | Toggle follow                      |
| GET    | `/api/users/:id/followers`      | Public   | List followers                     |
| GET    | `/api/users/:id/following`      | Public   | List following                     |
| GET    | `/api/explore/trending`         | Optional | Top categories, hashtags, users    |
| GET    | `/api/saved`                    | Required | Own saved posts                    |
| POST   | `/api/user/export`              | Required | Download full account data         |
| GET    | `/api/search`                   | Optional | Search posts, users, hashtags      |
| GET    | `/api/categories`               | Public   | All categories + stats             |
| POST   | `/api/upload`                   | Required | Upload single file                 |
| POST   | `/api/upload/multiple`          | Required | Upload up to 10 files              |
