create table authors (
  id uuid primary key default uuidv7(),
  account text not null unique,
  chosen_language text check (chosen_language in ('en', 'ru')),
  browser_language text not null check (browser_language in ('en', 'ru'))
);

create table books (
  id uuid primary key default uuidv7(),
  author uuid not null references authors (id),
  name text not null,
  created_at timestamptz not null default now()
);

create index books_of_author on books (author, created_at);

create table sections (
  id uuid primary key default uuidv7(),
  book uuid not null references books (id) on delete cascade,
  name text not null,
  position integer not null,
  mark text check (mark in ('characters', 'plot')),
  unique (book, mark)
);

create index sections_of_book on sections (book, position);
