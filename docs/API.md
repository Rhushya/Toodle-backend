# Social Media Backend API Documentation

Base URL: `http://localhost:3000`

## Authentication

All protected endpoints require a JWT token in the `Authorization` header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 1. Authentication Endpoints

### 1.1 Register User
Create a new user account.

**POST** `/api/auth/register`

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "full_name": "John Doe"
}
```

**Response (201 Created):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "full_name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Validation:**
- `username`: 3-30 alphanumeric characters, unique
- `email`: Valid email format, unique
- `password`: Minimum 6 characters
- `full_name`: 1-100 characters

---

### 1.2 Login
Authenticate and receive a JWT token.

**POST** `/api/auth/login`

**Request Body:**
```json
{
  "username": "johndoe",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "full_name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response (401 Unauthorized):**
```json
{
  "error": "Invalid credentials"
}
```

---

### 1.3 Get Profile
Get current user's profile.

**GET** `/api/auth/profile`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "full_name": "John Doe",
    "created_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## 2. User Endpoints

### 2.1 Search Users
Find users by name or username.

**GET** `/api/users/search?q=<search_term>&page=1&limit=20`

**Query Parameters:**
- `q` (required): Search query
- `page` (optional): Page number, default 1
- `limit` (optional): Results per page, default 20

**Response (200 OK):**
```json
{
  "users": [
    {
      "id": 2,
      "username": "janedoe",
      "email": "jane@example.com",
      "full_name": "Jane Doe",
      "created_at": "2024-01-15T11:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": false
  }
}
```

---

### 2.2 Get User Profile
Get a user's public profile with follow stats.

**GET** `/api/users/:user_id`

**Response (200 OK):**
```json
{
  "user": {
    "id": 2,
    "username": "janedoe",
    "full_name": "Jane Doe",
    "created_at": "2024-01-15T11:00:00.000Z",
    "followers": 150,
    "following": 75,
    "is_following": true
  }
}
```

---

### 2.3 Follow User
Follow another user.

**POST** `/api/users/follow/:user_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (201 Created):**
```json
{
  "message": "Successfully followed user",
  "follow": {
    "id": 1,
    "follower_id": 1,
    "following_id": 2,
    "created_at": "2024-01-15T12:00:00.000Z"
  }
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "Cannot follow yourself"
}
```

---

### 2.4 Unfollow User
Unfollow a user.

**DELETE** `/api/users/unfollow/:user_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "message": "Successfully unfollowed user"
}
```

---

### 2.5 Get Following
Get users that current user follows.

**GET** `/api/users/following?page=1&limit=20`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "following": [
    {
      "id": 2,
      "username": "janedoe",
      "full_name": "Jane Doe",
      "created_at": "2024-01-15T11:00:00.000Z",
      "followed_at": "2024-01-15T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": false
  }
}
```

---

### 2.6 Get Followers
Get current user's followers.

**GET** `/api/users/followers?page=1&limit=20`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "followers": [
    {
      "id": 3,
      "username": "bobsmith",
      "full_name": "Bob Smith",
      "created_at": "2024-01-15T11:30:00.000Z",
      "followed_at": "2024-01-15T12:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": false
  }
}
```

---

### 2.7 Get User Stats
Get follow statistics for a user.

**GET** `/api/users/:user_id/stats`

**Response (200 OK):**
```json
{
  "user_id": 2,
  "username": "janedoe",
  "full_name": "Jane Doe",
  "followers": 150,
  "following": 75,
  "is_following": true
}
```

---

## 3. Post Endpoints

### 3.1 Create Post
Create a new post.

**POST** `/api/posts`

**Headers:** `Authorization: Bearer <token>` (required)

**Request Body:**
```json
{
  "content": "Hello, this is my first post!",
  "media_url": "https://example.com/image.jpg",
  "comments_enabled": true
}
```

**Response (201 Created):**
```json
{
  "message": "Post created successfully",
  "post": {
    "id": 1,
    "user_id": 1,
    "content": "Hello, this is my first post!",
    "media_url": "https://example.com/image.jpg",
    "comments_enabled": true,
    "created_at": "2024-01-15T13:00:00.000Z"
  }
}
```

**Validation:**
- `content`: 1-1000 characters, required
- `media_url`: Valid URL, optional
- `comments_enabled`: Boolean, default true

---

### 3.2 Get Content Feed
Get personalized feed (posts from followed users + own posts).

**GET** `/api/posts/feed?page=1&limit=20`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "posts": [
    {
      "id": 5,
      "user_id": 2,
      "content": "Just posted something awesome!",
      "media_url": null,
      "comments_enabled": true,
      "is_deleted": false,
      "created_at": "2024-01-15T14:00:00.000Z",
      "updated_at": "2024-01-15T14:00:00.000Z",
      "username": "janedoe",
      "full_name": "Jane Doe",
      "like_count": "12",
      "comment_count": "3",
      "has_liked": false
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": true
  }
}
```

