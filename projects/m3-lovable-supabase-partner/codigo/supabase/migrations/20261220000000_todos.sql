create table public.todos (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  task text not null
);
alter table public.todos enable row level security;
grant select, insert on public.todos to authenticated;
grant select on public.todos to anon;
create policy "own select" on public.todos for select to authenticated using (user_id = auth.uid());
create policy "own insert" on public.todos for insert to authenticated with check (user_id = auth.uid());
