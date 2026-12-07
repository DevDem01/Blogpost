
# Game Notes

## Project Overview

Game Notes is a video game blog website that provides gaming
reviews, guides, and analysis. The purpose of this project is
to create an organized, interactive, and user-friendly website
where visitors can discover gaming content and current deals.

## Features

- Homepage with featured gaming content
- Latest posts and individual article pages
- Related posts and website navigation
- Dark-themed website design
- Responsive layouts for desktop and mobile devices
- Advanced CSS animations and hover transitions
- Reduced-motion accessibility support
- Live Steam gaming deals through the CheapShark API
- Loading, empty, and error states for live gaming data
- User registration and sign-in
- Personalized favorites
- Author Studio for creating and publishing posts

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Supabase Authentication and Database
- CheapShark API
- Git and GitHub
- Figma for website design and wireframes

## Setup Instructions

1. Open the Blogpost repository on GitHub.
2. Select the main branch.
3. Click the green Code button.
4. Select Download ZIP.
5. Extract the downloaded folder.
6. Configure Supabase using the instructions below.
7. Open a terminal in the repository root.
8. Start a local server using:

   ```bash
   python3 -m http.server 8000
   ```

9. Open the following URL in a web browser:

   http://localhost:8000/Homepage/Home.html

## Usage

Visitors can browse featured gaming content, explore the
latest posts, read articles, and discover current Steam
gaming deals.

Users can create an account, sign in, and save their favorite
posts. Signed-in authors can also create, save, and publish
articles through the Author Studio.

## Posts and Navigation

Post records live in [`posts.js`](posts.js). Keep each `id`
stable; homepage cards and article URLs use it to identify
the post, and favorites use the same ID.

Add related post IDs to `relatedPostIds` to render working
links on the article page. New cards and article pages are
generated from these shared records.

The About page is [`about.html`](about.html); the old root
[`article.html`](article.html) URL redirects to the canonical
article page.

## Live Gaming Data

The homepage uses the public CheapShark API to retrieve
current Steam gaming deals.

The live gaming deals section displays:

- Game titles and images
- Current sale prices
- Original prices
- Discount percentages
- Links to available deals
- Data source and last successful fetch time

JavaScript uses fetch and async/await to retrieve the data
and dynamically generate deal cards. Loading, empty, and
error states provide feedback to visitors.

No secret API key is required for CheapShark.

Data source: https://www.cheapshark.com/

## Responsive Design and Animations

CSS Flexbox, Grid, and media queries are used to support
desktop and mobile layouts.

CSS keyframes and transitions provide entrance animations
and smooth hover effects. Reduced-motion media queries
support users who prefer fewer animations.

## Favorites and Authentication

Sign-in and account creation use Supabase Auth
(email and password). Favorites are stored in
`public.favorites`, keyed by the authenticated account
and the post's stable ID.

The composite primary key prevents duplicate favorites,
and the table's row-level security policies restrict
reading, adding, and removing favorites to their owner.

To configure the site:

1. Create a Supabase project and enable email/password
   sign-in under **Authentication → Providers**.
   If email confirmation is enabled, confirm both test
   accounts before signing in.
2. Run [`supabase/favorites.sql`](supabase/favorites.sql)
   in the Supabase SQL Editor.
3. Run [`supabase/authored-posts.sql`](supabase/authored-posts.sql)
   in the Supabase SQL Editor. Its row-level security
   policies keep drafts visible and editable only by
   their author, while published posts are public.
4. Copy the project URL and public anon/publishable key
   from **Project Settings → API** into
   [`supabase-config.js`](supabase-config.js).
   The publishable key is intended for browser use;
   never put a service-role key in the site.
5. Serve the project over HTTP or HTTPS (not `file://`).
   For local development, follow the setup instructions
   above.

Favorites use the post IDs already defined in `posts.js`,
including `gta-vi-preparation` and `gta-v-los-santos`.

Signed-in authors can create, save, reopen, and publish
posts from the Author Studio on the homepage.

Drafts are fetched through owner-only policies; publishing
makes the same stable post ID available on the public
homepage and article page.

### Verify Account Isolation

After configuring Supabase, create two accounts with
different email addresses:

1. Sign in as User A, save a post, and confirm its button
   changes to **Remove from favorites**.
2. Sign out and sign in as User B. Confirm that post reads
   **Save to favorites**; removing or saving from B must
   not change A's favorite.
3. Sign back in as User A and confirm the post still
   reads **Remove from favorites**.

The application has no access to a service-role key:
the database enforces account ownership through
row-level security for every favorites operation.


## Project Structure

- `Homepage/Home.html` - Main homepage
- `Homepage/Home.css` - Homepage styling
- `Article/` - Article page directory
- `article.html` - Legacy article redirect
- `article.css` - Article styling
- `article.js` - Article functionality
- `about.html` - About page
- `home.js` - Homepage functionality
- `posts.js` - Shared post records
- `post-utils.js` - Shared post utilities
- `deals.js` - Live gaming data integration
- `shared.css` - Shared website styling
- `auth.css` - Authentication styling
- `auth.js` - Authentication functionality
- `authoring.js` - Author Studio functionality
- `supabase-client.js` - Supabase client integration
- `supabase-config.js` - Supabase configuration
- `supabase/` - Database setup scripts
- `package.json` - Project dependencies
- `package-lock.json` - Dependency version tracking
- `README.md` - Project documentation


## Testing

The live gaming deals feature has been tested for:

- Successful API data retrieval
- Desktop and mobile responsiveness
- Gaming deal links and timestamps
- Empty API responses
- API connection failures

## Live Demo

The live demo URL will be added once deployment
is confirmed.

## Development

This website is a collaborative final project for the
UAB CS 221 Web Development course.

GitHub is used to manage sprint tasks, track changes,
resolve merge conflicts, and review contributions.

## Project Status

Core features have been implemented. Final code review,
testing, and deployment are in progress.
