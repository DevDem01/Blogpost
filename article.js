// Keep article-page rendering variables out of the global scope.
(function () {
    // Select a post by the ID in the URL, defaulting to the GTA V article.
    const posts = window.posts;
    const params = new URLSearchParams(window.location.search);
    const postId = params.get("id") || "gta-v-los-santos";
    const post = posts.find(function (item) {
        return item.id === postId;
    });
    const article = document.getElementById("post-content");

    // Create a text-only element so post content is inserted as text, not HTML.
    function addTextElement(parent, tagName, text) {
        const element = document.createElement(tagName);
        element.textContent = text;
        parent.appendChild(element);
        return element;
    }

    // Show a clear message if the URL contains an unknown post ID.
    if (!post) {
        document.title = "Post not found | Game Notes";
        addTextElement(article, "h1", "Post not found");
        addTextElement(article, "p", "This post does not exist or may have moved.");
        return;
    }

    // Render the post's title, category/game, summary, and accessible cover image.
    document.title = post.title + " | Game Notes";
    addTextElement(article, "h1", post.title);

    const favoriteButton = document.createElement("button");
    favoriteButton.className = "favorite-toggle";
    favoriteButton.type = "button";
    favoriteButton.dataset.postId = post.id;
    favoriteButton.setAttribute("aria-pressed", "false");
    favoriteButton.textContent = "Sign in to save";
    article.appendChild(favoriteButton);

    const metadata = document.createElement("p");
    metadata.className = "post-metadata";
    metadata.textContent = post.category + " · " + post.game;
    article.appendChild(metadata);

    const summary = document.createElement("p");
    summary.className = "post-summary";
    summary.textContent = post.summary;
    article.appendChild(summary);

    const image = document.createElement("img");
    image.src = post.coverImage.src;
    image.alt = post.coverImage.alt;
    article.appendChild(image);

    // Build each article section and its paragraphs from the shared post data.
    post.body.forEach(function (section) {
        const sectionElement = document.createElement("section");
        addTextElement(sectionElement, "h2", section.heading);
        section.paragraphs.forEach(function (paragraph) {
            addTextElement(sectionElement, "p", paragraph);
        });
        article.appendChild(sectionElement);
    });
})();
