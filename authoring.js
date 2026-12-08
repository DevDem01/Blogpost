import { isSupabaseConfigured, supabase } from "./supabase-client.js";
import { bodyTextToSections, mapAuthoredPost, sectionsToBodyText } from "./post-utils.js";

const workspace = document.querySelector("[data-author-workspace]");
if (workspace) {
  const form = workspace.querySelector("[data-post-editor]");
  const draftList = workspace.querySelector("[data-draft-list]");
  const status = workspace.querySelector("[data-author-status]");
  const newDraftButton = workspace.querySelector("[data-new-draft]");
  const fields = form.elements;
  let activeUserId = null;
  let loadGeneration = 0;

  const setStatus = (message) => {
    status.textContent = message;
  };

  const clearEditor = () => {
    form.reset();
    fields.namedItem("id").value = "";
  };

  const populateEditor = (draft) => {
    fields.namedItem("id").value = draft.id;
    fields.namedItem("title").value = draft.title;
    fields.namedItem("game").value = draft.game;
    fields.namedItem("category").value = draft.category;
    fields.namedItem("summary").value = draft.summary;
    fields.namedItem("cover_image_url").value = draft.cover_image_url || "";
    fields.namedItem("body").value = sectionsToBodyText(draft.body);
    setStatus("Draft reopened. Save changes before leaving the editor.");
  };

  const loadDrafts = async (userId, generation) => {
    draftList.replaceChildren();
    setStatus("Loading your drafts...");
    const { data, error } = await supabase
      .from("authored_posts")
      .select("id,title,game,category,summary,cover_image_url,body,updated_at")
      .eq("author_id", userId)
      .eq("status", "draft")
      .order("updated_at", { ascending: false });

    if (error) {
      throw error;
    }
    // Ignore outdated draft results after a session change.
    if (generation !== loadGeneration || activeUserId !== userId) {
      return;
    }

    if (data.length === 0) {
      setStatus("No saved drafts yet.");
      return;
    }

    data.forEach((draft) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "draft-link";
      button.textContent = draft.title || "Untitled draft";
      button.addEventListener("click", () => populateEditor(draft));
      item.appendChild(button);
      draftList.appendChild(item);
    });
    setStatus(`${data.length} saved draft${data.length === 1 ? "" : "s"}.`);
  };

  const showSession = (session) => {
    const userId = session?.user.id ?? null;
    const generation = ++loadGeneration;
    const userChanged = activeUserId !== userId;
    activeUserId = userId;
    workspace.hidden = !userId;
    draftList.replaceChildren();
    if (userChanged || !userId) {
      clearEditor();
    }

    if (userId) {
      loadDrafts(userId, generation).catch((error) => {
        if (generation === loadGeneration) {
          setStatus(`Could not load drafts: ${error.message}`);
        }
      });
    }
  };

  if (!isSupabaseConfigured || !supabase) {
    setStatus("Configure Supabase before using the author editor.");
  } else {
    newDraftButton.addEventListener("click", () => {
      clearEditor();
      setStatus("New draft. Save it to keep your work for later.");
      fields.namedItem("title").focus();
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!activeUserId) {
        setStatus("Sign in to save or publish a post.");
        return;
      }

      const action = event.submitter?.value === "publish" ? "published" : "draft";
      const formData = new FormData(form);
      const coverImageUrl = String(formData.get("cover_image_url")).trim();
      if (coverImageUrl && !/^https?:\/\//i.test(coverImageUrl)) {
        setStatus("Cover image URLs must use HTTPS or HTTP.");
        return;
      }

      const paragraphs = bodyTextToSections(String(formData.get("body")));
      if (paragraphs[0].paragraphs.length === 0) {
        setStatus("Add article text before saving.");
        return;
      }

      const userId = activeUserId;
      const id = String(formData.get("id")) || crypto.randomUUID();
      const now = new Date().toISOString();
      const payload = {
        id,
        author_id: userId,
        title: String(formData.get("title")).trim(),
        game: String(formData.get("game")).trim(),
        category: String(formData.get("category")),
        summary: String(formData.get("summary")).trim(),
        cover_image_url: coverImageUrl,
        body: paragraphs,
        status: action,
        updated_at: now,
        published_at: action === "published" ? now : null
      };
      const buttons = form.querySelectorAll("button[type='submit']");
      buttons.forEach((button) => {
        button.disabled = true;
      });

      try {
        // Update an existing draft or insert a new post.
        const result = formData.get("id")
          ? await supabase
              .from("authored_posts")
              .update(payload)
              .eq("id", id)
              .eq("author_id", userId)
              .select("id,title,game,category,summary,cover_image_url,body,related_post_ids")
              .single()
          : await supabase
              .from("authored_posts")
              .insert(payload)
              .select("id,title,game,category,summary,cover_image_url,body,related_post_ids")
              .single();

        if (result.error) {
          throw result.error;
        }
        if (activeUserId !== userId) {
          return;
        }

        let successMessage;
        if (action === "published") {
          // Notify the homepage so the published post appears immediately.
          window.dispatchEvent(new CustomEvent("game-notes-post-published", {
            detail: mapAuthoredPost(result.data)
          }));
          clearEditor();
          successMessage = "Post published and added to Latest Posts.";
        } else {
          fields.namedItem("id").value = result.data.id;
          successMessage = "Draft saved. You can reopen it from Your drafts after refreshing or signing in again.";
        }
        try {
          await loadDrafts(userId, loadGeneration);
          if (activeUserId === userId) {
            setStatus(successMessage);
          }
        } catch (error) {
          const outcome = action === "published" ? "published" : "saved as a draft";
          setStatus(`Post ${outcome}, but drafts could not refresh: ${error.message}`);
        }
      } catch (error) {
        setStatus(`Could not ${action === "published" ? "publish" : "save draft"}: ${error.message}`);
      } finally {
        buttons.forEach((button) => {
          button.disabled = false;
        });
      }
    });
// Keep the author workspace synchronized with authentication changes.
    supabase.auth.onAuthStateChange((_event, session) => {
      showSession(session);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        throw error;
      }
      showSession(data.session);
    }).catch((error) => {
      setStatus(`Could not restore author session: ${error.message}`);
    });
  }
}
