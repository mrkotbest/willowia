'use client';

import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';
import { IconButton } from '../../../parts/icon-button.tsx';
import { useTexts } from '../../../texts/use-texts.ts';
import { tools } from './tools.ts';

// The buttons of the tools, each on while the caret lies in what its tool makes.
export function ToolButtons({ editor }: { editor: Editor }) {
  const { card } = useTexts();
  const pressed: boolean[] | null = useEditorState({
    editor,
    selector: function select({ editor: current }): boolean[] {
      return tools.map(function isOn(tool): boolean {
        return tool.on(current);
      });
    },
  });

  return tools.map(function show(tool, index: number) {
    return (
      <IconButton
        key={tool.name}
        icon={tool.icon}
        name={card.tools[tool.name]}
        kind="quiet"
        size="smallIcon"
        aria-pressed={pressed?.[index]}
        className="aria-pressed:bg-muted"
        onClick={function press(): void {
          tool.run(editor);
        }}
      />
    );
  });
}
