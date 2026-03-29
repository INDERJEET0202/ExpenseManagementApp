-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone,
  username text,
  currency_preference text default 'USD'
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by owner" on profiles
  for select using ((select auth.uid()) = id);
create policy "Users can insert their own profile" on profiles
  for insert with check ((select auth.uid()) = id);
create policy "Users can update own profile" on profiles
  for update using ((select auth.uid()) = id);

-- CATEGORIES
create table public.categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  type text check (type in ('income', 'expense')) not null,
  icon_name text not null,
  hex_color text not null,
  user_id uuid references auth.users on delete cascade -- null for default categories
);

alter table public.categories enable row level security;

create policy "Categories are viewable by owner or defaults" on categories
  for select using ((select auth.uid()) = user_id or user_id is null);
create policy "Users can create their own categories" on categories
  for insert with check ((select auth.uid()) = user_id);
create policy "Users can update their own categories" on categories
  for update using ((select auth.uid()) = user_id);
create policy "Users can delete their own categories" on categories
  for delete using ((select auth.uid()) = user_id);

-- TRANSACTIONS
create table public.transactions (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  date date not null default current_date,
  amount decimal(12,2) not null,
  type text check (type in ('income', 'expense')) not null,
  category_id uuid references public.categories on delete set null,
  note text,
  user_id uuid references auth.users on delete cascade not null
);

alter table public.transactions enable row level security;

create policy "Users can view their own transactions" on transactions
  for select using ((select auth.uid()) = user_id);
create policy "Users can insert their own transactions" on transactions
  for insert with check ((select auth.uid()) = user_id);
create policy "Users can update their own transactions" on transactions
  for update using ((select auth.uid()) = user_id);
create policy "Users can delete their own transactions" on transactions
  for delete using ((select auth.uid()) = user_id);

-- BUDGETS
create table public.budgets (
  id uuid default uuid_generate_v4() primary key,
  monthly_limit decimal(12,2) not null,
  start_date date not null,
  user_id uuid references auth.users on delete cascade not null unique
);

alter table public.budgets enable row level security;

create policy "Users can view their own budget" on budgets
  for select using ((select auth.uid()) = user_id);
create policy "Users can insert their own budget" on budgets
  for insert with check ((select auth.uid()) = user_id);
create policy "Users can update their own budget" on budgets
  for update using ((select auth.uid()) = user_id);

-- Auto-profile trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username)
  values (new.id, new.raw_user_meta_data->>'username');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
