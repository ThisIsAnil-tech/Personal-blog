// Blog Management Functions
class BlogManager {
    constructor() {
        this.storage = storage;
        this.currentEditingPost = null;
    }

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Create new post
    createPost(title, content, tags = '') {
        const post = {
            id: this.generateId(),
            title: title.trim(),
            content: content.trim(),
            tags: this.parseTags(tags),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (this.storage.addPost(post)) {
            this.displayPosts();
            this.clearForm();
            this.showNotification('Post published successfully!', 'success');
            return true;
        } else {
            this.showNotification('Error publishing post. Please try again.', 'error');
            return false;
        }
    }

    // Update existing post
    updatePost(postId, title, content, tags = '') {
        const post = {
            id: postId,
            title: title.trim(),
            content: content.trim(),
            tags: this.parseTags(tags),
            createdAt: this.storage.getPostById(postId).createdAt,
            updatedAt: new Date().toISOString()
        };

        if (this.storage.updatePost(post)) {
            this.displayPosts();
            this.clearForm();
            this.closeModal();
            this.showNotification('Post updated successfully!', 'success');
            return true;
        } else {
            this.showNotification('Error updating post. Please try again.', 'error');
            return false;
        }
    }

    // Delete post
    deletePost(postId) {
        if (confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
            if (this.storage.deletePost(postId)) {
                this.displayPosts();
                this.closeModal();
                this.showNotification('Post deleted successfully!', 'success');
            } else {
                this.showNotification('Error deleting post. Please try again.', 'error');
            }
        }
    }

    // Parse tags from string
    parseTags(tagString) {
        return tagString.split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0)
            .map(tag => tag.toLowerCase());
    }

    // Display all posts
    displayPosts(posts = null) {
        const postsToDisplay = posts || this.storage.getPosts();
        const container = document.getElementById('postsContainer');
        
        if (postsToDisplay.length === 0) {
            container.innerHTML = `
                <div class="no-posts">
                    <p>No posts found. Start by writing your first post!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = postsToDisplay.map(post => `
            <div class="post-card" onclick="blog.openPost('${post.id}')">
                <h3 class="post-title">${this.escapeHtml(post.title)}</h3>
                <p class="post-excerpt">${this.getExcerpt(post.content)}</p>
                <div class="post-meta">
                    <span>${this.formatDate(post.createdAt)}</span>
                    <span>${this.getReadTime(post.content)} min read</span>
                </div>
                ${post.tags.length > 0 ? `
                    <div class="post-tags">
                        ${post.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    // Open post in modal
    openPost(postId) {
        const post = this.storage.getPostById(postId);
        if (!post) return;

        const modalContent = document.getElementById('modalContent');
        modalContent.innerHTML = `
            <h2>${this.escapeHtml(post.title)}</h2>
            <div class="post-meta">
                <span>Created: ${this.formatDate(post.createdAt)}</span>
                <span>Updated: ${this.formatDate(post.updatedAt)}</span>
                <span>${this.getReadTime(post.content)} min read</span>
            </div>
            ${post.tags.length > 0 ? `
                <div class="post-tags">
                    ${post.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                </div>
            ` : ''}
            <div class="modal-post-content">${this.formatContent(post.content)}</div>
            <div class="modal-actions">
                <button onclick="blog.editPost('${post.id}')" class="btn-primary">Edit</button>
                <button onclick="blog.deletePost('${post.id}')" class="btn-danger">Delete</button>
            </div>
        `;

        this.openModal();
    }

    // Edit post - load into form
    editPost(postId) {
        const post = this.storage.getPostById(postId);
        if (!post) return;

        this.currentEditingPost = postId;
        
        document.getElementById('postTitle').value = post.title;
        document.getElementById('postContent').value = post.content;
        document.getElementById('postTags').value = post.tags.join(', ');
        
        document.querySelector('#create h2').textContent = 'Edit Post';
        document.querySelector('#postForm button[type="submit"]').textContent = 'Update Post';
        
        this.showSection('create');
        this.closeModal();
    }

    // Search posts
    searchPosts() {
        const query = document.getElementById('searchInput').value;
        const results = this.storage.searchPosts(query);
        this.displayPosts(results);
    }

    // Get excerpt from content
    getExcerpt(content, length = 150) {
        const plainText = content.replace(/<[^>]*>/g, '');
        return plainText.length > length ? 
            plainText.substring(0, length) + '...' : 
            plainText;
    }

    // Format content for display (basic markdown support)
    formatContent(content) {
        return content
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>');
    }

    // Calculate read time
    getReadTime(content) {
        const wordsPerMinute = 200;
        const wordCount = content.split(/\s+/).length;
        return Math.ceil(wordCount / wordsPerMinute);
    }

    // Format date
    formatDate(dateString) {
        const options = { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            border-radius: 4px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            z-index: 1002;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Modal functions
    openModal() {
        document.getElementById('postModal').style.display = 'block';
    }

    closeModal() {
        document.getElementById('postModal').style.display = 'none';
        this.currentEditingPost = null;
    }

    // Form functions
    clearForm() {
        document.getElementById('postForm').reset();
        document.querySelector('#create h2').textContent = 'Write New Post';
        document.querySelector('#postForm button[type="submit"]').textContent = 'Publish Post';
        this.currentEditingPost = null;
    }

    // Navigation
    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Show target section
        document.getElementById(sectionId).classList.add('active');
        
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[href="#${sectionId}"]`).classList.add('active');
    }
}

// Create global blog instance
const blog = new BlogManager();