'use client';

import { LogOutIcon, ShieldCheckIcon } from 'lucide-react';
import Link from 'next/link';
import { buttonLook } from '../../parts/button-look.ts';
import { Submit } from '../../parts/submit.tsx';
import type { Profile } from '../../sign-in/profile.ts';
import { leave } from '../actions.ts';
import type { Texts } from './offers.ts';
import { Row } from './row.tsx';

interface Properties {
  texts: Texts;
  privacy: string;
  profile: Profile;
}

export function ProfilePane({ texts, privacy, profile: { name, email } }: Properties) {
  return (
    <>
      <Row name={texts.signedIn}>
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/12 text-base font-semibold text-primary uppercase">{(name ?? email).slice(0, 1)}</span>
          <div className="min-w-0">
            {name !== undefined && <p className="truncate">{name}</p>}
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
        </div>
      </Row>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/privacy" className={buttonLook({ kind: 'outline' })}>
          <ShieldCheckIcon />
          {privacy}
        </Link>
        <form action={leave}>
          <Submit kind="outline">
            <LogOutIcon />
            {texts.signOut}
          </Submit>
        </form>
      </div>
    </>
  );
}
