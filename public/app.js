/**
 * Social Media Frontend - JavaScript Application
 * Demonstrates all backend API functionality
 */

const API_BASE = '';

// State
let currentUser = null;
let authToken = null;
let currentView = 'feed';

// DOM Elements
const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const navMenu = document.getElementById('nav-menu');
const userInfo = document.getElementById('user-info');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // Check for saved auth
    const savedToken = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('currentUser');
    
    if (savedToken && savedUser) {
        authToken = savedToken;
        currentUser = JSON.parse(savedUser);
        showDashboard();
    }
    
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Auth tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const tabName = tab.dataset.tab;
            document.getElementById('login-form').classList.toggle('hidden', tabName !== 'login');
            document.getElementById('register-form').classList.toggle('hidden', tabName !== 'register');
        });
    });
    
    // Login form
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        try {
            const response = await apiCall('/api/auth/login', 'POST', { username, password });
            authToken = response.token;
            currentUser = response.user;
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            // Save account for multi-account support
            if (typeof saveAccount === 'function') {
                saveAccount(currentUser, authToken);
            }
            showToast('Login successful!', 'success');
            showDashboard();
        } catch (error) {
            showToast(error.message || 'Login failed', 'error');
        }
    });
    
    // Register form
    document.getElementById('register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            username: document.getElementById('reg-username').value,
            email: document.getElementById('reg-email').value,
            full_name: document.getElementById('reg-fullname').value,
            password: document.getElementById('reg-password').value
        };
        
        try {
            const response = await apiCall('/api/auth/register', 'POST', data);
            authToken = response.token;
            currentUser = response.user;
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            // Save account for multi-account support
            if (typeof saveAccount === 'function') {
                saveAccount(currentUser, authToken);
            }
            showToast('Account created successfully!', 'success');
            showDashboard();
        } catch (error) {
            showToast(error.message || 'Registration failed', 'error');
        }
    });
    
    // Create post
    document.getElementById('create-post-btn').addEventListener('click', createPost);
    
    // Search
    document.getElementById('search-btn').addEventListener('click', searchUsers);
    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchUsers();
    });
    
    // Modal close
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('post-modal').addEventListener('click', (e) => {
        if (e.target.id === 'post-modal') closeModal();
    });
    
    // Create scheduled post
    document.getElementById('create-scheduled-btn').addEventListener('click', createScheduledPost);
}

// API Helper
async function apiCall(endpoint, method = 'GET', body = null) {
    const headers = {
        'Content-Type': 'application/json'
    };
    
    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    const options = { method, headers };
    if (body && method !== 'GET') {
        options.body = JSON.stringify(body);
    }
    
    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.error || 'API request failed');
    }
    
    return data;
}

// Show Dashboard
function showDashboard() {
    authSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');
    
    renderNavMenu();
    renderUserInfo();
    navigateTo('feed');
}

// Render Navigation Menu
function renderNavMenu() {
    const navItems = [
        { id: 'feed', icon: '📰', label: 'Feed' },
        { id: 'search', icon: '🔍', label: 'Find People' },
        { id: 'my-posts', icon: '📝', label: 'My Posts' },
        { id: 'following', icon: '👥', label: 'Following' },
        { id: 'followers', icon: '🌟', label: 'Followers' },
        { id: 'scheduled', icon: '⏰', label: 'Scheduled' },
        { id: 'profile', icon: '👤', label: 'Profile' }
    ];
    
    navMenu.innerHTML = navItems.map(item => `
        <div class="nav-item ${item.id === currentView ? 'active' : ''}" data-view="${item.id}">
            <span class="nav-item-icon">${item.icon}</span>
            <span>${item.label}</span>
        </div>
    `).join('');
    
    navMenu.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => navigateTo(item.dataset.view));
    });
}

