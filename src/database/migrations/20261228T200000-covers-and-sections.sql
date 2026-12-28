alter table books
  add column drawing text check (drawing in ('willow', 'river', 'berry', 'amber', 'slate', 'salt', 'tram', 'garden')),
  add column section_order text not null default 'hand' check (section_order in ('hand', 'name', 'backwards')),
  add column changed_at timestamptz not null default now();

update books set changed_at = created_at;

-- The drawings of the books that exist go round in the order in which the author added them, as new ones will.
update books
set drawing = (array['willow', 'river', 'berry', 'amber', 'slate', 'salt', 'tram', 'garden'])[((turns.turn - 1) % 8)::int + 1]
from (
  select id, row_number() over (partition by author order by created_at, id) as turn from books
) as turns
where books.id = turns.id;

-- The site chooses a drawing for every new book. Until it is replaced, the version before this one still adds books without any.
alter table books
  alter column drawing set default 'willow',
  alter column drawing set not null;

alter table sections
  add column icon text not null default 'shapes' check (icon in ('people', 'route', 'dictionary', 'notes', 'places', 'things', 'shapes')),
  add column look text not null default 'slips' check (look in ('portraits', 'slips'));

update sections set icon = 'people', look = 'portraits' where mark = 'characters';

update sections set icon = 'route' where mark = 'plot';

-- Sections without a mark are known by their names as the site gave them; renamed ones keep the default.
update sections set icon = 'dictionary' where mark is null and name in ('Terms', 'Термины');

update sections set icon = 'notes' where mark is null and name in ('Notes', 'Заметки');
