# bisman-catholic.github.io

The public site for the BisMan Catholic apps: https://bisman-catholic.github.io

It holds each app's overview, privacy policy and support page, so the app repositories can stay private. It also takes problem reports and ideas for every app, through the issue forms under **Issues**.

GitHub Pages builds it with Jekyll straight from `main`. There are no plugins, no external fonts or scripts, and no analytics.

## Layout

```
_config.yml             site settings (issues_repo: where the support links point)
_layouts/default.html   page shell: header, footer, light and dark styles
_layouts/app.html       shared layout for every app page (icon, name, Overview / Privacy / Support tabs)
_includes/get-help.html "Report a problem" and "Suggest an idea" buttons for support pages
_includes/screenshots.html  screenshot row for an app's overview page
assets/                 site.css, the org logo and icons
index.html              home page; lists every app automatically
twocents/               Two Cents: index.md, privacy.md, support.md, icon.png
cana/                   Cana: index.md, privacy.md, support.md, icon.svg
cathedralknights/       Cathedral Knights: index.md, privacy.md, support.md, icon.svg
.github/ISSUE_TEMPLATE/ public issue forms for all apps
```

## Adding an app

Copy an app folder, for example `cana/`, to a new folder named for the app (lowercase, no spaces), then:

1. Replace the icon (`icon.png` or `icon.svg`, 256×256 or larger).
2. In all three files, set `app:` to the folder name.
3. In `index.md`, fill in the front matter (`app_name`, `tagline`, `summary`, `platforms`, `icon`, `order`, and `app_store_url` once it's on the App Store) and the overview.
4. Add screenshots, if there are any: resize the 6.9" iPhone screenshots from the app's `fastlane/screenshots/en-US` (or its **Screenshots** workflow artifact) to 600 px wide, save them in `<folder>/screenshots/`, and list them under `screenshots:` in `index.md`, each with `file`, `alt` and `caption`. The overview page shows them in a row that scrolls sideways.
5. Rewrite `privacy.md` from the app's `PRIVACY.md`, saying exactly the same things, and `support.md` from its README.

The home page, tabs and support buttons pick up the new app on their own. The URLs for App Store Connect are then:

- Privacy Policy URL: `https://bisman-catholic.github.io/<folder>/privacy/`
- Support URL: `https://bisman-catholic.github.io/<folder>/support/`

## Keeping the privacy pages in step

Each `privacy.md` must say the same thing as the app's `PRIVACY.md`, reworded only for the web. When an app's `PRIVACY.md` changes, update its page here in the same release, along with the *Last updated* line.