// Render User Info
function renderUserInfo() {
    // Show user info section
    const userInfoSection = document.getElementById('user-info');
    if (userInfoSection) {
        userInfoSection.classList.remove('hidden');
    }
    
    // Render user profile
    const userProfile = document.getElementById('current-user-profile');
    if (userProfile) {
        userProfile.innerHTML = `
            <div class="user-avatar">${currentUser.full_name ? currentUser.full_name.charAt(0).toUpperCase() : 'U'}</div>
            <div class="user-details">
                <div class="user-name">${currentUser.full_name || currentUser.username}</div>
                <div class="user-username">@${currentUser.username}</div>
            </div>
        `;
    }
    
    // Attach logout button listener
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.onclick = logout;
    }
    
    // Update accounts list
    if (typeof renderAccountsList === 'function') {
        renderAccountsList();
    }
}

// Navigate to View
function navigateTo(viewId) {
    currentView = viewId;
    
    // Update nav
    navMenu.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.view === viewId);
    });
    
    // Hide all views
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    
    // Show selected view
    document.getElementById(`${viewId}-view`).classList.remove('hidden');
    
    // Load data
    switch (viewId) {
        case 'feed': loadFeed(); break;
        case 'search': break;
        case 'my-posts': loadMyPosts(); break;
        case 'following': loadFollowing(); break;
        case 'followers': loadFollowers(); break;
        case 'scheduled': loadScheduledPosts(); break;
        case 'profile': loadProfile(); break;
    }
}

// Load Feed
async function loadFeed() {
    const container = document.getElementById('feed-posts');
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    try {
        const response = await apiCall('/api/posts/feed');
        if (response.posts.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📭</div>
                    <p>Your feed is empty. Follow some users to see their posts!</p>
                </div>
            `;
        } else {
            container.innerHTML = response.posts.map(post => renderPostCard(post)).join('');
            attachPostListeners(container);
        }
    } catch (error) {
        container.innerHTML = `<div class="empty-state"><p>Failed to load feed: ${error.message}</p></div>`;
    }
}

// Load My Posts
async function loadMyPosts() {
    const container = document.getElementById('my-posts');
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    try {
        const response = await apiCall('/api/posts/my');
        if (response.posts.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <p>You haven't created any posts yet.</p>
                </div>
            `;
        } else {
            container.innerHTML = response.posts.map(post => renderPostCard(post, true)).join('');
            attachPostListeners(container);
        }
    } catch (error) {
        container.innerHTML = `<div class="empty-state"><p>Failed to load posts: ${error.message}</p></div>`;
    }
}

// Create Post
async function createPost() {
    const content = document.getElementById('post-content').value.trim();
    const mediaUrl = document.getElementById('post-media-url').value.trim();
    const commentsEnabled = document.getElementById('comments-enabled').checked;
    
    if (!content) {
        showToast('Please enter some content', 'error');
        return;
    }
    
    try {
        const data = {
            content,
            comments_enabled: commentsEnabled
        };
        if (mediaUrl) data.media_url = mediaUrl;
        
        await apiCall('/api/posts', 'POST', data);
        showToast('Post created successfully!', 'success');
        document.getElementById('post-content').value = '';
        document.getElementById('post-media-url').value = '';
        loadFeed();
    } catch (error) {
        showToast(error.message || 'Failed to create post', 'error');
    }
}

