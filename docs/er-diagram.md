# Entity-Relationship Diagram

```mermaid
erDiagram
    USERS {
        int id PK
        varchar username UK
        varchar email UK
        varchar password_hash
        varchar full_name
        boolean is_deleted
        timestamp created_at
        timestamp updated_at
    }

    POSTS {
        int id PK
        int user_id FK
        text content
        text media_url
        boolean comments_enabled
        boolean is_deleted
        timestamp created_at
        timestamp updated_at
    }

    FOLLOWS {
        int id PK
        int follower_id FK
        int following_id FK
        timestamp created_at
    }

    LIKES {
        int id PK
        int user_id FK
        int post_id FK
        timestamp created_at
    }

    COMMENTS {
        int id PK
        int user_id FK
        int post_id FK
        text content
        boolean is_deleted
        timestamp created_at
        timestamp updated_at
    }

    SCHEDULED_POSTS {
        int id PK
        int user_id FK
        text content
        text media_url
        boolean comments_enabled
        timestamp scheduled_at
        boolean is_published
        timestamp created_at
        timestamp updated_at
    }

    USERS ||--o{ POSTS : creates
    USERS ||--o{ FOLLOWS : "follows (as follower)"
    USERS ||--o{ FOLLOWS : "followed by (as following)"
    USERS ||--o{ LIKES : gives
    USERS ||--o{ COMMENTS : writes
    USERS ||--o{ SCHEDULED_POSTS : schedules
    POSTS ||--o{ LIKES : receives
    POSTS ||--o{ COMMENTS : has
```

## Table Descriptions

### Users
The main user table storing account information.
- `id`: Primary key, auto-incrementing
- `username`: Unique identifier for login (3-30 alphanumeric characters)
- `email`: Unique email address
- `password_hash`: Bcrypt-hashed password
- `full_name`: Display name (1-100 characters)
- `is_deleted`: Soft delete flag
- `created_at`, `updated_at`: Timestamps

### Posts
Content created by users.
- `user_id`: Foreign key to Users
- `content`: Post text (1-1000 characters)
- `media_url`: Optional URL to media attachment
- `comments_enabled`: Whether comments are allowed
- `is_deleted`: Soft delete flag

### Follows
User-to-user relationship for following.
- `follower_id`: User who is following
- `following_id`: User being followed
- Unique constraint prevents duplicate follows
- Check constraint prevents self-follow

### Likes
Post likes from users.
- `user_id`: User who liked
- `post_id`: Post that was liked
- Unique constraint ensures one like per user per post

### Comments
Comments on posts.
- `user_id`: Comment author
- `post_id`: Post being commented on
- `content`: Comment text (1-500 characters)
- `is_deleted`: Soft delete flag

### Scheduled Posts
Posts scheduled for future publishing.
- `scheduled_at`: When the post should be published
- `is_published`: Whether the post has been published
- When published, creates a new entry in Posts table

## Relationships

1. **Users → Posts**: One-to-many (a user can create many posts)
2. **Users → Follows**: Many-to-many (users can follow each other)
3. **Users → Likes**: One-to-many (a user can like many posts)
4. **Posts → Likes**: One-to-many (a post can have many likes)
5. **Users → Comments**: One-to-many (a user can write many comments)
6. **Posts → Comments**: One-to-many (a post can have many comments)
7. **Users → Scheduled Posts**: One-to-many (a user can schedule many posts)

## Indexes

Performance indexes are created on:
- `posts.user_id` - Faster lookup of user's posts
- `posts.created_at DESC` - Faster feed ordering
- `follows.follower_id` - Faster lookup of who a user follows
- `follows.following_id` - Faster lookup of user's followers
- `likes.post_id` - Faster like count queries
- `likes.user_id` - Faster check if user liked a post
- `comments.post_id` - Faster comment retrieval
- `comments.user_id` - Faster lookup of user's comments
- `scheduled_posts.scheduled_at` - Faster due post lookup (partial index where is_published = FALSE)
- `users.username` - Faster user search
- `users.full_name` - Faster user search by name
