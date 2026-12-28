'use client';

import { ICONS, LOOKS } from '../../books/section.ts';
import type { Icon, Look, Section } from '../../books/section.ts';
import type { Choice } from '../../parts/choice.ts';
import { Toggles } from '../../parts/toggles.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { useBook } from '../book/use-book.ts';
import { SECTION_ICONS } from '../section-icons.ts';
import { NameInput } from './name-input.tsx';
import { Row } from './row.tsx';
import { segmentLook } from './segment-look.ts';

// The looks show their names in every window.
const ALWAYS: string = 'all';

export function SectionPane({ section: { id, name, icon, look } }: { section: Section }) {
  const { settings, site } = useTexts();
  const { changeSection } = useBook();
  const icons = ICONS.map(function offer(value: Icon) {
    return { value, name: settings.icons[value], icon: SECTION_ICONS[value] };
  });
  const looks = LOOKS.map(function offer(value: Look) {
    return { value, name: settings.looks[value] };
  });

  function rename(wanted: string): void {
    changeSection(id, { name: wanted });
  }

  function chooseIcon(wanted: Icon): void {
    changeSection(id, { icon: wanted });
  }

  function chooseLook(wanted: Look): void {
    changeSection(id, { look: wanted });
  }

  return (
    <>
      <Row name={site.name}>
        <NameInput label={site.name} name={name} onRename={rename} />
      </Row>
      <Row name={settings.icon}>
        <Toggles name={settings.icon} choices={icons} value={icon} onChoose={chooseIcon} className="max-sm:w-full" itemClassName={segmentLook} draw={drawIcon} />
      </Row>
      <Row name={settings.cards}>
        <Toggles name={settings.cards} choices={looks} value={look} onChoose={chooseLook} className="max-sm:w-full" itemClassName={segmentLook} named={ALWAYS} draw={drawName} />
      </Row>
    </>
  );
}

function drawIcon({ icon: Shape }: Choice<Icon>) {
  return Shape && <Shape />;
}

function drawName({ name }: Choice<Look>): string {
  return name;
}
