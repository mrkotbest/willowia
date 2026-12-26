import { start as english } from '../texts/en/start.ts';
import { start as russian } from '../texts/ru/start.ts';

export default function Page() {
  return (
    <main>
      <h1>Willowia</h1>
      <p lang="en">{english.tagline}</p>
      <p lang="ru">{russian.tagline}</p>
    </main>
  );
}
