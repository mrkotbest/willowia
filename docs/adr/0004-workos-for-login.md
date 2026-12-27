# WorkOS for login

WorkOS AuthKit signs people in to the site and lets them grant an assistant access to their books. It covers both with the least code of our own, and login is the part where a mistake exposes someone's book. Accounts are created by invitation only. WorkOS holds the email and name; books stay in our database.

Rejected:

- **Better Auth**: keeps accounts in our database, but the login and consent pages would be ours to build and keep safe.
- **Clerk**: needs a domain of our own, and its hosted pages are in English only.

The production environment asks for a payment card even within the free allowance, and signing in with Google there needs a Google Cloud client of our own.

## How it is set up

The author signs in with Google or with a code sent by email. The hosted pages of AuthKit follow the browser's language and know Russian. A visitor's own language choice in Willowia cannot be passed to them.

Our database keeps the WorkOS identifier of an account, the languages of the interface, and nothing else about the person. The email and name are inside the sealed session cookie in the author's own browser. WorkOS keeps two separate environments: staging serves previews, production serves the site, and an account of one does not exist in the other.

An invitation is made for the organisation Willowia. An invitation without one can be accepted with any address, so whoever is given the link gets in; with one, an address at Gmail and similar services has to be the invited one. Any other domain lets in every address of that domain.

Work and browser tests sign in through a small stand-in for WorkOS that runs on the same computer. The site has no code for it: the variables of the WorkOS library lead there, and on Vercel the site refuses to answer while one of them is set. Rejected:

- **A test-only way to sign in**, behind a setting: a door into every book, one wrong value away from being open.
- **The staging environment of WorkOS**: needs a network and a secret, and WorkOS advises against driving its pages from tests.
- **The emulator `@workos/emulate`**: another package, and it cannot refuse a person who was not invited.

The documentation of WorkOS does not say what a person without an invitation sees, nor whether an invited one gets in without using the link. Our own page after a failed sign-in therefore names the invitation in every case. Both are to be tried by hand.
