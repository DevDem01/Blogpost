import { isSupabaseConfigured, supabase } from "./supabase-client.js";
import { mapAuthoredPost } from "./post-utils.js";

const posts = window.posts;
const featuredCard = document.querySelector("[data-featured-post]");
const postList = document.getElementById("post-list");
const postFilters = document.querySelectorAll("[data-post-filter]");
const postsStatus = document.querySelector("[data-posts-status]");
const postIds = new Set();
let selectedCategory = "all";

function findPost(id) {
    return posts.find(function (post) {
        return post.id === id;
    });
}

function createCoverImage(post) {
    const image = document.createElement("img");
    image.src = post.coverImage.src;
    image.alt = post.coverImage.alt;
    return image;
}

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

function createPostCard(post) {
    const card = document.createElement("article");
    card.className = "game-card";
    card.dataset.category = post.category.toLowerCase();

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
// Prevent duplicate posts and apply the currently selected category filter.
function addPost(post) {
    if (postIds.has(post.id)) {
        return;
    }
    postIds.add(post.id);
    const card = createPostCard(post);
    card.hidden = selectedCategory !== "all" && card.dataset.category !== selectedCategory;
    postList.prepend(card);
    document.dispatchEvent(new CustomEvent("game-notes-posts-updated"));
}

function filterPosts(category) {
    selectedCategory = category;
    postList.querySelectorAll(".game-card").forEach(function (card) {
        card.hidden = category !== "all" && card.dataset.category !== category;
    });
    postFilters.forEach(function (filter) {
        filter.setAttribute("aria-pressed", String(filter.dataset.postFilter === category));
    });
}

renderFeaturedPost();
posts.forEach(function (post) {
    postIds.add(post.id);
    postList.appendChild(createPostCard(post));
});

postFilters.forEach(function (filter) {
    filter.addEventListener("click", function () {
        filterPosts(filter.dataset.postFilter);
    });
});
// Update the homepage when an author publishes a new post.
window.addEventListener("game-notes-post-published", (event) => {
    addPost(event.detail);
});
// Retrieve published author posts from Supabase and display them on the homepage.
async function loadPublishedPosts() {
    if (!isSupabaseConfigured || !supabase) {
        postsStatus.textContent = "Published author posts require a configured Supabase project.";
        return;
    }

    postsStatus.textContent = "Loading published author posts...";
    const { data, error } = await supabase
        .from("authored_posts")
        .select("id,title,game,category,summary,cover_image_url,body,related_post_ids,status,published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false });

    if (error) {
        postsStatus.textContent = `Could not load published author posts: ${error.message}`;
        return;
    }

    try {
        data.slice().reverse().forEach((row) => {
            addPost(mapAuthoredPost(row));
        });
        postsStatus.textContent = "";
    } catch (error) {
        postsStatus.textContent = `Could not display a published post: ${error.message}`;
    }
}

loadPublishedPosts().catch((error) => {
    postsStatus.textContent = `Could not load published author posts: ${error.message}`;
});
