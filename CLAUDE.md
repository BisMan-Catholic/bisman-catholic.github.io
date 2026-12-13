# bisman-catholic.github.io: notes for Claude and other coding agents

The public site for the BisMan Catholic apps (https://bisman-catholic.github.io):
each app's overview, privacy policy and support page, so the app repositories
can be private. GitHub Pages builds it with Jekyll straight from `main`.
Read this before changing anything.

## Layout

- `_config.yml`, `_layouts/`, `_includes/`, `assets/`: the site shell.
- One folder per app (`twocents/`, `cana/`, `cathedralknights/`): `index.md`, `privacy.md`,
  `support.md` and the icon. The README's **Adding an app** lists the steps.
- `.github/ISSUE_TEMPLATE/`: the public issue forms for every app.

## Conventions

- An app's display name is `app_name` in its `index.md`. Never use `name`:
  Jekyll sets every page's `name` to its filename, which overrides front matter.
- No plugins, external fonts or scripts, and no analytics.
- Each `privacy.md` says exactly what the app's `PRIVACY.md` says, reworded
  only for the web. When an app's `PRIVACY.md` changes, update its page in
  the same release, with the *Last updated* line.
- The App Store Connect Privacy Policy URL is
  `https://bisman-catholic.github.io/<folder>/privacy/` and the Support URL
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
