'use client';

import { LogOutIcon, ShieldCheckIcon } from 'lucide-react';
import Link from 'next/link';
import { buttonLook } from '../../parts/button-look.ts';
import { Submit } from '../../parts/submit.tsx';
import type { Profile } from '../../sign-in/profile.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { AuthorLetter } from '../account/author-letter.tsx';
import { useSignOut } from '../account/use-sign-out.ts';
import { Row } from './row.tsx';

export function ProfilePane({ profile }: { profile: Profile }) {
  const { settings, site } = useTexts();
  const { name, email } = profile;
  const signOut = useSignOut();

  return (
    <>
      <Row name={settings.signedIn}>
        <div className="flex min-w-0 items-center gap-3">
          <AuthorLetter profile={profile} className="size-9 text-base" />
          <div className="min-w-0">
            {name !== undefined && <p className="truncate">{name}</p>}
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
        </div>
      </Row>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/privacy" className={buttonLook({ kind: 'outline' })}>
          <ShieldCheckIcon />
          {site.privacy}
        </Link>
        <form action={signOut}>
          <Submit kind="outline">
            <LogOutIcon />
            {settings.signOut}
          </Submit>
        </form>
      </div>
    </>
  );
}
