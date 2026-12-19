# bismancatholic.app: notes for Claude and other coding agents

The public site for the BisMan Catholic apps (https://bismancatholic.app):
each app's overview, screenshots, privacy policy and support page, so the app
repositories can be private. Jekyll builds it, and a Cloudflare Worker serves
it and sends the contact form; the Deploy workflow does both from `main`.
Read this before changing anything.

## Layout

- `_config.yml`, `_layouts/`, `_includes/`, `assets/`: the site shell.
- One folder per app (`twocents/`, `cana/`, `cathedralknights/`): `index.md`, `privacy.md`,
  `support.md` and the icon. The README's **Adding an app** lists the steps.
- `worker/index.js` and `wrangler.toml`: the Worker. It runs first for every
  request: it redirects `www.` to the bare domain, handles `POST /contact/send`,
  and hands everything else to the static files from `_site/`.
  `npm test` runs its tests. README › Hosting on Cloudflare has the setup.
- `.github/ISSUE_TEMPLATE/`: the public issue forms for every app.

## Conventions

- An app's display name is `app_name` in its `index.md`. Never use `name`:
  Jekyll sets every page's `name` to its filename, which overrides front matter.
- No plugins, external fonts or scripts, and no analytics. The one exception
  is Cloudflare Turnstile, loaded only on pages with `contact_form: true`,
  whose Content Security Policy the default layout widens to allow it.
- The contact form's recipient (`CONTACT_TO`), the Turnstile keys and the
  Cloudflare account ID live in GitHub secrets and variables and the Worker,
  never in the repo.
- Each `privacy.md` says exactly what the app's `PRIVACY.md` says, reworded
  only for the web. When an app's `PRIVACY.md` changes, update its page in
  the same release, with the *Last updated* line.
- The App Store Connect Privacy Policy URL is
  `https://bismancatholic.app/<folder>/privacy/` and the Support URL
  `.../<folder>/support/`; never rename a published folder.

## Shared rules (BisMan-Catholic repos that aren't apps)

- Author commits as `Donavan Becker <donavan.becker@icloud.com>`. Credit an
  AI assistant with a `Co-Authored-By:` trailer if you like, never as the
  author. Subject lines are plain and imperative, with no `fix:`/`feat:`
  prefixes.
- Commit and push only when asked, and ask Donavan before every push. Push
  fast-forward only: never force-push or rewrite history.
- Never put personal details in the repo beyond what it exists to hold: no
  email addresses, account or device identifiers, Team IDs or keys.
- A workflow here starts with `# Repo-specific: <why>`. The issue and pull
  request templates, CONTRIBUTING, SECURITY and SUPPORT come from
  [BisMan-Catholic/.github](https://github.com/BisMan-Catholic/.github).
