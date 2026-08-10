// Show an article's publish date on the article itself.
//
// The date only ever existed in the archive listing, so a reader who arrived
// from a search result or a shared link had no idea when the piece was
// written. For writing about AI that matters more than usual: a post from two
// years ago describes a different world, and nothing on the page said which
// one you were in. The footer copyright year was the only date visible, which
// is why it kept drifting out of sync and why it was never the right fix.
//
// The date is read from window.BLOG_POSTS so there is one source of truth.
// Adding a post already means adding it there for the archive; this makes that
// same entry do a second job rather than asking anybody to remember a second
// place.
(function () {
    function currentFilename() {
        var path = window.location.pathname;
        return path.substring(path.lastIndexOf('/') + 1);
    }

    function formatted(iso) {
        // Split rather than new Date(iso). "2026-08-08" parses as UTC midnight,
        // so anywhere west of Greenwich toLocaleDateString renders the 7th. A
        // date that is off by one is worse than no date at all, because it
        // looks authoritative.
        var parts = String(iso).split('-');
        if (parts.length !== 3) return null;
        var months = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        var month = months[parseInt(parts[1], 10) - 1];
        if (!month) return null;
        return month + ' ' + parseInt(parts[2], 10) + ', ' + parts[0];
    }

    function render() {
        var container = document.getElementById('blog-content');
        if (!container) return false;

        var heading = container.querySelector('h1');
        if (!heading) return false;
        if (container.querySelector('.post-date')) return true;

        var posts = window.BLOG_POSTS || [];
        var file = currentFilename();
        var post = null;
        for (var i = 0; i < posts.length; i++) {
            if (posts[i].filename === file) { post = posts[i]; break; }
        }
        // No entry, no guess. An invented date is worse than none.
        if (!post || !post.date) return true;

        var text = formatted(post.date);
        if (!text) return true;

        var el = document.createElement('p');
        el.className = 'post-date';
        el.textContent = 'Published ' + text;

        var time = document.createElement('time');
        time.setAttribute('datetime', post.date);
        time.textContent = text;
        el.textContent = 'Published ';
        el.appendChild(time);

        heading.parentNode.insertBefore(el, heading.nextSibling);
        return true;
    }

    // The markdown is fetched, so the heading does not exist at DOMContentLoaded.
    // Watch for it instead of guessing at a delay.
    function start() {
        if (render()) return;
        var container = document.getElementById('blog-content');
        if (!container) return;
        var observer = new MutationObserver(function () {
            if (render()) observer.disconnect();
        });
        observer.observe(container, { childList: true, subtree: true });
        // Stop watching eventually rather than observing forever on a page
        // where the fetch failed.
        setTimeout(function () { observer.disconnect(); }, 10000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
