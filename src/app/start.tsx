import { buttonLook } from '../parts/button-look.ts';
import { readTexts } from '../settings/settings.ts';
import { start as english } from '../texts/en/start.ts';
import { story as englishStory } from '../texts/en/story.ts';
import { start as russian } from '../texts/ru/start.ts';
import { story as russianStory } from '../texts/ru/story.ts';
import { Night } from './night.tsx';
import { StoryBoard } from './story/story-board.tsx';

export async function Start() {
  const { heading, lead, signIn } = await readTexts({ en: english, ru: russian });
  const story = await readTexts({ en: englishStory, ru: russianStory });

  return (
    <Night>
      <main className="grid flex-1 items-center gap-12 pt-[12dvh] pb-8 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:pt-10">
        <div className="z-10 flex flex-col items-start gap-5">
          <h1 className="text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.05]">{heading}</h1>
          <p className="mb-2 max-w-md text-lg text-pretty text-foreground/80">{lead}</p>
          <a href="/sign-in" className={buttonLook({ size: 'entry' })}>{signIn}</a>
        </div>
        <StoryBoard texts={story} />
      </main>
    </Night>
  );
}
