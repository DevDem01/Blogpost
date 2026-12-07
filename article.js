import { isSupabaseConfigured, supabase } from "./supabase-client.js";
import { mapAuthoredPost } from "./post-utils.js";

const posts = window.posts;
const params = new URLSearchParams(window.location.search);
const postId = params.get("id") || "gta-v-los-santos";
const article = document.getElementById("post-content");
// Reusable helper for creating and appending text elements.
function addTextElement(parent, tagName, text) {
  const element = document.createElement(tagName);
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

function showPostNotFound() {
  document.title = "Post not found | Game Notes";
  addTextElement(article, "h1", "Post not found");
  addTextElement(article, "p", "This post does not exist or may have moved.");
}

function renderPost(post) {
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

  post.body.forEach((section) => {
    const sectionElement = document.createElement("section");
    addTextElement(sectionElement, "h2", section.heading);
    section.paragraphs.forEach((paragraph) => {
      addTextElement(sectionElement, "p", paragraph);
    });
    article.appendChild(sectionElement);
  });
  // Resolve related post IDs using the shared static post records.
  const relatedPosts = (post.relatedPostIds || []).map((relatedPostId) => {
    const relatedPost = posts.find((item) => item.id === relatedPostId);
    if (!relatedPost) {
      throw new Error("Related post ID was not found in posts.js: " + relatedPostId);
    }
    return relatedPost;
  });

  if (relatedPosts.length) {
    const relatedSection = document.createElement("section");
    relatedSection.className = "related-posts";
    addTextElement(relatedSection, "h2", "Keep exploring");

    const relatedList = document.createElement("ul");
    relatedPosts.forEach((relatedPost) => {
      const listItem = document.createElement("li");
      const link = document.createElement("a");
      link.href = "article.html?id=" + encodeURIComponent(relatedPost.id);
      link.textContent = relatedPost.title;
      listItem.appendChild(link);
      relatedList.appendChild(listItem);
    });
    relatedSection.appendChild(relatedList);
    article.appendChild(relatedSection);
  }

  document.dispatchEvent(new CustomEvent("game-notes-posts-updated"));
}
// Check static posts first, then retrieve published articles from Supabase.
async function loadArticle() {
  const staticPost = posts.find((item) => item.id === postId);
  if (staticPost) {
    renderPost(staticPost);
    return;
  }

  if (!isSupabaseConfigured || !supabase) {
    showPostNotFound();
    return;
  }

  const { data, error } = await supabase
    .from("authored_posts")
    .select("id,title,game,category,summary,cover_image_url,body,related_post_ids,status")
    .eq("id", postId)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    addTextElement(article, "p", `Could not load this post: ${error.message}`);
    return;
  }
  if (!data) {
    showPostNotFound();
    return;
  }

  try {
    renderPost(mapAuthoredPost(data));
  } catch (error) {
    addTextElement(article, "p", `Could not display this post: ${error.message}`);
  }
}

loadArticle().catch((error) => {
  addTextElement(article, "p", `Could not load this post: ${error.message}`);
});
