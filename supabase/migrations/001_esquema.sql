-- ENCUENTRA+ : tablas, relaciones e índices
create type account_type as enum ('comprador','vendedor','negocio');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 80),
  account_type account_type not null default 'comprador',
  zone text check (char_length(zone) <= 80),
  bio text check (char_length(bio) <= 500),
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);
-- Los administradores viven aparte: nadie puede escribir aquí desde la web.
create table admins (user_id uuid primary key references profiles on delete cascade);

create table businesses (
  id bigint generated always as identity primary key,
  owner_id uuid not null unique default auth.uid() references profiles on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  description text check (char_length(description) <= 800),
  address text, hours text,
  whatsapp text check (whatsapp ~ '^9[0-9]{8}$'),
  created_at timestamptz not null default now()
);
create table categories (id smallint generated always as identity primary key, name text not null unique);
insert into categories(name) values ('Abarrotes'),('Comida'),('Ropa'),('Hogar'),('Tecnología'),('Segunda mano'),('Servicios'),('Otros');

create table products (
  id bigint generated always as identity primary key,
  seller_id uuid not null default auth.uid() references profiles on delete cascade,
  category_id smallint not null references categories,
  name text not null check (char_length(name) between 2 and 100),
  compare_key text generated always as (lower(regexp_replace(btrim(name),'\s+',' ','g'))) stored,
  description text check (char_length(description) <= 1500),
  price numeric(10,2) not null check (price >= 0),
  stock integer not null default 1 check (stock >= 0),
  image_url text check (image_url ~ '^https://'),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on products (seller_id);
create index on products (category_id, price);
create index on products (compare_key);

create table price_history (
  id bigint generated always as identity primary key,
  product_id bigint not null references products on delete cascade,
  price numeric(10,2) not null,
  recorded_at timestamptz not null default now()
);
create index on price_history (product_id, recorded_at);

create table posts (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references profiles on delete cascade,
  kind text not null check (kind in ('publicacion','consulta')),
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) between 1 and 2000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on posts (kind, created_at desc);

create table comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references posts on delete cascade,
  parent_id bigint,
  author_id uuid not null default auth.uid() references profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  unique (id, post_id),
  foreign key (parent_id, post_id) references comments (id, post_id) on delete cascade
);
create index on comments (post_id, created_at);

create table conversations (
  id bigint generated always as identity primary key,
  user_a uuid not null references profiles on delete cascade,
  user_b uuid not null references profiles on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_a, user_b), check (user_a < user_b)
);
create index on conversations (user_b);
create table messages (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references conversations on delete cascade,
  sender_id uuid not null default auth.uid() references profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index on messages (conversation_id, created_at);

create table favorites (
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  product_id bigint not null references products on delete cascade,
  primary key (user_id, product_id)
);
create table list_items (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  product_id bigint references products on delete set null,
  label text not null check (char_length(label) between 1 and 100),
  quantity integer not null default 1 check (quantity > 0),
  done boolean not null default false
);
create index on list_items (user_id);
create table price_alerts (
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  product_id bigint not null references products on delete cascade,
  target numeric(10,2) not null check (target > 0),
  primary key (user_id, product_id)
);
create table notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles on delete cascade,
  body text not null, link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on notifications (user_id, created_at desc);
create table reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null default auth.uid() references profiles on delete cascade,
  target_type text not null check (target_type in ('product','post','user')),
  target_id text not null,
  reason text not null check (char_length(reason) between 5 and 500),
  status text not null default 'pendiente' check (status in ('pendiente','resuelto')),
  created_at timestamptz not null default now()
);
create table campaigns (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) between 3 and 1000),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table activity (
  id bigint generated always as identity primary key,
  user_id uuid references profiles on delete set null,
  action text not null, entity text not null, entity_id text,
  created_at timestamptz not null default now()
);
create index on activity (created_at desc);
