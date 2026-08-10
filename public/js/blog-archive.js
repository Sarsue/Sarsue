document.addEventListener('DOMContentLoaded', function() {
    const blogPosts = (window.BLOG_POSTS || []).sort((a, b) => new Date(b.date) - new Date(a.date));

    function renderBlogPosts(posts, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const postsGrid = document.createElement('div');
        postsGrid.className = 'archive-grid';

        posts.forEach(post => {
            const postElement = document.createElement('article');
            postElement.className = 'archive-post';
            
            postElement.innerHTML = `
                <div class="post-content">
                    <h2><a href="blogs/${post.filename}">${post.title}</a></h2>
                    <p class="post-excerpt">${post.excerpt}</p>
                    <a href="blogs/${post.filename}" class="read-more">Read More →</a>
                </div>
            `;
            
            postsGrid.appendChild(postElement);
        });

        // Clear existing content and append new grid
        container.innerHTML = '';
        container.appendChild(postsGrid);
    }

    // Render blog posts on the archive page
    if (document.getElementById('blog-archive-container')) {
        renderBlogPosts(blogPosts, 'blog-archive-container');
    }

    // Update the blog preview on the homepage
    if (document.getElementById('blog-preview-container')) {
        const previewPosts = [...blogPosts].slice(0, 2); // Show only first 2 posts on homepage
        renderBlogPosts(previewPosts, 'blog-preview-container');
    }
});
