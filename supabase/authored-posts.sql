create table if not exists public.authored_posts (
  id text primary key,
  author_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (length(btrim(title)) > 0),
  game text not null check (length(btrim(game)) > 0),
  category text not null,
  summary text not null,
  cover_image_url text not null default '',
  body jsonb not null check (jsonb_typeof(body) = 'array'),
  related_post_ids jsonb not null default '[]'::jsonb
    check (jsonb_typeof(related_post_ids) = 'array'),
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists authored_posts_author_status_updated_idx
  on public.authored_posts (author_id, status, updated_at desc);
create index if not exists authored_posts_published_idx
  on public.authored_posts (published_at desc)
  where status = 'published';

alter table public.authored_posts enable row level security;

drop policy if exists "Anyone can read published posts" on public.authored_posts;
create policy "Anyone can read published posts"
  on public.authored_posts
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Authors can read their own posts" on public.authored_posts;
create policy "Authors can read their own posts"
  on public.authored_posts
  for select
  to authenticated
  using ((select auth.uid()) = author_id);

drop policy if exists "Authors can create their own posts" on public.authored_posts;
create policy "Authors can create their own posts"
  on public.authored_posts
  for insert
  to authenticated
  with check ((select auth.uid()) = author_id);

drop policy if exists "Authors can update their own posts" on public.authored_posts;
create policy "Authors can update their own posts"
  on public.authored_posts
  for update
  to authenticated
  using ((select auth.uid()) = author_id)
  with check ((select auth.uid()) = author_id);

revoke all on public.authored_posts from anon;
grant select (
  id, title, game, category, summary, cover_image_url, body,
  related_post_ids, status, created_at, updated_at, published_at
) on public.authored_posts to anon;
grant select, insert, update on public.authored_posts to authenticated;
