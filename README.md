# Game Notes
This project is to create a blog web page for end users.

## Posts and navigation

Post records live in [`posts.js`](posts.js). Keep each `id` stable; homepage
cards and article URLs use it to identify the post, and favorites use the same
ID. Add related post IDs to `relatedPostIds` to render working links on the
article page. New cards and article pages are generated from these shared
records. The About page is [`about.html`](about.html); the old root
[`article.html`](article.html) URL redirects to the canonical article page.

## Favorites and authentication

Sign-in and account creation use Supabase Auth (email and password). Favorites are
stored in `public.favorites`, keyed by the authenticated account and the post's
stable ID. The composite primary key prevents duplicate favorites, and the
table's row-level security policies restrict reading, adding, and removing
favorites to their owner.

To configure the site:

1. Create a Supabase project and enable email/password sign-in under **Authentication → Providers**. If email confirmation is enabled, confirm both test accounts before signing in.
2. Run [`supabase/favorites.sql`](supabase/favorites.sql) in the Supabase SQL Editor.
3. Run [`supabase/authored-posts.sql`](supabase/authored-posts.sql) in the Supabase SQL Editor. Its row-level security policies keep drafts visible and editable only by their author, while published posts are public.
4. Copy the project URL and public anon/publishable key from **Project Settings → API** into [`supabase-config.js`](supabase-config.js). The publishable key is intended for browser use; never put a service-role key in the site.
5. Serve the project over HTTP or HTTPS (not `file://`). For local development, run `python -m http.server` from the repository root and open `http://localhost:8000/Homepage/Home.html`.

Favorites use the post IDs already defined in `posts.js`, including
`gta-vi-preparation` and `gta-v-los-santos`.

Signed-in authors can create, save, reopen, and publish posts from the Author
Studio on the homepage. Drafts are fetched through owner-only policies;
publishing makes the same stable post ID available on the public homepage and
article page.

### Verify account isolation

After configuring Supabase, create two accounts with different email addresses:

1. Sign in as User A, save a post, and confirm its button changes to **Remove from favorites**.
2. Sign out and sign in as User B. Confirm that post reads **Save to favorites**; removing/saving from B must not change A's favorite.
3. Sign back in as User A and confirm the post still reads **Remove from favorites**.

The application has no access to a service-role key: the database enforces
account ownership through row-level security for every favorites operation.
