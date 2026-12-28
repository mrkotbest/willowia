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

Google publishes an app only with a link to a privacy policy, so the site has the page `/privacy`. It is a legal text and not our own wording: its parts follow Articles 13 and 14 of the GDPR and the template of the data protection authority of Baden-Württemberg, and the part about Google follows the Google API Services User Data Policy. The operator is named by function and an email address while the site is open by invitation only; before it opens to everyone this is looked at again, together with the processing agreement with Vercel. A change to what is kept or who receives it changes the page too. Rejected: a short page in plain words, which left out the legal bases, the periods and the rights. Rejected: leaving the app in Google's testing mode, where everyone who signs in with Google has to be put on a second list besides the invitation.

Work and browser tests sign in through a small stand-in for WorkOS that runs on the same computer. The site has no code for it: the variables of the WorkOS library lead there, and on Vercel the site refuses to answer while one of them is set. Rejected:

- **A test-only way to sign in**, behind a setting: a door into every book, one wrong value away from being open.
- **The staging environment of WorkOS**: needs a network and a secret, and WorkOS advises against driving its pages from tests.
- **The emulator `@workos/emulate`**: another package, and it cannot refuse a person who was not invited.

The documentation of WorkOS does not say what a person without an invitation sees, so it was tried in staging on 2026-12-27:

- **By email**, a person who was not invited sees the same page as everyone else, "you will get a code if you have an account", and no code arrives. The page is not ours to change. Our start page said beforehand that signing in is by invitation only; the maintainer had that line removed, because it stood in the way of everyone who is invited, and the invitation itself says it.
- **By Google**, a person who was not invited has not been tried. If WorkOS sends them back to us, our own page names the invitation. The stand-in always does that, by email as well, so the test of a refusal shows our page and not what WorkOS does.
- **An invited person** who came in by email first and then chose Google was asked for a code once, and reached the same books. After that Google alone is enough.
- The letter with the invitation came in English and in the name of the WorkOS team, while the pages and the letter with the code were in Russian.

Whether an invited person gets in without using the link of the invitation is not known.
