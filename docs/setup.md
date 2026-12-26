# Putting Willowia online

Done once, by a person. No password is copied by hand and none enters the repository. Labels in bold are those Vercel, Neon and GitHub show; they may rename them.

## Vercel

1. Sign up at <https://vercel.com/signup> with GitHub, on the Hobby plan.
2. **Settings → General → Data Preferences**: switch **Improve models with my data** off and press **Save**. Do this before the next step, because it covers only what arrives later.
3. **Create New → Project**, choose `mrkotbest/willowia`, set the framework to **Next.js** and press **Deploy**. While `main` holds no code this first deployment fails; the project is created all the same. If GitHub asks, give access to this repository only.

## The author's database

4. Open <https://vercel.com/marketplace/neon>, then **Install → Create New Neon Account**. Neon may ask to confirm the email address.
5. Region Frankfurt, **Auth** off, the Free plan.
6. Name `willowia-production`, **Credential Types: Long-lived secrets**, then **Create**.
7. **Connect a Project**: choose `willowia`, tick **Production** only, and leave both boxes under **Create database branch for deployment** empty.
8. If the database's settings show **Allowed Environments**, choose **Production only**.

## The database for previews

9. **Integrations → Neon → Manage**, and add another database with the same region and options, named `willowia-previews`.
10. Connect it to `willowia` with **Preview** only, and tick **Preview** under **Create database branch for deployment**.

Nothing from a real book ever goes into this one.

## Removing the databases of closed pull requests

The free plan holds ten branches, one of them the root.

11. Open `willowia-previews` in Neon. Copy its **Project ID** from **Settings**.
12. Leave the project through **All projects**, and in the organisation's **Settings → API keys**, create a **project-scoped** key for `willowia-previews`. Never an organisation or personal key: those open the author's database too.
13. In the GitHub repository, **Settings → Secrets and variables → Actions**: add the secret `NEON_API_KEY` with the key, and the variable `NEON_PROJECT_ID` with the ID.

## Checking

14. In the Vercel project, **Settings → Environment Variables**: the variables of `willowia-production` say Production only, those of `willowia-previews` Preview only.
15. Opening `/health` at the public address shows the newest migration and that Russian search is known.

**Never remove the Neon integration from Vercel.** That deletes both databases.
