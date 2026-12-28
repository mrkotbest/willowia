import { readTexts } from '../../settings/settings.ts';
import { privacy as english } from '../../texts/en/privacy.ts';
import { privacy as russian } from '../../texts/ru/privacy.ts';
import { SiteFooter } from '../site-footer.tsx';
import { VisitorBar } from '../visitor-bar.tsx';

export default async function Page() {
  const { heading, lead, readers, removal, kept, account, cookies } = await readTexts({ en: english, ru: russian });

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-5 sm:px-8">
      <VisitorBar />
      <main className="flex flex-1 flex-col gap-8 py-10 *:max-w-160">
        <div className="flex flex-col gap-3">
          <h1 className="text-[clamp(1.75rem,8vw,2.25rem)] leading-tight">{heading}</h1>
          <p className="text-lg text-pretty text-muted-foreground">{lead}</p>
        </div>
        {[readers, removal, kept, account, cookies].map(function draw(part) {
          return (
            <section key={part.heading} className="flex flex-col gap-1">
              <h2 className="text-lg">{part.heading}</h2>
              <p className="leading-relaxed text-pretty">{part.text}</p>
            </section>
          );
        })}
      </main>
      <SiteFooter />
    </div>
  );
}
