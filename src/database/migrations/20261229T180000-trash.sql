-- The running site takes a book before what it holds, and this order keeps the migration from making the two wait for each other.
lock table books, sections, cards in access exclusive mode;

-- Since when a thing lies in the trash. What it holds has none of its own, and so goes and comes back with it.
alter table books
  add column removed_at timestamptz;

-- Links change at the events of the plot, so this section stays as long as its book.
alter table sections
  add column removed_at timestamptz,
  add constraint sections_plot_stays check (mark is distinct from 'plot' or removed_at is null);

alter table cards
  add column removed_at timestamptz;
