import { Shape } from '../../parts/shape.tsx';
import { readTexts } from '../../settings/settings.ts';
import { shelf as english } from '../../texts/en/shelf.ts';
import { shelf as russian } from '../../texts/ru/shelf.ts';
import { coversLook } from './covers-look.ts';
import { showcaseLook } from './showcase-look.ts';

const COVERS: number[] = [1, 2, 3, 4, 5];

// The shelf until its books have arrived.
export async function ShelfShapes() {
  const { loading } = await readTexts({ en: english, ru: russian });

  return (
    <div role="status" aria-label={loading} className="flex flex-col gap-10">
      <div className={showcaseLook}>
        <Shape className="aspect-2/3 w-36 max-sm:mx-auto sm:w-52 lg:w-60" />
        <div className="flex flex-col gap-4">
          <Shape className="h-10 w-2/3" />
          <Shape className="h-5 w-1/3" />
          <Shape className="h-9 w-36" />
        </div>
      </div>
      <div className={coversLook}>
        {COVERS.map(function draw(cover: number) {
          return <Shape key={cover} className="aspect-2/3" />;
        })}
      </div>
    </div>
  );
}
