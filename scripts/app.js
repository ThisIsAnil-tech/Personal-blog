// Main Application Initialization
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Initialize event listeners
    setupEventListeners();
    
    // Load initial posts
    blog.displayPosts();
    
    // Check URL hash for section
    const hash = window.location.hash.substring(1);
    if (hash && document.getElementById(hash)) {
        blog.showSection(hash);
    }
}

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('href').substring(1);
            blog.showSection(sectionId);
            window.location.hash = sectionId;
        });
    });

    // Post form submission
    document.getElementById('postForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('postTitle').value;
        const content = document.getElementById('postContent').value;
        const tags = document.getElementById('postTags').value;

        if (!title.trim() || !content.trim()) {
            blog.showNotification('Please fill in both title and content.', 'error');
            return;
        }

        if (blog.currentEditingPost) {
            blog.updatePost(blog.currentEditingPost, title, content, tags);
        } else {
            blog.createPost(title, content, tags);
        }
    });

    // Search functionality
    document.getElementById('searchInput').addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            blog.searchPosts();
        }
    });

    // Modal close
    document.querySelector('.close').addEventListener('click', function() {
        blog.closeModal();
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('postModal');
        if (e.target === modal) {
            blog.closeModal();
        }
    });

    // Handle browser back/forward buttons
    window.addEventListener('hashchange', function() {
        const hash = window.location.hash.substring(1);
        if (hash && document.getElementById(hash)) {
            blog.showSection(hash);
        }
    });
}

// Global functions for HTML onclick attributes
function searchPosts() {
    blog.searchPosts();
}

function clearForm() {
    blog.clearForm();
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .notification {
        animation: slideIn 0.3s ease;
    }
`;
document.head.appendChild(style);