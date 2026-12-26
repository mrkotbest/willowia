# WorkOS for login

WorkOS AuthKit signs people in to the site and lets them grant an assistant access to their books. It covers both with the least code of our own, and login is the part where a mistake exposes someone's book. Accounts are created by invitation only. WorkOS holds the email and name; books stay in our database.

Rejected:

- **Better Auth**: keeps accounts in our database, but the login and consent pages would be ours to build and keep safe.
- **Clerk**: needs a domain of our own, and its hosted pages are in English only.

The production environment asks for a payment card even within the free allowance, and signing in with Google there needs a Google Cloud client of our own.
