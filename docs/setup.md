# Putting Willowia online

Done once, by a person. No password of a database is copied by hand, and nothing secret enters the repository. The keys of WorkOS are copied by hand, from its page straight into Vercel. Labels in bold are those Vercel, Neon and GitHub show; they may rename them.

## Vercel

1. Sign up at <https://vercel.com/signup> with GitHub, on the Hobby plan.
2. **Settings → General → Data Preferences**: switch **Improve models with my data** off and press **Save**. Do this before the next step, because it covers only what arrives later.
3. **Create New → Project**, choose `mrkotbest/willowia`, set the framework to **Next.js** and press **Deploy**. This first deployment fails, because there is no database yet; the project is created all the same. If GitHub asks, give access to this repository only.

## The author's database

4. Open <https://vercel.com/marketplace/neon>, then **Install → Create New Neon Account**. Neon may ask to confirm the email address.
5. Region Frankfurt, **Auth** off, the Free plan.
6. Name `willowia-production`, **Credential Types: Long-lived secrets**, then **Create**. Leave **Connection Name** empty wherever it is offered: a prefix would rename the variables the site reads.
7. **Connect a Project**: choose `willowia`, tick **Production** only, and leave both boxes under **Create database branch for deployment** empty.
8. If the database's settings show **Allowed Environments**, choose **Production only**.

## The database for previews

9. **Integrations → Neon → Manage**, and add another database with the same region and options, named `willowia-previews`.
10. Connect it to `willowia` with **Preview** only, and tick **Preview** under **Create database branch for deployment**.

Nothing from a real book ever goes into this one. Its project ID also stands in `src/database/environment.ts`, so that a preview refuses any other database: change it there if this database is ever created anew.

The site gets the variables only when it is deployed again: in Vercel, **Deployments**, open the menu of the latest one and press **Redeploy**.

## Removing the databases of closed pull requests

The free plan holds ten branches, one of them the root.

11. Open `willowia-previews` in Neon. Copy its **Project ID** from **Settings**.
12. Leave the project through **All projects**, and in the organisation's **Settings → API keys**, create a **project-scoped** key for `willowia-previews`. Never an organisation or personal key: those open the author's database too.
13. In the GitHub repository, **Settings → Secrets and variables → Actions**: add the secret `NEON_API_KEY` with the key, and the variable `NEON_PROJECT_ID` with the ID.

## Protecting `main`

14. In the GitHub repository, **Settings → Rules → Rulesets → New branch ruleset**: name `main`, status **Active**, target **Default branch**, and nobody who may bypass it.
15. Tick **Restrict deletions**, **Block force pushes**, **Require a pull request before merging** with no approvals, and **Require status checks to pass** with the check `checks`. Leave Vercel's own check out: the weekly package update has no preview.

## Signing in

Steps 16 to 27 come before the pull request that adds signing in is merged: without the keys the build on Vercel fails, and the site stays as it was. A preview built before step 21 is started again with **Redeploy**.

WorkOS has two environments, switched at the top of its dashboard. **Staging** serves previews, **Production** serves the site. Settings, keys and invited people are separate, so steps 17 to 22 are done in each.

16. Sign up at <https://dashboard.workos.com/signup>. To open **Production**, WorkOS asks for a payment card; it charges nothing at this size.
17. **Authentication → Methods**: enable **Magic Auth**, and switch **Email + Password** off. Under **Providers** leave only **Google** on: Staging starts with Microsoft, GitHub and Apple as well.
18. **Authentication → Features → Sign-up → Manage**: switch **Enable** off and save. From now on only invited people get in. Under **Localization** set the **Fallback language** to Russian: a letter with an invitation is written in it. The letters also carry the name of the WorkOS team, so call the team `Willowia`.
19. **Applications →** the application **→ Redirects**:

    | Row | Production | Staging |
    |---|---|---|
    | Redirect URIs, the default | `https://willowia.vercel.app/callback` | `https://willowia.vercel.app/callback` |
    | Redirect URIs, one more | none | `https://willowia-*-mrkotbests-projects.vercel.app/callback` |
    | Initiate login URI | `https://willowia.vercel.app/sign-in` | `/sign-in` at the address of the preview being checked, because the link of an invitation leads there |
    | Sign-out URIs, the default | `https://willowia.vercel.app` | the same |

    Signing out of a preview therefore ends on the public site. WorkOS allows no pattern there.
20. **Organizations → Create organization**: name `Willowia`, no domain.
21. In Vercel, **Settings → Environment Variables**, add three variables of the type **Secret**, for **Production** only with the values of Production, and once more for **Preview** only with the values of Staging:
    - `WORKOS_CLIENT_ID` and `WORKOS_API_KEY`, from **API keys** in WorkOS;
    - `WORKOS_COOKIE_PASSWORD`, a random text of your own, different in the two. PowerShell makes one: `[Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))`.

    Never add `WORKOS_API_HOSTNAME`, `WORKOS_API_PORT` or `WORKOS_API_HTTPS`: the next build then fails.
