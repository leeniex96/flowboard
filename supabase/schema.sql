-- Flowboard database schema and Row Level Security, as currently deployed.
-- Reference copy for reviewers; the migrations are the source of truth.
-- Model: every board belongs to the user who created it. Cards belong to a
-- board, so only that board's owner can see or change them. Nothing is public.

create table public.boards (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(btrim(name)) > 0) check (char_length(name) <= 100),
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.cards (
  id          uuid primary key default gen_random_uuid(),
  board_id    uuid not null references public.boards (id) on delete cascade,
  title       text not null check (char_length(btrim(title)) > 0 and char_length(title) <= 200),
  description text not null default '' check (char_length(description) <= 5000),
  assignee    text not null check (char_length(assignee) <= 100),
  priority    text not null check (priority in ('High', 'Medium', 'Low')),
  due_date    date not null,
  "column"    text not null default 'todo' check ("column" in ('todo', 'in-progress', 'in-review', 'done')),
  created_by  uuid default auth.uid() references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

create index cards_board_id_idx on public.cards (board_id);
create index cards_created_at_idx on public.cards (created_at);
create index boards_created_by_idx on public.boards (created_by);

alter table public.boards enable row level security;
alter table public.cards  enable row level security;

-- Grants: anonymous users have no access; signed-in users get CRUD only (RLS still applies).
revoke all on public.boards, public.cards from anon;
grant select, insert, update, delete on public.boards, public.cards to authenticated;

-- boards: owner only
create policy "Owners can view boards"   on public.boards for select to authenticated using (created_by = (select auth.uid()));
create policy "Owners can add boards"    on public.boards for insert to authenticated with check (created_by = (select auth.uid()));
create policy "Owners can update boards" on public.boards for update to authenticated using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));
create policy "Owners can delete boards" on public.boards for delete to authenticated using (created_by = (select auth.uid()));

-- cards: board owner only
create policy "Board owners can view cards" on public.cards for select to authenticated
  using (exists (select 1 from public.boards b where b.id = cards.board_id and b.created_by = (select auth.uid())));
create policy "Board owners can add cards" on public.cards for insert to authenticated
  with check (created_by = (select auth.uid())
    and exists (select 1 from public.boards b where b.id = cards.board_id and b.created_by = (select auth.uid())));
create policy "Board owners can update cards" on public.cards for update to authenticated
  using (exists (select 1 from public.boards b where b.id = cards.board_id and b.created_by = (select auth.uid())))
  with check (created_by = (select auth.uid())
    and exists (select 1 from public.boards b where b.id = cards.board_id and b.created_by = (select auth.uid())));
create policy "Board owners can delete cards" on public.cards for delete to authenticated
  using (exists (select 1 from public.boards b where b.id = cards.board_id and b.created_by = (select auth.uid())));
