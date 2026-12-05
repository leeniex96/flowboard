-- Applied to the live project as migration "harden_security".

-- 1. Least-privilege grants: anonymous users get nothing; signed-in users get only CRUD.
revoke all on public.boards, public.cards from anon;
revoke truncate, references, trigger on public.boards, public.cards from authenticated;

-- 2. Stop created_by being spoofed on cards (still requires owning the board).
drop policy if exists "Board owners can add cards" on public.cards;
create policy "Board owners can add cards" on public.cards
  for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and exists (select 1 from public.boards b where b.id = cards.board_id and b.created_by = (select auth.uid()))
  );

drop policy if exists "Board owners can update cards" on public.cards;
create policy "Board owners can update cards" on public.cards
  for update to authenticated
  using (exists (select 1 from public.boards b where b.id = cards.board_id and b.created_by = (select auth.uid())))
  with check (
    created_by = (select auth.uid())
    and exists (select 1 from public.boards b where b.id = cards.board_id and b.created_by = (select auth.uid()))
  );

-- 3. Size limits so text columns can't be used to stuff the database.
alter table public.boards add constraint boards_name_length check (char_length(name) <= 100);
alter table public.cards add constraint cards_title_valid check (char_length(btrim(title)) > 0 and char_length(title) <= 200);
alter table public.cards add constraint cards_description_length check (char_length(description) <= 5000);
alter table public.cards add constraint cards_assignee_length check (char_length(assignee) <= 100);

-- 4. Index used by every board policy.
create index if not exists boards_created_by_idx on public.boards (created_by);
