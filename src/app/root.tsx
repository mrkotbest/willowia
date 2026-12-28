'use client';

import { Tooltip } from '@base-ui/react/tooltip';
import { startTransition, useOptimistic } from 'react';
import type { ReactNode } from 'react';
import { log } from '../log.ts';
import { Notices } from '../parts/notices.tsx';
import { warn } from '../parts/notify.ts';
import { choose } from '../settings/actions.ts';
import type { Choices, Setting } from '../settings/choices.ts';
import type { Language } from '../settings/language.ts';
import { SettingsContext } from '../settings/use-setting.ts';
import type { site } from '../texts/en/site.ts';
import { FONTS } from './fonts.ts';

interface Properties {
  language: Language;
  saved: Choices;
  texts: typeof site;
  children: ReactNode;
}

// The look stands on the outermost element: the server sends it there, and a choice changes it at once.
export function Root({ language, saved, texts, children }: Properties) {
  const [choices, show] = useOptimistic(saved, change);

  function chooseAtOnce<Name extends Setting>(name: Name, value: Choices[Name]): void {
    startTransition(async function save(): Promise<void> {
      show({ [name]: value });

      try {
        await choose(name, value);
      } catch (error) {
        log.error(`The choice of ${name} was not saved`, error);
        warn(texts.notSaved);
      }
    });
  }

  return (
    <html lang={language} data-theme={choices.theme} data-colour={choices.colour} data-typeface={choices.typeface} data-size={choices.size} className={FONTS}>
      <body>
        <SettingsContext value={{ choices, choose: chooseAtOnce }}>
          <Tooltip.Provider delay={350}>
            <Notices name={texts.notices} close={texts.close}>{children}</Notices>
          </Tooltip.Provider>
        </SettingsContext>
      </body>
    </html>
  );
}

function change(choices: Choices, changed: Partial<Choices>): Choices {
  return { ...choices, ...changed };
}
