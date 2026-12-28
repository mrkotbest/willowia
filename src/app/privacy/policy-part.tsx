import { LinkedText } from './linked-text.tsx';

export interface Part {
  heading: string;
  text?: string;
  points?: string[];
  rest?: string;
}

interface Properties {
  number: number;
  part: Part;
}

// A numbered part of the policy: what it says, its points, and what holds for all of them.
export function PolicyPart({ number, part: { heading, text, points, rest } }: Properties) {
  return (
    <section className="flex flex-col gap-2 leading-relaxed">
      <h2 className="text-lg">{`${number}. ${heading}`}</h2>
      {text !== undefined && <p className="text-pretty"><LinkedText text={text} /></p>}
      {points !== undefined && (
        <ul className="flex list-disc flex-col gap-1 pl-5 marker:text-muted-foreground">
          {points.map(function draw(point: string) {
            return <li key={point} className="text-pretty"><LinkedText text={point} /></li>;
          })}
        </ul>
      )}
      {rest !== undefined && <p className="text-pretty"><LinkedText text={rest} /></p>}
    </section>
  );
}
