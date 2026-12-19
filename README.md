# bismancatholic.app

The public site for the BisMan Catholic apps: https://bismancatholic.app

It holds each app's overview, screenshots, privacy policy and support page, so the app repositories can stay private. Each support page has a contact form that emails the developer, with the public GitHub issue forms under **Issues** as an alternative.

Jekyll builds the site, and a Cloudflare Worker serves it and sends the contact form. There are no Jekyll plugins, external fonts or analytics. The only outside script is Cloudflare Turnstile, on pages with the contact form, to stop spam.

## Layout

```
_config.yml                 site settings (issues_repo, Turnstile site key for local builds)
_layouts/default.html       page shell: header, footer, light and dark styles, Content Security Policy
_layouts/app.html           shared layout for every app page (icon, name, Overview / Privacy / Support tabs)
_includes/screenshots.html  screenshot row for an app's overview page
_includes/contact-form.html the contact form, for the Contact page and support pages
_includes/get-help.html     a support page's form, plus links to the GitHub issue forms
contact/                    Contact page, and the pages the form returns to (sent, problem)
assets/                     site.css, the org logo and icons
index.html                  home page; lists every app automatically
twocents/                   Two Cents: index.md, privacy.md, support.md, icon.png, screenshots/
cana/                       Cana: index.md, privacy.md, support.md, icon.svg
cathedralknights/           Cathedral Knights: index.md, privacy.md, support.md, icon.svg
worker/                     the Worker (index.js) and its tests
wrangler.toml               Worker settings: static assets, custom domain, email and rate limit
.github/workflows/deploy.yml build, test and deploy
.github/ISSUE_TEMPLATE/     public issue forms for all apps
```

## Adding an app

Copy an app folder, for example `cana/`, to a new folder named for the app (lowercase, no spaces), then:

1. Replace the icon (`icon.png` or `icon.svg`, 256×256 or larger).
2. In all three files, set `app:` to the folder name.
3. In `index.md`, fill in the front matter (`app_name`, `tagline`, `summary`, `platforms`, `icon`, `order`, and `app_store_url` once it's on the App Store) and the overview.
4. Add screenshots, if there are any: resize the 6.9" iPhone screenshots from the app's `fastlane/screenshots/en-US` (or its **Screenshots** workflow artifact) to 600 px wide, save them in `<folder>/screenshots/`, and list them under `screenshots:` in `index.md`, each with `file`, `alt` and `caption`. iPad screenshots, resized to 900 px wide, go under `ipad_screenshots:`, and iMessage app screenshots under `messages_screenshots:`. The overview page shows each list in a row that scrolls sideways.
5. Rewrite `privacy.md` from the app's `PRIVACY.md`, saying exactly the same things, and `support.md` from its README. Keep `contact_form: true` in the support page's front matter.
6. Add the app's name to `APPS` in `worker/index.js`, so the contact form accepts it.

The home page, tabs and support forms pick up the new app on their own. The URLs for App Store Connect are then:

- Privacy Policy URL: `https://bismancatholic.app/<folder>/privacy/`
- Support URL: `https://bismancatholic.app/<folder>/support/`

## Keeping the privacy pages in step

Each `privacy.md` must say the same thing as the app's `PRIVACY.md`, reworded only for the web. When an app's `PRIVACY.md` changes, update its page here in the same release, along with the *Last updated* line.

## Working on the site

```sh
bundle install && npm ci
npm test                          # Worker tests
bundle exec jekyll serve          # the pages, at http://localhost:4000 (the form won't send)
cp .dev.vars.example .dev.vars    # once; Cloudflare's test keys, which always pass
npm run dev                       # the whole site through the Worker, at http://localhost:8787
```

Locally, the form uses Turnstile's public test keys, and `wrangler dev` writes the email to a file instead of sending it.

## Hosting on Cloudflare

**Deploy** (`.github/workflows/deploy.yml`) builds the site and tests the Worker on every pull request. On `main` it also deploys the Worker, with the site as its static assets, to `bismancatholic.app`, and copies the secrets into it.

Every request runs the Worker first. It redirects `www.bismancatholic.app` to `bismancatholic.app` (keeping the path), handles the form, and hands everything else to the static files.

How the form works: the browser posts to `/contact/send`. The Worker checks the fields, the hidden honeypot field, a rate limit of 5 messages a minute per IP, and the Turnstile token. Then it emails the message through Cloudflare Email Service from `CONTACT_FROM` to `CONTACT_TO`, with the visitor as Reply-To, and redirects to `/contact/sent/` or `/contact/problem/`. Nothing is stored.

One-time setup in Cloudflare and GitHub:

1. **Domain:** `bismancatholic.app` is a zone in the Cloudflare account. Remove the DNS records that pointed it at GitHub Pages, so the Worker can take the hostname as a custom domain.
2. **Sending address:** in **Compute › Email Service**, onboard `bismancatholic.app` as a sending domain (Cloudflare adds the SPF and DKIM records; incoming mail is unchanged). `CONTACT_FROM` in `wrangler.toml` must be on it.
3. **Your address:** add the address that should get messages as a verified destination address, and confirm the email Cloudflare sends. Sending to it is free on every plan.
4. **Turnstile:** add a widget (Managed) for `bismancatholic.app` and note its site key and secret key.
5. **API token:** create one from the **Edit Cloudflare Workers** template, limited to this account and zone.
6. **GitHub:** under **Settings › Secrets and variables › Actions**, add the variables `CLOUDFLARE_ACCOUNT_ID` and `TURNSTILE_SITE_KEY`, and the secrets `CLOUDFLARE_API_TOKEN`, `CONTACT_TO` (your address from step 3) and `TURNSTILE_SECRET_KEY`.
7. Run **Deploy**. Once the site answers on the Worker, turn off GitHub Pages under **Settings › Pages**, and delete `CNAME`.

Your address and the keys live only in GitHub and the Worker, never in this repository.