// Render Post Card
function renderPostCard(post, showActions = false) {
    const time = new Date(post.created_at).toLocaleString();
    const likeCount = parseInt(post.like_count) || 0;
    const commentCount = parseInt(post.comment_count) || 0;
    
    return `
        <div class="post-card" data-post-id="${post.id}">
            <div class="post-header">
                <div class="post-avatar">${(post.full_name || 'U').charAt(0).toUpperCase()}</div>
                <div class="post-user-info">
                    <div class="post-user-name">${post.full_name || 'Unknown'}</div>
                    <div class="post-time">@${post.username || 'user'} • ${time}</div>
                </div>
                ${showActions && post.user_id === currentUser.id ? `
                    <div class="post-actions">
                        <button class="btn btn-sm btn-danger delete-post-btn" data-post-id="${post.id}">Delete</button>
                    </div>
                ` : ''}
            </div>
            <div class="post-content">${escapeHtml(post.content)}</div>
            ${post.media_url ? `<img class="post-media" src="${post.media_url}" alt="Post media" onerror="this.style.display='none'">` : ''}
            <div class="post-stats">
                <span class="post-stat ${post.has_liked ? 'liked' : ''}" data-action="like" data-post-id="${post.id}">
                    ${post.has_liked ? '❤️' : '🤍'} ${likeCount} likes
                </span>
                <span class="post-stat" data-action="comment" data-post-id="${post.id}">
                    💬 ${commentCount} comments
                </span>
                <span class="post-stat" data-action="view" data-post-id="${post.id}">
                    👁️ View details
                </span>
            </div>
        </div>
    `;
}

// Attach Post Listeners
function attachPostListeners(container) {
    container.querySelectorAll('.post-stat[data-action="like"]').forEach(btn => {
        btn.addEventListener('click', () => toggleLike(btn.dataset.postId));
    });
    
    container.querySelectorAll('.post-stat[data-action="comment"], .post-stat[data-action="view"]').forEach(btn => {
        btn.addEventListener('click', () => openPostDetail(btn.dataset.postId));
    });
    
    container.querySelectorAll('.delete-post-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            deletePost(btn.dataset.postId);
        });
    });
}

// Toggle Like
async function toggleLike(postId) {
    try {
        const likeBtn = document.querySelector(`.post-stat[data-action="like"][data-post-id="${postId}"]`);
        const isLiked = likeBtn.classList.contains('liked');
        
        if (isLiked) {
            await apiCall(`/api/likes/${postId}`, 'DELETE');
            showToast('Like removed', 'info');
        } else {
            await apiCall(`/api/likes/${postId}`, 'POST');
            showToast('Post liked!', 'success');
        }
        
        // Refresh current view
        if (currentView === 'feed') loadFeed();
        else if (currentView === 'my-posts') loadMyPosts();
    } catch (error) {
        showToast(error.message || 'Failed to update like', 'error');
    }
}

// Delete Post
async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) return;
    
    try {
        await apiCall(`/api/posts/${postId}`, 'DELETE');
        showToast('Post deleted', 'success');
        loadMyPosts();
    } catch (error) {
        showToast(error.message || 'Failed to delete post', 'error');
    }
}

