import { isSupabaseConfigured, supabase } from "./supabase-client.js";

const authPanel = document.querySelector("[data-auth-panel]");

if (authPanel) {
  const form = authPanel.querySelector("[data-auth-form]");
  const sessionPanel = authPanel.querySelector("[data-auth-session]");
  const userLabel = authPanel.querySelector("[data-auth-user]");
  const status = authPanel.querySelector("[data-auth-status]");
  const savedPostIds = new Set();
  const busyPostIds = new Set();
  let userId = null;
  let favoritesLoading = false;
  let favoritesError = false;
  let refreshGeneration = 0;

  const setStatus = (message) => {
    status.textContent = message;
  };
// Synchronize favorite buttons with the current user and saved posts.
  const updateFavoriteButtons = () => {
    document.querySelectorAll(".favorite-toggle[data-post-id]").forEach((button) => {
      const postId = button.dataset.postId;
      const isSaved = savedPostIds.has(postId);
      button.setAttribute("aria-pressed", String(isSaved));
      button.textContent = !userId
        ? "Sign in to save"
        : favoritesError
          ? "Favorites unavailable"
          : isSaved
            ? "Remove from favorites"
            : "Save to favorites";
      button.disabled = !userId || favoritesLoading || favoritesError || busyPostIds.has(postId);
    });
  };

  const loadFavorites = async (activeUserId, generation) => {
    const { data, error } = await supabase
      .from("favorites")
      .select("post_id")
      .eq("user_id", activeUserId);
    if (error) {
      throw error;
    }
    // Ignore outdated favorite results after an authentication change.
    if (generation !== refreshGeneration || userId !== activeUserId) {
      return;
    }
    savedPostIds.clear();
    for (const favorite of data) {
      savedPostIds.add(favorite.post_id);
    }
  };

  const applySession = async (session) => {
    const generation = ++refreshGeneration;
    const nextUserId = session?.user.id ?? null;
    if (userId !== nextUserId) {
      savedPostIds.clear();
    }
    userId = nextUserId;
    form.hidden = Boolean(userId);
    sessionPanel.hidden = !userId;
    userLabel.textContent = session?.user.email ?? "";
    favoritesLoading = Boolean(userId);
    favoritesError = false;
    updateFavoriteButtons();

    if (userId) {
      try {
        await loadFavorites(userId, generation);
      } catch (error) {
        if (generation === refreshGeneration) {
          favoritesError = true;
        }
        throw error;
      } finally {
        if (generation === refreshGeneration) {
          favoritesLoading = false;
          updateFavoriteButtons();
        }
      }
    }
  };

  if (!isSupabaseConfigured || !supabase) {
    setStatus("Authentication is not configured. Add your Supabase project URL and publishable key in supabase-config.js.");
    form.querySelectorAll("button").forEach((button) => {
      button.disabled = true;
    });
    updateFavoriteButtons();
  } else {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const email = String(formData.get("email")).trim();
      const password = String(formData.get("password"));
      const isSignUp = event.submitter?.dataset.authAction === "sign-up";
      const submitButtons = form.querySelectorAll("button");
      submitButtons.forEach((button) => {
        button.disabled = true;
      });

      try {
        const { data, error } = isSignUp
          ? await supabase.auth.signUp({ email, password })
          : await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          throw error;
        }
        if (data.session) {
          setStatus(isSignUp ? "Account created and signed in." : "Signed in.");
        } else if (isSignUp) {
          setStatus("Check your email to confirm your account.");
        }
      } catch (error) {
        setStatus(`Could not ${isSignUp ? "create account" : "sign in"}: ${error.message}`);
      } finally {
        submitButtons.forEach((button) => {
          button.disabled = false;
        });
      }
    });

    authPanel.querySelector('[data-auth-action="sign-out"]').addEventListener("click", async () => {
      try {
        const { error } = await supabase.auth.signOut();
        if (error) {
          throw error;
        }
        setStatus("Signed out.");
      } catch (error) {
        setStatus(`Could not sign out: ${error.message}`);
      }
    });
// Handle favorite buttons on both existing and dynamically added posts.
    document.addEventListener("click", async (event) => {
      const button = event.target instanceof Element
        ? event.target.closest(".favorite-toggle[data-post-id]")
        : null;
      if (!button) {
        return;
      }
      const postId = button.dataset.postId;
      if (!userId || favoritesLoading || busyPostIds.has(postId)) {
        return;
      }

      const activeUserId = userId;
      const wasSaved = savedPostIds.has(postId);
      busyPostIds.add(postId);
      updateFavoriteButtons();
      try {
        const result = wasSaved
          ? await supabase.from("favorites").delete().eq("user_id", activeUserId).eq("post_id", postId)
          : await supabase.from("favorites").insert({ user_id: activeUserId, post_id: postId });
// Allow duplicate favorite records to be treated as already saved.
        if (result.error && result.error.code !== "23505") {
          throw result.error;
        }
        if (userId === activeUserId) {
          if (wasSaved) {
            savedPostIds.delete(postId);
            setStatus("Favorite removed.");
          } else {
            savedPostIds.add(postId);
            setStatus(result.error ? "This post is already in your favorites." : "Post saved to favorites.");
          }
        }
      } catch (error) {
        setStatus(`Could not update favorite: ${error.message}`);
      } finally {
        busyPostIds.delete(postId);
        updateFavoriteButtons();
      }
    });

    document.addEventListener("game-notes-posts-updated", updateFavoriteButtons);

    supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session).catch((error) => {
        setStatus(`Could not load favorites: ${error.message}`);
      });
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        throw error;
      }
      return applySession(data.session);
    }).catch((error) => {
      setStatus(`Could not restore sign-in: ${error.message}`);
    });
  }
}
