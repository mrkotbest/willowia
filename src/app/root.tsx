'use client';

import { Tooltip } from '@base-ui/react/tooltip';
import type { ReactNode } from 'react';
import { Notices } from '../parts/notices.tsx';
import { useKept } from '../parts/use-kept.ts';
import { choose } from '../settings/actions.ts';
import type { Choices, Setting } from '../settings/choices.ts';
import { SettingsContext } from '../settings/use-setting.ts';
import type { Texts } from '../texts/interface.ts';
import { TextsContext } from '../texts/use-texts.ts';
import { FONTS } from './fonts.ts';

interface Properties {
  saved: Choices;
  texts: Texts;
  children: ReactNode;
}

// The look stands on the outermost element: the server sends it there, and a choice changes it at once.
export function Root({ saved, texts, children }: Properties) {
  const { language, site } = texts;
  const [choices, change] = useKept(saved, site.notSaved);

  function chooseAtOnce<Name extends Setting>(name: Name, value: Choices[Name]): void {
    change(function put(current: Choices): Choices {
      return { ...current, [name]: value };
    }, function keep(): Promise<void> {
      return choose(name, value);
    });
  }

  return (
    <html lang={language} data-theme={choices.theme} data-colour={choices.colour} data-typeface={choices.typeface} data-size={choices.size} className={FONTS}>
      <body>
        <TextsContext value={texts}>
          <SettingsContext value={{ choices, choose: chooseAtOnce }}>
            <Tooltip.Provider delay={350}>
              <Notices name={site.notices} close={site.close}>{children}</Notices>
            </Tooltip.Provider>
          </SettingsContext>
        </TextsContext>
      </body>
    </html>
  );
}
