# 🌐 SocialHub - Social Media Backend API

A fully-featured social media backend API built with Node.js, Express, and MySQL. This project demonstrates a complete backend implementation with authentication, user relationships, posts, likes, comments, and scheduled posts.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set up database
npm run setup-db

# Seed sample data (6 users, 15+ posts, follows, likes, comments)
npm run seed:data

# Start the server
npm run dev
```

**Server URL:** http://localhost:3000

---

## 🔐 Demo Credentials

| Username | Password | Description |
|----------|----------|-------------|
| `admin` | `admin123` | Administrator account |
| `john` | `john123` | John Doe - Active poster |
| `jane` | `jane123` | Jane Smith - Tech blogger |
| `alex` | `alex123` | Alex Johnson - Photographer |
| `sarah` | `sarah123` | Sarah Williams - Food lover |
| `demo` | `demo123` | Demo account for testing |

---

## ✨ Features

### Core Features
- ✅ **JWT Authentication** - Secure login/register with token-based auth
- ✅ **User Search** - Find users by name or username
- ✅ **Follow System** - Follow/unfollow users
- ✅ **Posts** - Create, read, update, delete posts with media
- ✅ **Likes** - Like/unlike posts
- ✅ **Comments** - Full CRUD for comments
- ✅ **Personalized Feed** - Posts from users you follow

### Bonus Features
- ✅ **Scheduled Posts** - Schedule posts for future publishing
- ✅ **Multi-Account Support** - Switch between accounts in the UI
- ✅ **Twitter-like UI** - Modern dark theme frontend demo

---

## � API Endpoints

### Authentication

```bash
# Register a new user
POST /api/auth/register
{
  "username": "newuser",
  "email": "user@example.com",
  "password": "password123",
  "full_name": "New User"
}

# Login
POST /api/auth/login
{
  "username": "admin",
  "password": "admin123"
}
# Returns: { token, user }

# Get current user profile
GET /api/auth/profile
# Headers: Authorization: Bearer <token>
```

### Users

```bash
# Search users
GET /api/users/search?q=john
# Returns: { users: [...] }

# Follow a user
POST /api/users/follow/:userId
# Headers: Authorization: Bearer <token>

# Unfollow a user
DELETE /api/users/unfollow/:userId
# Headers: Authorization: Bearer <token>

# Get users you're following
GET /api/users/following
# Returns: { following: [...] }

# Get your followers
GET /api/users/followers
# Returns: { followers: [...] }

# Get user stats
GET /api/users/:userId/stats
# Returns: { followers: 5, following: 3 }
```

### Posts

```bash
# Create a post
POST /api/posts
{
  "content": "Hello world!",
  "media_url": "https://example.com/image.jpg",  // optional
  "comments_enabled": true
}

# Get your feed (posts from people you follow)
GET /api/posts/feed?page=1&limit=20
# Returns: { posts: [...], pagination: {...} }

# Get your own posts
GET /api/posts/my
# Returns: { posts: [...] }

# Get a specific post
GET /api/posts/:postId
# Returns: { post: {...} }

# Update a post
PUT /api/posts/:postId
{
  "content": "Updated content"
}

# Delete a post
DELETE /api/posts/:postId
```

### Likes

```bash
# Like a post
POST /api/likes/:postId

# Unlike a post
DELETE /api/likes/:postId

# Get likes for a post
GET /api/likes/:postId
# Returns: { likes: [...], count: 5 }
```

### Comments

```bash
# Add a comment
POST /api/comments/:postId
{
  "content": "Great post!"
}

# Get comments for a post
GET /api/comments/post/:postId
# Returns: { comments: [...] }

# Update a comment
PUT /api/comments/:commentId
{
  "content": "Updated comment"
}

# Delete a comment
DELETE /api/comments/:commentId
```

### Scheduled Posts

```bash
# Create a scheduled post
POST /api/scheduled
{
  "content": "This will be posted later",
  "scheduled_at": "2024-12-31T12:00:00Z"
}