---

### 3.3 Get Post Details
Get a single post with engagement stats.

**GET** `/api/posts/:post_id`

**Response (200 OK):**
```json
{
  "post": {
    "id": 1,
    "user_id": 1,
    "content": "Hello, this is my first post!",
    "media_url": "https://example.com/image.jpg",
    "comments_enabled": true,
    "is_deleted": false,
    "created_at": "2024-01-15T13:00:00.000Z",
    "updated_at": "2024-01-15T13:00:00.000Z",
    "username": "johndoe",
    "full_name": "John Doe",
    "like_count": "25",
    "comment_count": "8",
    "has_liked": true
  }
}
```

---

### 3.4 Get User's Posts
Get posts by a specific user.

**GET** `/api/posts/user/:user_id?page=1&limit=20`

**Response (200 OK):**
```json
{
  "posts": [
    {
      "id": 1,
      "user_id": 1,
      "content": "Hello, this is my first post!",
      "media_url": "https://example.com/image.jpg",
      "comments_enabled": true,
      "is_deleted": false,
      "created_at": "2024-01-15T13:00:00.000Z",
      "updated_at": "2024-01-15T13:00:00.000Z",
      "username": "johndoe",
      "full_name": "John Doe"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": false
  }
}
```

---

### 3.5 Get My Posts
Get current user's posts.

**GET** `/api/posts/my?page=1&limit=20`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "posts": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": false
  }
}
```

---

### 3.6 Update Post
Update an existing post.

**PUT** `/api/posts/:post_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Request Body:**
```json
{
  "content": "Updated post content",
  "comments_enabled": false
}
```

**Response (200 OK):**
```json
{
  "message": "Post updated successfully",
  "post": {
    "id": 1,
    "user_id": 1,
    "content": "Updated post content",
    "media_url": "https://example.com/image.jpg",
    "comments_enabled": false,
    "created_at": "2024-01-15T13:00:00.000Z",
    "updated_at": "2024-01-15T15:00:00.000Z"
  }
}
```

---

### 3.7 Delete Post
Delete a post (soft delete).

**DELETE** `/api/posts/:post_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "message": "Post deleted successfully"
}
```

---

## 4. Like Endpoints

### 4.1 Like Post
Like a post.

**POST** `/api/likes/:post_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (201 Created):**
```json
{
  "message": "Post liked successfully",
  "like": {
    "id": 1,
    "user_id": 1,
    "post_id": 5,
    "created_at": "2024-01-15T15:30:00.000Z"
  }
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "Already liked this post"
}
```

---

### 4.2 Unlike Post
Remove like from a post.

**DELETE** `/api/likes/:post_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "message": "Post unliked successfully"
}
```

---

### 4.3 Get Post Likes
Get users who liked a post.

**GET** `/api/likes/:post_id?page=1&limit=20`

**Response (200 OK):**
```json
{
  "likes": [
    {
      "id": 1,
      "username": "johndoe",
      "full_name": "John Doe",
      "liked_at": "2024-01-15T15:30:00.000Z"
    }
  ],
  "total_count": 25,
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": true
  }
}
```

---

### 4.4 Get My Liked Posts
Get posts liked by current user.

**GET** `/api/likes/my?page=1&limit=20`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "posts": [
    {
      "id": 5,
      "user_id": 2,
      "content": "Post content...",
      "username": "janedoe",
      "full_name": "Jane Doe",
      "liked_at": "2024-01-15T15:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": false
  }
}
```

---

## 5. Comment Endpoints

### 5.1 Create Comment
Add a comment to a post.

**POST** `/api/comments/:post_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Request Body:**
```json
{
  "content": "Great post!"
}
```

**Response (201 Created):**
```json
{
  "message": "Comment created successfully",
  "comment": {
    "id": 1,
    "user_id": 1,
    "post_id": 5,
    "content": "Great post!",
    "created_at": "2024-01-15T16:00:00.000Z",
    "username": "johndoe",
    "full_name": "John Doe"
  }
}
```

**Error Response (403 Forbidden):**
```json
{
  "error": "Comments are disabled on this post"
}
```

**Validation:**
- `content`: 1-500 characters, required

---

### 5.2 Update Comment
Update your own comment.

**PUT** `/api/comments/:comment_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Request Body:**
```json
{
  "content": "Updated comment"
}
```

**Response (200 OK):**
```json
{
  "message": "Comment updated successfully",
  "comment": {
    "id": 1,
    "user_id": 1,
    "post_id": 5,
    "content": "Updated comment",
    "created_at": "2024-01-15T16:00:00.000Z",
    "updated_at": "2024-01-15T16:30:00.000Z"
  }
}
```

---

### 5.3 Delete Comment
Delete your own comment (soft delete).

**DELETE** `/api/comments/:comment_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "message": "Comment deleted successfully"
}
```

---

### 5.4 Get Post Comments
Get comments on a post.

