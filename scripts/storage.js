// Local Storage Management
class StorageManager {
    constructor() {
        this.postsKey = 'blogPosts';
        this.initializeStorage();
    }

    initializeStorage() {
        if (!localStorage.getItem(this.postsKey)) {
            localStorage.setItem(this.postsKey, JSON.stringify([]));
        }
    }

    // Get all posts
    getPosts() {
        try {
            return JSON.parse(localStorage.getItem(this.postsKey)) || [];
        } catch (error) {
            console.error('Error reading posts from storage:', error);
            return [];
        }
    }

    // Save all posts
    savePosts(posts) {
        try {
            localStorage.setItem(this.postsKey, JSON.stringify(posts));
            return true;
        } catch (error) {
            console.error('Error saving posts to storage:', error);
            return false;
        }
    }

    // Add new post
    addPost(post) {
        const posts = this.getPosts();
        posts.unshift(post); // Add to beginning for newest first
        return this.savePosts(posts);
    }

    // Update post
    updatePost(updatedPost) {
        const posts = this.getPosts();
        const index = posts.findIndex(post => post.id === updatedPost.id);
        
        if (index !== -1) {
            posts[index] = updatedPost;
            return this.savePosts(posts);
        }
        return false;
    }

    // Delete post
    deletePost(postId) {
        const posts = this.getPosts();
        const filteredPosts = posts.filter(post => post.id !== postId);
        return this.savePosts(filteredPosts);
    }

    // Get post by ID
    getPostById(postId) {
        const posts = this.getPosts();
        return posts.find(post => post.id === postId);
    }

    // Search posts
    searchPosts(query) {
        const posts = this.getPosts();
        if (!query.trim()) return posts;

        const searchTerm = query.toLowerCase();
        return posts.filter(post => 
            post.title.toLowerCase().includes(searchTerm) ||
            post.content.toLowerCase().includes(searchTerm) ||
            post.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
    }
}

// Create global storage instance
const storage = new StorageManager();