// Open Post Detail Modal
async function openPostDetail(postId) {
    const modal = document.getElementById('post-modal');
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    modal.classList.remove('hidden');
    
    try {
        const [postRes, commentsRes, likesRes] = await Promise.all([
            apiCall(`/api/posts/${postId}`),
            apiCall(`/api/comments/post/${postId}`),
            apiCall(`/api/likes/${postId}`)
        ]);
        
        const post = postRes.post;
        const comments = commentsRes.comments || [];
        const likes = likesRes.likes || [];
        
        modalBody.innerHTML = `
            <div class="post-card" style="box-shadow: none;">
                <div class="post-header">
                    <div class="post-avatar">${(post.full_name || 'U').charAt(0).toUpperCase()}</div>
                    <div class="post-user-info">
                        <div class="post-user-name">${post.full_name}</div>
                        <div class="post-time">@${post.username} • ${new Date(post.created_at).toLocaleString()}</div>
                    </div>
                </div>
                <div class="post-content">${escapeHtml(post.content)}</div>
                ${post.media_url ? `<img class="post-media" src="${post.media_url}" alt="Post media" onerror="this.style.display='none'">` : ''}
                <div class="post-stats">
                    <span class="post-stat ${post.has_liked ? 'liked' : ''}" id="modal-like-btn">
                        ${post.has_liked ? '❤️' : '🤍'} ${post.like_count || 0} likes
                    </span>
                    <span class="post-stat">💬 ${post.comment_count || 0} comments</span>
                </div>
            </div>
            
            <div class="comments-section">
                <h4>💬 Comments</h4>
                ${post.comments_enabled ? `
                    <div class="comment-form">
                        <input type="text" id="new-comment" placeholder="Write a comment...">
                        <button class="btn btn-primary btn-sm" id="add-comment-btn">Post</button>
                    </div>
                ` : '<p style="color: var(--gray); font-size: 0.875rem;">Comments are disabled for this post</p>'}
                <div id="comments-list">
                    ${comments.length === 0 ? '<p style="color: var(--gray); text-align: center; padding: 1rem;">No comments yet</p>' :
                        comments.map(c => renderComment(c)).join('')}
                </div>
            </div>
        `;
        
        // Attach comment listeners
        if (post.comments_enabled) {
            document.getElementById('add-comment-btn').addEventListener('click', () => addComment(postId));
            document.getElementById('new-comment').addEventListener('keypress', (e) => {
                if (e.key === 'Enter') addComment(postId);
            });
        }
        
        document.getElementById('modal-like-btn').addEventListener('click', async () => {
            await toggleLike(postId);
            openPostDetail(postId); // Refresh modal
        });
        
        // Delete comment buttons
        document.querySelectorAll('.delete-comment-btn').forEach(btn => {
            btn.addEventListener('click', () => deleteComment(btn.dataset.commentId, postId));
        });
    } catch (error) {
        modalBody.innerHTML = `<div class="empty-state"><p>Failed to load post: ${error.message}</p></div>`;
    }
}

// Render Comment
function renderComment(comment) {
    const isOwner = comment.user_id === currentUser.id;
    return `
        <div class="comment-item">
            <div class="comment-avatar">${(comment.full_name || 'U').charAt(0).toUpperCase()}</div>
            <div class="comment-content">
                <div class="comment-user">${comment.full_name} <span style="color: var(--gray); font-weight: 400;">@${comment.username}</span></div>
                <div class="comment-text">${escapeHtml(comment.content)}</div>
                <div class="comment-time">${new Date(comment.created_at).toLocaleString()}</div>
            </div>
            ${isOwner ? `
                <div class="comment-actions">
                    <button class="comment-action-btn delete-comment-btn" data-comment-id="${comment.id}">🗑️</button>
                </div>
            ` : ''}
        </div>
    `;
}

// Add Comment
async function addComment(postId) {
    const input = document.getElementById('new-comment');
    const content = input.value.trim();
    
    if (!content) return;
    
    try {
        await apiCall(`/api/comments/${postId}`, 'POST', { content });
        showToast('Comment added!', 'success');
        input.value = '';
        openPostDetail(postId); // Refresh
    } catch (error) {
        showToast(error.message || 'Failed to add comment', 'error');
    }
}

// Delete Comment
async function deleteComment(commentId, postId) {
    try {
        await apiCall(`/api/comments/${commentId}`, 'DELETE');
        showToast('Comment deleted', 'info');
        openPostDetail(postId); // Refresh
    } catch (error) {
        showToast(error.message || 'Failed to delete comment', 'error');
    }
}

// Close Modal
function closeModal() {
    document.getElementById('post-modal').classList.add('hidden');
}