# Get your scheduled posts
GET /api/scheduled
# Returns: { scheduled_posts: [...] }

# Update a scheduled post
PUT /api/scheduled/:id
{
  "content": "Updated content",
  "scheduled_at": "2024-12-31T15:00:00Z"
}

# Delete a scheduled post
DELETE /api/scheduled/:id
```

---

## 🧪 Testing the API

### Using cURL

```bash
# Login and get token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' | jq -r '.token')

# Get your feed
curl -X GET http://localhost:3000/api/posts/feed \
  -H "Authorization: Bearer $TOKEN"

# Create a post
curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content":"Hello from API!"}'

# Search users
curl -X GET "http://localhost:3000/api/users/search?q=john" \
  -H "Authorization: Bearer $TOKEN"

# Follow a user (replace 2 with actual user ID)
curl -X POST http://localhost:3000/api/users/follow/2 \
  -H "Authorization: Bearer $TOKEN"

# Like a post (replace 1 with actual post ID)
curl -X POST http://localhost:3000/api/likes/1 \
  -H "Authorization: Bearer $TOKEN"
```

### Using the Web UI

1. Open http://localhost:3000 in your browser
2. Login with any demo credentials (e.g., admin/admin123)
3. Explore the feed, create posts, follow users, like and comment

---

## 📁 Project Structure

```
social media backend/
├── src/
│   ├── app.js              # Express app configuration
│   ├── controllers/        # Route handlers
│   │   ├── auth.js         # Authentication logic
│   │   ├── posts.js        # Post CRUD operations
│   │   ├── users.js        # User operations & follows
│   │   ├── likes.js        # Like/unlike logic
│   │   ├── comments.js     # Comment CRUD
│   │   └── scheduled.js    # Scheduled posts
│   ├── models/             # Database models
│   │   ├── user.js
│   │   ├── post.js
│   │   ├── follow.js
│   │   ├── like.js
│   │   ├── comment.js
│   │   └── scheduled.js
│   ├── routes/             # API route definitions
│   ├── middleware/         # Auth & validation middleware
│   └── utils/              # Database, JWT, validation helpers
├── public/                 # Frontend demo files
├── scripts/                # Setup & seed scripts
├── sql/                    # Database schema
└── docs/                   # ER diagram & documentation
```

---

## �️ Database Schema

The application uses MySQL with the following tables:

- **users** - User accounts (id, username, email, password, full_name)
- **posts** - User posts (id, user_id, content, media_url, comments_enabled)
- **follows** - Follow relationships (follower_id, following_id)
- **likes** - Post likes (user_id, post_id)
- **comments** - Post comments (id, user_id, post_id, content)
- **scheduled_posts** - Future posts (id, user_id, content, scheduled_at)

See `docs/er-diagram.md` for the full ER diagram.

---

## � Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=social_media_db
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your_super_secret_jwt_key_here
```

---

## 🚢 Deployment

### Production Build

```bash
# Set NODE_ENV to production
export NODE_ENV=production

# Start with PM2
npm install -g pm2
pm2 start src/app.js --name "socialhub-api"
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["node", "src/app.js"]
```

---

## 📝 Sample Data

After running `npm run seed:data`, the database contains:

- **6 Users** with profile information
- **15+ Posts** with various content types
- **Follow relationships** between users
- **30+ Likes** across posts
- **20+ Comments** with conversations
- **3 Scheduled Posts** for future publishing

---

## 🛠️ Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start production server |
| `npm run dev` | Start with nodemon (auto-reload) |
| `npm run setup-db` | Create database and tables |
| `npm run seed:admin` | Create admin user |
| `npm run seed:data` | Seed all sample data |

---

## 📄 License

MIT License - Feel free to use this project for learning or building!

---

Built with ❤️ using Node.js, Express, and MySQL
