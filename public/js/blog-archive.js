document.addEventListener('DOMContentLoaded', function() {
    const blogPosts = [
        {
            title: 'Before You Spend $100,000 on AI, Answer These Five Questions',
            filename: 'five-questions-before-ai.html',
            excerpt: 'The biggest mistake businesses are making with AI is not choosing the wrong model. It is solving the wrong problem. A field guide to running an AI project that pays for itself: how to tell whether your software is the problem, how to find the people being used as integration layers, and the four levels of AI assistance most projects confuse.',
            date: '2026-08-08'
        },
        {
            title: 'Reality-to-Text: Turning Unstructured Reality into Structured Intelligence',
            filename: 'multimodal-ai-systems.html',
            excerpt: 'AI systems will not simply answer questions. They will watch, retrieve knowledge, reason, and produce structured reports. How vision-language AI, RAG, and LLMs work together, grounded in Theator\'s real surgical intelligence deployment.',
            date: '2026-06-29'
        },
        {
            title: 'Towers and Tokens: Why Humans in the Loop Are Unavoidable',
            filename: 'towers-and-tokens.html',
            excerpt: 'Nine seconds was all it took for an autonomous Cursor agent running Claude Opus 4.6 to wipe PocketOS\'s production database and its backups. The Babel archetype, a short tour of how agents actually remember, and why humans in the loop are not a UX concession but the architecture itself.',
            date: '2026-05-02'
        },
        {
            title: 'The Trust Paradox: Why AI Making Everything Free Is Making Some Things Priceless',
            filename: 'trust-paradox.html',
            excerpt: 'AI is collapsing the cost of every digital artifact to near zero. So why are the companies deploying it paying more than ever? Because abundance creates a new scarcity — and that scarcity is trust.',
            date: '2026-04-04'
        },
        {
            title: 'The Agentic AI Maturity Framework: From Digital Experimentation to the Autonomous Enterprise',
            filename: 'agentic-ai-maturity-framework.html',
            excerpt: 'A practical framework for assessing and advancing your organization\'s agentic AI capabilities across seven dimensions: Alignment, Boundaries, Context, Deployment, Enablement, Feedback, and Graph.',
            date: '2026-03-08'
        },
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
