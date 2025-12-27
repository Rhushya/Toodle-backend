# SocialHub Backend - Demo Guide

## Quick Start

```powershell
# Kill any existing server first
taskkill /F /IM node.exe

# Install and setup
npm install
npm run setup:db
npm run seed:data

# Start server
npm run dev
```

Server URL: http://localhost:3000

---

## Demo Credentials

| Username | Password |
|----------|----------|
| admin | admin123 |
| john | john123 |
| jane | jane123 |

---

## API Demo Commands

Open a NEW PowerShell terminal and run these commands:

### Step 1: Login and Save Token

Run this first to login and save token to a variable:

```powershell
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"username":"admin","password":"admin123"}'
$TOKEN = $response.token
Write-Host "Logged in as admin. Token saved."
```

---

### Step 2: Get Profile

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/auth/profile" -Method GET -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 3: Create a Post

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/posts" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $TOKEN"} -Body '{"content":"Hello from the API demo!"}'
```

---

### Step 4: Get My Feed

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/feed" -Method GET -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 5: Get My Posts

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/posts/my" -Method GET -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 6: Search Users

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/users/search?q=john" -Method GET -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 7: Follow User (john = ID 2)

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/users/follow/2" -Method POST -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 8: Get Following List

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/users/following" -Method GET -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 9: Get Followers

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/users/followers" -Method GET -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 10: Unfollow User

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/users/unfollow/2" -Method DELETE -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 11: Like a Post (Post ID 1)

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/likes/1" -Method POST -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 12: Get Post Likes

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/likes/1" -Method GET -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 13: Unlike a Post

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/likes/1" -Method DELETE -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 14: Add Comment

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/comments/1" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $TOKEN"} -Body '{"content":"Great post!"}'
```

---

### Step 15: Get Comments

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/comments/post/1" -Method GET -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 16: Create Scheduled Post

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/scheduled" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $TOKEN"} -Body '{"content":"Scheduled post","scheduled_at":"2025-12-31T12:00:00Z"}'
```

---

### Step 17: Get Scheduled Posts

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/scheduled" -Method GET -Headers @{Authorization="Bearer $TOKEN"}
```

---

### Step 18: Register New User

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"username":"newuser","email":"new@test.com","password":"new123","full_name":"New User"}'
```

---

## Web UI Demo

1. Open http://localhost:3000 in browser
2. Login with admin / admin123
3. Create posts, like, comment, follow users

---

## Features Implemented

Core Features:
- JWT Authentication (Login/Register)
- User Search
- Follow/Unfollow System
- Create/Read/Update/Delete Posts
- Like/Unlike Posts
- Comment System
- Personalized Feed

Bonus Features:
- Scheduled Posts
- Multi-Account Support