**GET** `/api/comments/post/:post_id?page=1&limit=20`

**Response (200 OK):**
```json
{
  "comments": [
    {
      "id": 1,
      "user_id": 1,
      "post_id": 5,
      "content": "Great post!",
      "created_at": "2024-01-15T16:00:00.000Z",
      "updated_at": "2024-01-15T16:00:00.000Z",
      "username": "johndoe",
      "full_name": "John Doe"
    }
  ],
  "total_count": 8,
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": false
  }
}
```

---

### 5.5 Get Comment by ID
Get a single comment.

**GET** `/api/comments/:comment_id`

**Response (200 OK):**
```json
{
  "comment": {
    "id": 1,
    "user_id": 1,
    "post_id": 5,
    "content": "Great post!",
    "created_at": "2024-01-15T16:00:00.000Z",
    "updated_at": "2024-01-15T16:00:00.000Z",
    "username": "johndoe",
    "full_name": "John Doe"
  }
}
```

---

## 6. Scheduled Posts Endpoints (Bonus Feature)

### 6.1 Create Scheduled Post
Schedule a post for future publishing.

**POST** `/api/scheduled`

**Headers:** `Authorization: Bearer <token>` (required)

**Request Body:**
```json
{
  "content": "This post will be published later!",
  "media_url": "https://example.com/image.jpg",
  "comments_enabled": true,
  "scheduled_at": "2024-01-20T10:00:00.000Z"
}
```

**Response (201 Created):**
```json
{
  "message": "Post scheduled successfully",
  "scheduled_post": {
    "id": 1,
    "user_id": 1,
    "content": "This post will be published later!",
    "media_url": "https://example.com/image.jpg",
    "comments_enabled": true,
    "scheduled_at": "2024-01-20T10:00:00.000Z",
    "is_published": false,
    "created_at": "2024-01-15T17:00:00.000Z"
  }
}
```

**Validation:**
- `scheduled_at`: Must be a future date/time in ISO format

---

### 6.2 Get Scheduled Posts
Get all pending scheduled posts.

**GET** `/api/scheduled?page=1&limit=20`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "scheduled_posts": [
    {
      "id": 1,
      "user_id": 1,
      "content": "This post will be published later!",
      "media_url": "https://example.com/image.jpg",
      "comments_enabled": true,
      "scheduled_at": "2024-01-20T10:00:00.000Z",
      "is_published": false,
      "created_at": "2024-01-15T17:00:00.000Z",
      "updated_at": "2024-01-15T17:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": false
  }
}
```

---

### 6.3 Get Scheduled Post by ID
Get a specific scheduled post.

**GET** `/api/scheduled/:post_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "scheduled_post": {
    "id": 1,
    "user_id": 1,
    "content": "This post will be published later!",
    "media_url": "https://example.com/image.jpg",
    "comments_enabled": true,
    "scheduled_at": "2024-01-20T10:00:00.000Z",
    "is_published": false,
    "created_at": "2024-01-15T17:00:00.000Z",
    "updated_at": "2024-01-15T17:00:00.000Z"
  }
}
```

---

### 6.4 Update Scheduled Post
Update a scheduled post (only if not yet published).

**PUT** `/api/scheduled/:post_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Request Body:**
```json
{
  "content": "Updated scheduled content",
  "scheduled_at": "2024-01-21T12:00:00.000Z"
}
```

**Response (200 OK):**
```json
{
  "message": "Scheduled post updated successfully",
  "scheduled_post": {
    "id": 1,
    "user_id": 1,
    "content": "Updated scheduled content",
    "media_url": "https://example.com/image.jpg",
    "comments_enabled": true,
    "scheduled_at": "2024-01-21T12:00:00.000Z",
    "is_published": false,
    "created_at": "2024-01-15T17:00:00.000Z",
    "updated_at": "2024-01-15T18:00:00.000Z"
  }
}
```

---

### 6.5 Delete Scheduled Post
Delete a scheduled post (only if not yet published).

**DELETE** `/api/scheduled/:post_id`

**Headers:** `Authorization: Bearer <token>` (required)

**Response (200 OK):**
```json
{
  "message": "Scheduled post deleted successfully"
}
```

---

## 7. Health Check

### 7.1 Health Check
Check if the API is running.

**GET** `/health`

**Response (200 OK):**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T17:00:00.000Z"
}
```

---

## Error Responses

All endpoints may return the following error responses:

**400 Bad Request** - Validation error:
```json
{
  "error": "Validation failed",
  "details": ["\"username\" is required"]
}
```

**401 Unauthorized** - Missing or invalid token:
```json
{
  "error": "Access token required"
}
```

**403 Forbidden** - Invalid or expired token:
```json
{
  "error": "Invalid or expired token"
}
```

**404 Not Found** - Resource not found:
```json
{
  "error": "Post not found"
}
```

**500 Internal Server Error** - Server error:
```json
{
  "error": "Internal server error"
}
```
