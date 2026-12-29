-- The running site takes a book and then its sections, and this order keeps the migration from making the two wait for each other.
lock table books, sections in access exclusive mode;

create table cards (
  id uuid primary key default uuidv7(),
  section uuid not null references sections (id) on delete cascade,
  position integer not null,
  name text not null default '',
  summary text not null default '',
  -- Counts what was written on the card, its texts included, so that a page knows which of two states is the newer one.
  revision integer not null default 1
);

create index cards_of_section on cards (section, position);

create table texts (
  id uuid primary key default uuidv7(),
  card uuid not null references cards (id) on delete cascade,
  position integer not null,
  name text not null default '',
  body text not null default '',
  -- A text that was taken off its card keeps its words and its place, so that it can come back.
  removed_at timestamptz
);

create index texts_of_card on texts (card, position);

alter table sections
  add column card_order text not null default 'hand' check (card_order in ('hand', 'name', 'backwards')),
  add column headings text[] not null default '{}';

alter table books
  drop constraint books_section_order_check,
  add constraint books_section_order_check check (section_order in ('hand', 'name', 'backwards', 'count'));

-- The sections that exist start their cards with the same headings as those of a new book, in the language kept with the account.
update sections
set headings = case
  when sections.mark = 'characters' and spoken.language = 'ru' then array['Внешность', 'Характер', 'Цель', 'Тайна']
  when sections.mark = 'characters' then array['Appearance', 'Personality', 'Goal', 'Secret']
  when spoken.language = 'ru' then array['Описание']
  else array['Description']
end
from (
  select books.id as book, coalesce(authors.chosen_language, authors.browser_language) as language
  from books
  join authors on authors.id = books.author
) as spoken
where spoken.book = sections.book;
