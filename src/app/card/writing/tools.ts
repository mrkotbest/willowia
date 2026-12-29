import type { Editor } from '@tiptap/core';
import { BoldIcon, ItalicIcon, ListIcon, ListOrderedIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Texts } from '../../../texts/interface.ts';

interface Tool {
  // The name of the tool among the words of the interface.
  name: keyof Texts['card']['tools'];
  icon: LucideIcon;
  // Whether the caret lies in what the tool makes.
  on: (editor: Editor) => boolean;
  run: (editor: Editor) => void;
}

function toggleBold(editor: Editor): void {
  editor.chain().focus().toggleBold().run();
}

function toggleItalic(editor: Editor): void {
  editor.chain().focus().toggleItalic().run();
}

function toggleList(editor: Editor): void {
  editor.chain().focus().toggleBulletList().run();
}

function toggleNumbers(editor: Editor): void {
  editor.chain().focus().toggleOrderedList().run();
}

function inBold(editor: Editor): boolean {
  return editor.isActive('bold');
}

function inItalic(editor: Editor): boolean {
  return editor.isActive('italic');
}

function inList(editor: Editor): boolean {
  return editor.isActive('bulletList');
}

function inNumbers(editor: Editor): boolean {
  return editor.isActive('orderedList');
}

export const tools: Tool[] = [
  { name: 'bold', icon: BoldIcon, on: inBold, run: toggleBold },
  { name: 'italic', icon: ItalicIcon, on: inItalic, run: toggleItalic },
  { name: 'list', icon: ListIcon, on: inList, run: toggleList },
  { name: 'numbers', icon: ListOrderedIcon, on: inNumbers, run: toggleNumbers },
];
