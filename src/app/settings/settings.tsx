import { readTexts } from '../../settings/settings.ts';
import { readProfile } from '../../sign-in/profile.ts';
import { settings as english } from '../../texts/en/settings.ts';
import { site as englishSite } from '../../texts/en/site.ts';
import { settings as russian } from '../../texts/ru/settings.ts';
import { site as russianSite } from '../../texts/ru/site.ts';
import { SettingsWindow } from './settings-window.tsx';

export async function Settings() {
  const texts = await readTexts({ en: english, ru: russian });
  const { close, privacy } = await readTexts({ en: englishSite, ru: russianSite });
  const profile = await readProfile();

  return profile && <SettingsWindow texts={texts} close={close} privacy={privacy} profile={profile} />;
}