// Search Users
async function searchUsers() {
    const query = document.getElementById('search-input').value.trim();
    if (!query) {
        showToast('Please enter a search query', 'error');
        return;
    }
    
    const container = document.getElementById('search-results');
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    try {
        const response = await apiCall(`/api/users/search?q=${encodeURIComponent(query)}`);
        if (response.users.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔍</div>
                    <p>No users found for "${query}"</p>
                </div>
            `;
        } else {
            container.innerHTML = response.users.map(user => renderUserCard(user)).join('');
            attachUserListeners(container);
        }
    } catch (error) {
        container.innerHTML = `<div class="empty-state"><p>Search failed: ${error.message}</p></div>`;
    }
}

// Load Following
async function loadFollowing() {
    const container = document.getElementById('following-list');
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    try {
        const response = await apiCall('/api/users/following');
        if (response.following.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">👥</div>
                    <p>You're not following anyone yet. Use the search to find people!</p>
                </div>
            `;
        } else {
            container.innerHTML = response.following.map(user => renderUserCard(user, true)).join('');
            attachUserListeners(container);
        }
    } catch (error) {
        container.innerHTML = `<div class="empty-state"><p>Failed to load: ${error.message}</p></div>`;
    }
}

// Load Followers
async function loadFollowers() {
    const container = document.getElementById('followers-list');
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    try {
        const response = await apiCall('/api/users/followers');
        if (response.followers.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🌟</div>
                    <p>You don't have any followers yet.</p>
                </div>
            `;
        } else {
            container.innerHTML = response.followers.map(user => renderUserCard(user)).join('');
            attachUserListeners(container);
        }
    } catch (error) {
        container.innerHTML = `<div class="empty-state"><p>Failed to load: ${error.message}</p></div>`;
    }
}

// Render User Card
function renderUserCard(user, isFollowing = false) {
    const isSelf = user.id === currentUser.id;
    return `
        <div class="user-card" data-user-id="${user.id}">
            <div class="user-card-avatar">${(user.full_name || 'U').charAt(0).toUpperCase()}</div>
            <div class="user-card-info">
                <div class="user-card-name">${user.full_name}</div>
                <div class="user-card-username">@${user.username}</div>
            </div>
            ${!isSelf ? `
                <button class="btn ${isFollowing ? 'btn-danger' : 'btn-primary'} btn-sm follow-btn" 
                        data-user-id="${user.id}" data-following="${isFollowing}">
                    ${isFollowing ? 'Unfollow' : 'Follow'}
                </button>
            ` : ''}
        </div>
    `;
}

// Attach User Listeners
function attachUserListeners(container) {
    container.querySelectorAll('.follow-btn').forEach(btn => {
        btn.addEventListener('click', () => toggleFollow(btn.dataset.userId, btn.dataset.following === 'true'));
    });
}

// Toggle Follow
async function toggleFollow(userId, isFollowing) {
    try {
        if (isFollowing) {
            await apiCall(`/api/users/unfollow/${userId}`, 'DELETE');
            showToast('Unfollowed user', 'info');
        } else {
            await apiCall(`/api/users/follow/${userId}`, 'POST');
            showToast('Now following user!', 'success');
        }
        
        // Refresh current view
        if (currentView === 'following') loadFollowing();
        else if (currentView === 'search') searchUsers();
    } catch (error) {
        showToast(error.message || 'Failed to update follow', 'error');
    }
}

// Load Scheduled Posts
async function loadScheduledPosts() {
    const container = document.getElementById('scheduled-posts');
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    // Set min datetime to now
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    document.getElementById('scheduled-time').min = now.toISOString().slice(0, 16);
    
    try {
        const response = await apiCall('/api/scheduled');
        if (response.scheduled_posts.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">⏰</div>
                    <p>No scheduled posts. Schedule one above!</p>
                </div>
            `;
        } else {
            container.innerHTML = response.scheduled_posts.map(post => `
                <div class="post-card">
                    <div class="post-header">
                        <div class="post-avatar">⏰</div>
                        <div class="post-user-info">
                            <div class="post-user-name">Scheduled Post</div>
                            <div class="post-time">Will publish: ${new Date(post.scheduled_at).toLocaleString()}</div>
                        </div>
                        <div class="post-actions">
                            <button class="btn btn-sm btn-danger delete-scheduled-btn" data-id="${post.id}">Cancel</button>
                        </div>
                    </div>
                    <div class="post-content">${escapeHtml(post.content)}</div>
                </div>
            `).join('');
            
            container.querySelectorAll('.delete-scheduled-btn').forEach(btn => {
                btn.addEventListener('click', () => deleteScheduledPost(btn.dataset.id));
            });
        }
    } catch (error) {
        container.innerHTML = `<div class="empty-state"><p>Failed to load: ${error.message}</p></div>`;
    }
}