22. **Users → Invitations → Invite user**: the person's address, `Willowia` under **Organization**, and the role **Member**. Without the organisation the link lets in whoever holds it. An invitation holds for 7 days.

### Google, for Production only

Staging signs in with Google at once, with credentials of WorkOS.

23. In WorkOS, Production: **Authentication → Providers → Google → Manage**. Copy the **Redirect URI**.
24. At <https://console.cloud.google.com>, create a project `willowia` and open **Google Auth Platform**. Give the app's name and an address for contact, and choose the audience **External**.
25. **Clients → Create client → Web application**. Under **Authorized redirect URIs** add the one from step 23, then **Create**. Copy the client ID and the client secret.
26. Back in WorkOS choose **Your app's credentials**, paste both and save.
27. In Google, **Branding**: home page `https://willowia.vercel.app`, privacy policy `https://willowia.vercel.app/privacy`, and `willowia.vercel.app` as one more authorised domain. Leave the logo out: with one Google wants to review the app. Save, then **Audience → Publish app**, which stays grey until the links are there. Google accepted them before the page was online.

Google deletes a client that nobody has used for six months.

## Checking

28. In the Vercel project, **Settings → Environment Variables**: the variables of `willowia-production` say Production only, those of `willowia-previews` Preview only.
29. After the first preview, **Branches** of `willowia-previews` in Neon shows `preview/` with the name of the git branch, and `willowia-production` still has only `main`.
30. Opening `/health` at the public address shows the newest migration and that Russian search is known. In the Vercel project, **Settings → Cron Jobs** lists `/purge`, once a day: it empties the trash of what has lain there for 30 days.

31. On a preview, with an address invited in Staging: sign in by email and by Google, add a book, sign out and in again.
32. On a preview, with an address that was not invited: nobody gets in. By email the person is told to wait for a code, and none comes. Google has not been tried this way: note what happens in `docs/adr/0004-workos-for-login.md`.
33. After the merge, at the public address, with an address invited in Production: the same as in step 31. Only here does Google use our own client.

## Assistants

Steps 34 to 36 come before the pull request that lets assistants in is merged: without step 36 the build on Vercel fails, and the site stays as it was. A preview built before step 36 is started again with **Redeploy**. Steps 34 and 35 are for Production only, because Vercel closes previews to visitors and no assistant reaches one. Step 36 is done in both environments. Whoever sets everything up anew does steps 34 to 36 before **Checking**.

34. In WorkOS, **Connect → Configuration → MCP**: under **CIMD clients** press **Enable**. Set its **Inactivity timeout** to 180 days, the longest the page accepts: it starts at 2 days, and by its name an author who does not write for a weekend would have to connect again. Leave **Access token duration** at 5 minutes and **Maximum session length** at 365 days. How long an assistant really stays connected has not been seen yet: the [documentation of WorkOS](https://workos.com/docs/authkit/mcp) says that neither the inactivity timeout nor the maximum session length applies to an assistant. Leave **DCR clients** disabled: ChatGPT and Claude do without it, and through it every connection would leave one more application behind.
35. On the same page, **MCP resource indicators → Edit MCP resources**: add `https://willowia.vercel.app/mcp` and choose **Set as default** in the menu beside it. Without this address Willowia turns every assistant away. Leave **External sign-in URI** on the tab **Standalone** as it is, not configured.
36. **Domains** shows, for AuthKit, a domain that ends with `.authkit.app`. In Production it is `willowia.authkit.app`, chosen under **Configure AuthKit domain → AuthKit subdomain**, because the author sees it when she signs in; **Custom domain** beside it costs money. Do not change it later: Willowia would turn every assistant away until the variable below is changed too and the site deployed again, and then each would have to be connected anew. In Vercel add the variable `WORKOS_AUTHKIT_DOMAIN`: `https://`, the domain, and nothing after it. Production gets the domain of Production, Preview that of Staging.

Then the author connects an assistant, once. She has to have signed in on the site before.

37. **ChatGPT**, in a browser and not on the phone: <https://chatgpt.com/plugins>, the plus button, **Add custom MCP server**. Name `Willowia`, address `https://willowia.vercel.app/mcp`, authentication **OAuth**. Accept the warning, press **Create as a plugin** and sign in, then start a new chat. When the tools of Willowia change, press **Refresh** there and start a new chat again.
38. **Claude**: <https://claude.ai/customize/connectors>, **Add → Add custom connector**, the same address, then **Connect**. This has not been tried yet: note what happens in `docs/adr/0003-assistants-connect-over-mcp.md`. Claude Code is connected in a terminal: `claude mcp add --transport http willowia https://willowia.vercel.app/mcp`, then `claude mcp login willowia`. The first command holds for the folder it is given in.

To cut an assistant off from every author, delete its application in WorkOS under **Connect → Applications**. It may still get in for up to five minutes, and comes back if an author signs in with it again. Leave the application of the site alone: without it nobody signs in.

**Never remove the Neon integration from Vercel.** That deletes both databases.
