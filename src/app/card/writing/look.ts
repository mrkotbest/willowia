import { cn } from 'cn';
import { fieldLook } from '../../../parts/field-look.ts';

// What a text looks like, in one place so that the field it is written in and the page it is read on agree.
export const prose: string = 'font-reading text-reading break-words whitespace-pre-wrap [&>*+*]:mt-3 [&_li>*+*]:mt-1 [&_li+li]:mt-1 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6';

// The words of a text where it is written, and the room around them; the same wherever they stand,
// so that nothing changes its height when one stands in for another.
export const writingRoom: string = 'flex-1 px-2.5 pt-2 pb-1';

export const writingLook: string = cn(prose, writingRoom, 'outline-none');

// The height of a field with its toolbar, so that nothing jumps while the editor is on its way.
const fieldHeight: string = 'min-h-22';

// The bar under a text is as high as the buttons it holds, which a finger makes larger.
export const barLook: string = 'h-9 shrink-0 pointer-coarse:h-10';

// The look of any other field, around a text and the tools under it; the ring shows while the focus is anywhere inside.
export const frameLook: string = cn(fieldLook, 'group/field flex h-auto flex-col px-0 py-0 pointer-coarse:h-auto focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50', fieldHeight);