// Create Scheduled Post
async function createScheduledPost() {
    const content = document.getElementById('scheduled-content').value.trim();
    const scheduledTime = document.getElementById('scheduled-time').value;
    
    if (!content || !scheduledTime) {
        showToast('Please enter content and select a time', 'error');
        return;
    }
    
    try {
        await apiCall('/api/scheduled', 'POST', {
            content,
            scheduled_at: new Date(scheduledTime).toISOString()
        });
        showToast('Post scheduled!', 'success');
        document.getElementById('scheduled-content').value = '';
        document.getElementById('scheduled-time').value = '';
        loadScheduledPosts();
    } catch (error) {
        showToast(error.message || 'Failed to schedule post', 'error');
    }
}

// Delete Scheduled Post
async function deleteScheduledPost(id) {
    try {
        await apiCall(`/api/scheduled/${id}`, 'DELETE');
        showToast('Scheduled post cancelled', 'info');
        loadScheduledPosts();
    } catch (error) {
        showToast(error.message || 'Failed to cancel', 'error');
    }
}

// Load Profile
async function loadProfile() {
    const container = document.getElementById('profile-card');
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    try {
        const [profileRes, statsRes] = await Promise.all([
            apiCall('/api/auth/profile'),
            apiCall(`/api/users/${currentUser.id}/stats`)
        ]);
        
        const user = profileRes.user;
        const stats = statsRes;
        
        container.innerHTML = `
            <div class="profile-header">
                <div class="profile-avatar">${user.full_name.charAt(0).toUpperCase()}</div>
                <div class="profile-details">
                    <h3>${user.full_name}</h3>
                    <div class="username">@${user.username}</div>
                    <div style="color: var(--gray); font-size: 0.875rem;">${user.email}</div>
                </div>
            </div>
            <div class="profile-stats">
                <div class="profile-stat">
                    <div class="profile-stat-value">${stats.followers}</div>
                    <div class="profile-stat-label">Followers</div>
                </div>
                <div class="profile-stat">
                    <div class="profile-stat-value">${stats.following}</div>
                    <div class="profile-stat-label">Following</div>
                </div>
            </div>
            <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border);">
                <p style="color: var(--gray); font-size: 0.875rem;">
                    Member since: ${new Date(user.created_at).toLocaleDateString()}
                </p>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `<div class="empty-state"><p>Failed to load profile: ${error.message}</p></div>`;
    }
}

// Logout
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    // Reload the page for a clean state
    location.reload();
}

// Show Toast
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// =============================================
// MULTI-ACCOUNT SUPPORT FUNCTIONS
// =============================================

// Get saved accounts from localStorage
function getSavedAccounts() {
    try {
        const accounts = localStorage.getItem('socialhub_accounts');
        return accounts ? JSON.parse(accounts) : [];
    } catch (e) {
        return [];
    }
}

// Save account to localStorage
function saveAccount(user, token) {
    try {
        const accounts = getSavedAccounts();
        const existing = accounts.findIndex(a => a.username === user.username);
        const data = { 
            id: user.id,
            username: user.username, 
            full_name: user.full_name, 
            email: user.email,
            token: token 
        };
        
        if (existing >= 0) {
            accounts[existing] = data;
        } else {
            accounts.push(data);
        }
        localStorage.setItem('socialhub_accounts', JSON.stringify(accounts));
        renderAccountsList();
    } catch (e) {
        console.error('Save account error:', e);
    }
}

// Render accounts list in sidebar
function renderAccountsList() {
    const container = document.getElementById('accounts-list');
    if (!container) return;
    
    const accounts = getSavedAccounts();
    const currentToken = localStorage.getItem('authToken');
    
    if (accounts.length === 0) {
        container.innerHTML = '<p style="padding: 12px; color: var(--text-secondary); font-size: 14px; text-align: center;">No saved accounts</p>';
        return;
    }
    
    let html = '';
    accounts.forEach(account => {
        const isActive = account.token === currentToken;
        const initial = (account.full_name || account.username || 'U')[0].toUpperCase();
        html += `
            <div class="account-item ${isActive ? 'active' : ''}" onclick="switchToAccount('${account.username}')">
                <div class="user-avatar">${initial}</div>
                <div>
                    <div class="user-name">${account.full_name || account.username}</div>
                    <div class="user-username">@${account.username}</div>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

// Toggle accounts dropdown
function toggleAccountsList() {
    const list = document.getElementById('accounts-list');
    const arrow = document.getElementById('accounts-arrow');
    if (list && arrow) {
        list.classList.toggle('expanded');
        arrow.textContent = list.classList.contains('expanded') ? '▲' : '▼';
    }
}

// Switch to different account
function switchToAccount(username) {
    const accounts = getSavedAccounts();
    const account = accounts.find(a => a.username === username);
    if (account && account.token) {
        localStorage.setItem('authToken', account.token);
        localStorage.setItem('currentUser', JSON.stringify({
            id: account.id,
            username: account.username,
            full_name: account.full_name,
            email: account.email
        }));
        location.reload();
    }
}

// Show add account modal
function showAddAccountModal() {
    const modal = document.getElementById('add-account-modal');
    if (modal) {
        modal.classList.remove('hidden');
        const uname = document.getElementById('add-username');
        const pword = document.getElementById('add-password');
        if (uname) uname.value = '';
        if (pword) pword.value = '';
    }
}

// Hide add account modal
function hideAddAccountModal() {
    const modal = document.getElementById('add-account-modal');
    if (modal) modal.classList.add('hidden');
}

// Add new account - called from modal button
async function addNewAccount() {
    console.log('addNewAccount called');  // Debug log
    
    const usernameInput = document.getElementById('add-username');
    const passwordInput = document.getElementById('add-password');
    
    if (!usernameInput || !passwordInput) {
        console.error('Could not find input elements');
        alert('Error: Could not find input fields');
        return;
    }
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    console.log('Attempting to add account:', username);  // Debug log

    if (!username || !password) {
        showToast('Please enter username and password', 'error');
        return;
    }

    try {
        showToast('Adding account...', 'info');
        
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        console.log('Response status:', res.status);  // Debug log
        
        const data = await res.json();
        console.log('Response data:', data);  // Debug log
        
        if (res.ok && data.user && data.token) {
            saveAccount(data.user, data.token);
            hideAddAccountModal();
            showToast('Account added: ' + data.user.username, 'success');
            // Re-render the accounts list
            renderAccountsList();
        } else {
            showToast(data.error || 'Invalid username or password', 'error');
        }
    } catch (err) {
        console.error('Add account failed:', err);
        showToast('Connection error. Is the server running?', 'error');
    }
}

// Quick login with demo credentials
function quickLogin(username, password) {
    const uname = document.getElementById('login-username');
    const pword = document.getElementById('login-password');
    const form = document.getElementById('login-form');
    if (uname) uname.value = username;
    if (pword) pword.value = password;
    if (form) form.dispatchEvent(new Event('submit'));
}

// Initialize multi-account on page load
(function initMultiAccount() {
    // Wait for DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMultiAccount);
        return;
    }
    
    renderAccountsList();
    
    // Save current user to accounts if logged in
    const token = localStorage.getItem('authToken');
    const userStr = localStorage.getItem('currentUser');
    if (token && userStr) {
        try {
            const user = JSON.parse(userStr);
            saveAccount(user, token);
        } catch (e) {}
    }
})();
