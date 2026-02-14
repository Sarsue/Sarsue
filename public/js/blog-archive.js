document.addEventListener('DOMContentLoaded', function() {
    const blogPosts = [
        {
            title: 'Bitcoin and the Agentic Economy: The Foundation of Future Work and Exponential Economic Growth',
            filename: 'bitcoin-and-the-agentic-economy.html',
            excerpt: 'Why autonomous AI agents need a permissionless monetary layer, and why Bitcoin + Lightning are the settlement and transaction rails for machine-native commerce.',
            date: '2026-02-14'
        },
        {
            title: 'Case Study of Autonomous vs Human-in-the-Loop Development',
            filename: 'autonomous-vs-human-loop.html',
            excerpt: 'A comprehensive case study exploring the trade-offs between autonomous AI agents and human oversight in software development, based on real-world experience with Windsurf and Syntext.',
            date: '2025-09-15'
        },
        {
            title: 'Navigating the New Frontier: Securing Autonomous AI in a High-Risk Landscape',
            filename: 'securing-autonomous-ai.html',
            excerpt: 'Exploring the critical security challenges and defense strategies for autonomous AI systems in enterprise environments',
            date: '2025-09-08'
        },
        {
            title: 'The Anatomy of a Successful AI Pilot',
            filename: 'anatomy-of-successful-ai-pilot.html',
            excerpt: 'Learn the common pitfalls of AI pilots and a proven 3-step framework for success.',
            date: '2025-08-10'
        },
        {
            title: 'Sentient Silicon: A Biological Lens',
            filename: 'sentient-silicon.html',
            excerpt: 'Examining AI through the lens of biological intelligence.',
            date: '2025-04-15'
        },
        {
            title: 'LLMs and Consciousness',
            filename: 'llm-and-consciousness.html',
            excerpt: 'Exploring the relationship between language models and consciousness.',
            date: '2025-03-20'
        },
        {
            title: 'The Extreme Playbook for AI',
            filename: 'extreme-playbook-ai.html',
            excerpt: 'Pushing the boundaries of what\'s possible with artificial intelligence.',
            date: '2025-02-15'
        },
        {
            title: 'Delivering AI: Why AI Alone Won\'t Lead the Future',
            filename: 'delivering-ai.html',
            excerpt: 'Exploring the limitations and future of AI implementation.',
            date: '2025-01-10'
        },
        {
            title: 'Getting Started with AI',
            filename: 'getting-started.html',
            excerpt: 'Learn the fundamentals of building AI-powered products.',
            date: '2024-12-01'
        }
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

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
