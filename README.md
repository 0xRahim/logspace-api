# LogSpace API

REST API for the LogSpace discussion forum platform.
Built with **Express.js · ES Modules · Node.js built-in SQLite (`node:sqlite`)**.

---

## Quick Start

```bash
cp .env.example .env        # set JWT_SECRET to a strong random string
npm install
npm run dev                 # hot-reload via node --watch
```

Requires **Node.js ≥ 22.5.0** (uses the built-in `node:sqlite` module).

---

## Environment Variables

| Variable         | Default            | Description                       |
|------------------|--------------------|-----------------------------------|
| `PORT`           | `3000`             | HTTP port                         |
| `JWT_SECRET`     | **required**       | Secret for signing JWTs           |
| `JWT_EXPIRES_IN` | `7d`               | Token lifetime                    |
| `DB_PATH`        | `./logspace.db`    | SQLite file path                  |
| `UPLOADS_DIR`    | `./uploads`        | Directory for uploaded media      |

---

## Authentication

All protected endpoints require a **Bearer token** in the `Authorization` header:

```
Authorization: Bearer <token>
```

Tokens are returned on register/login. Logout adds the token to a blacklist.

---

## API Reference

### Auth  `/api/auth`

| Method | Path        | Auth | Description                    |
|--------|-------------|------|--------------------------------|
| POST   | `/register` | —    | Create account, returns token  |
| POST   | `/login`    | —    | Sign in, returns token         |
| POST   | `/logout`   | ✓    | Revoke current token           |

**Register / Login body:**
```json
{ "username": "alice", "name": "Alice", "email": "a@b.com", "password": "secret123" }
```

---

### Posts  `/api/posts`

| Method | Path            | Auth | Description                              |
|--------|-----------------|------|------------------------------------------|
| GET    | `/`             | opt  | List posts (see query params below)      |
| GET    | `/:id`          | opt  | Single post + direct replies             |
| POST   | `/`             | ✓    | Create post or reply                     |
| PATCH  | `/:id`          | ✓    | Edit own post                            |
| DELETE | `/:id`          | ✓    | Delete own post                          |
| POST   | `/:id/like`     | ✓    | Toggle like (returns `{ liked, likes_count }`) |
| POST   | `/:id/save`     | ✓    | Toggle bookmark (returns `{ saved }`)    |

**GET `/api/posts` query params:**

| Param      | Values                          | Notes                                     |
|------------|---------------------------------|-------------------------------------------|
| `sort`     | `latest` `hot` `rising` `top`  | Default `latest`                          |
| `category` | string                          | Filter by category name                   |
| `type`     | `text` `image` `gallery` `video` `preview` | Filter by post type         |
| `author_id`| UUID                            | All posts by a specific user              |
| `tab`      | `posts` `replies` `media`       | Profile-page tabs (use with `author_id`) |
| `limit`    | 1–100                           | Default 20                                |
| `offset`   | integer                         | Default 0                                 |

**POST `/api/posts` body:**
```json
{
  "type": "text",
  "category": "AI",
  "title": "Optional title",
  "content": "Post body — #hashtags are auto-extracted",
  "media_urls": [],
  "thumbnail_url": null,
  "parent_id": null
}
```

Post response shape:
```json
{
  "id": "uuid",
  "author_id": "uuid",
  "parent_id": null,
  "type": "text",
  "category": "AI",
  "title": "...",
  "content": "...",
  "media_urls": [],
  "likes_count": 0,
  "replies_count": 0,
  "created_at": "...",
  "author_username": "alice",
  "author_name": "Alice",
  "author_avatar": null,
  "hashtags": ["logspace"],
  "is_liked": false,
  "is_saved": false
}
```

---

### Users  `/api/users`

| Method | Path                | Auth | Description                           |
|--------|---------------------|------|---------------------------------------|
| GET    | `/me`               | ✓    | Current user's full profile           |
| PATCH  | `/me`               | ✓    | Update name, bio, avatar_url, banner_url |
| POST   | `/me/password`      | ✓    | Change password                       |
| DELETE | `/me`               | ✓    | Delete account (requires password)    |
| GET    | `/:username`        | opt  | Public profile + `is_following` flag  |
| POST   | `/:id/follow`       | ✓    | Toggle follow                         |
| GET    | `/:id/followers`    | —    | Paginated follower list               |
| GET    | `/:id/following`    | —    | Paginated following list              |

---

### Explore & Discovery

| Method | Path                   | Auth | Description                                |
|--------|------------------------|------|--------------------------------------------|
| GET    | `/api/explore/trending`| opt  | Top categories, hashtags, suggested users  |
| GET    | `/api/saved`           | ✓    | Current user's bookmarked posts            |
| POST   | `/api/user/export`     | ✓    | Download full account data as JSON         |

---

### Search  `/api/search`

| Method | Path      | Auth | Description                       |
|--------|-----------|------|-----------------------------------|
| GET    | `/search` | opt  | Search posts, users, hashtags     |

Query params: `q`, `categories[]`, `tags[]`, `limit`, `offset`

Example: `GET /api/search?q=hello&categories[]=AI&tags[]=logspace`

---

### Categories  `/api/categories`

| Method | Path          | Auth | Description            |
|--------|---------------|------|------------------------|
| GET    | `/categories` | —    | All categories + stats |

---

### File Upload  `/api/upload`

| Method | Path               | Auth | Description                       |
|--------|--------------------|------|-----------------------------------|
| POST   | `/upload`          | ✓    | Single file (`file` field)        |
| POST   | `/upload/multiple` | ✓    | Up to 10 files (`files[]` field)  |

Accepted types: `jpg jpeg png gif webp mp4 webm mov` · Max size: **50 MB**

Returns `{ url, filename, size, mimetype }` — use the `url` in post `media_urls`.

---

### Health

```
GET /api/health   →  { "status": "ok", "timestamp": "..." }
```

---

## Project Structure

```
src/
├── app.js                  # Express entry point, route mounting
├── db/
│   └── index.js            # DatabaseSync setup, schema, seed
├── middleware/
│   ├── auth.js             # requireAuth / optionalAuth
│   └── errorHandler.js     # notFound + global error handler
├── lib/
│   ├── postHelpers.js      # buildPostQuery, formatPost, syncHashtags
│   └── upload.js           # Multer config
└── routes/
    ├── auth.js
    ├── posts.js
    ├── users.js
    ├── explore.js
    ├── search.js
    ├── categories.js
    └── upload.js
```

---

## Notes

- **SQLite** is single-file; WAL mode is enabled for concurrent reads.
- **Hashtags** are extracted automatically from post `content` and `title` (e.g. `#AI`).
- **Karma** increments/decrements when a post is liked/unliked.
- **Cached counts** (`likes_count`, `replies_count`, `followers_count`, etc.) are updated in-place at write time for fast reads.
- **Media storage** is local by default. For production, swap Multer's `diskStorage` with an S3 `multer-s3` storage engine and update the URL returned by `/api/upload`.
- Token blacklist is purged of expired entries hourly and on every logout.
