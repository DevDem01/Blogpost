// Keep homepage rendering isolated from other scripts and local variables.
(function () {
    // Read shared post data and the homepage elements that will receive it.
    const posts = window.posts;
    const featuredCard = document.querySelector("[data-featured-post]");
    const postList = document.getElementById("post-list");

    // Find a post by its stable ID, used by the featured section.
    function findPost(id) {
        return posts.find(function (post) {
            return post.id === id;
        });
    }

    // Create an image consistently, including its accessible description.
    function createCoverImage(post) {
        const image = document.createElement("img");
        image.src = post.coverImage.src;
        image.alt = post.coverImage.alt;
        return image;
    }

    // Fill the featured area using the post ID declared in the homepage HTML.
    function renderFeaturedPost() {
        const post = findPost(featuredCard.dataset.featuredPost);
        if (!post) {
            throw new Error("Featured post ID was not found in posts.js.");
        }

        featuredCard.querySelector(".featured-media").appendChild(createCoverImage(post));
        featuredCard.querySelector(".path").textContent =
            "FEATURED / " + post.game.toUpperCase();
        featuredCard.querySelector(".right-header").textContent = post.title;
        featuredCard.querySelector(".quick-overview").textContent = post.summary;
        featuredCard.querySelector(".featured-button").href =
            "../Article/article.html?id=" + encodeURIComponent(post.id);
    }

    // Build one homepage card and link it to that post's article URL.
    function createPostCard(post) {
        const card = document.createElement("article");
        card.className = "game-card";

        const media = document.createElement("div");
        media.className = "game-card-media";
        media.appendChild(createCoverImage(post));

        const content = document.createElement("div");
        content.className = "game-card-content";

        const path = document.createElement("p");
        path.className = "game-card-path";
        path.textContent = post.category.toUpperCase() + " / " + post.game.toUpperCase();

        const title = document.createElement("h4");
        title.textContent = post.title;

        const summary = document.createElement("p");
        summary.textContent = post.summary;

        const link = document.createElement("a");
        link.href = "../Article/article.html?id=" + encodeURIComponent(post.id);
        link.textContent = "Read post →";

        const favoriteButton = document.createElement("button");
        favoriteButton.className = "favorite-toggle";
        favoriteButton.type = "button";
        favoriteButton.dataset.postId = post.id;
        favoriteButton.setAttribute("aria-pressed", "false");
        favoriteButton.textContent = "Sign in to save";

        content.append(path, title, summary, link, favoriteButton);
        card.append(media, content);
        return card;
    }

    // Render the featured post first, then add a card for every post record.
    renderFeaturedPost();
    posts.forEach(function (post) {
        postList.appendChild(createPostCard(post));
    });
})();
