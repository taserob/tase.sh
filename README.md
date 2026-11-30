# tase.sh — tasecode Website

Lightweight, zero-dependency static website for **tasecode**, hosted on **GitHub Pages** with a custom domain (`tase.sh`).

## Structure

- `index.html` — Editorial product overview, unobstructed Desktop (`tase app`) workbench preview, Surfaces hairline strip, Workflow chapter, single-phone Mobile companion showcase, Architecture & Trust ruled grid, and per-user install / links band.
- `docs.html` — Searchable documentation hub with 16 guides (including full third-party attribution & notices), sidebar filter, `Ctrl+K` / `Cmd+K` search palette, on-page TOC scrollspy, and filterable CLI reference.
- `404.html`, `CNAME`, `.nojekyll`, `robots.txt` — GitHub Pages configuration.
- `assets/fonts/` — Self-hosted `Inter.woff2` and `JetBrainsMono.woff2` (with OFL licenses).
- `assets/icons/` — Official `tasecode` SVG icons (`tasecode.svg`, `tasecode-flat.svg`, `tasecode-maskable.svg`).
- `assets/screens/` — Self-hosted retina dark + light WebP captures of the Mobile companion app.

## Local Preview

No build step or dependencies are required:

```sh
python3 -m http.server 8080
```

Then open `http://127.0.0.1:8080`.

## Hosting on GitHub Pages + Porkbun DNS

This repository deploys directly from the `main` branch root (`/`) via GitHub Pages (`.nojekyll` disables Jekyll; `CNAME` binds `tase.sh`).

In Porkbun **Domain Management → DNS Records** for `tase.sh`, add:

| Type | Host | Answer |
| --- | --- | --- |
| `A` | *(blank / root)* | `185.199.108.153` |
| `A` | *(blank / root)* | `185.199.109.153` |
| `A` | *(blank / root)* | `185.199.110.153` |
| `A` | *(blank / root)* | `185.199.111.153` |
| `CNAME` | `www` | `taserob.github.io` |

Optional IPv6 `AAAA` records for the root domain:
- `2606:50c0:8000::153`
- `2606:50c0:8001::153`
- `2606:50c0:8002::153`
- `2606:50c0:8003::153`

Once DNS propagates, enable **Enforce HTTPS** in the repository's **Settings → Pages**.

## When `github.com/taserob/tasecode` goes public

Remove the `.install-status` (`Repository opening soon`) element in `index.html` under `#download`. All download and release URLs already point to `https://github.com/taserob/tasecode`.

## Security Posture

- Zero third-party scripts, fonts, CDNs, cookies, or trackers (`connect-src 'none'`).
- Zero inline `<script>` or inline `style="..."` attributes (`script-src 'self'; style-src 'self'`).
- Safe DOM rendering throughout `scripts/app.js` (no `innerHTML` with dynamic strings).

## Keeping in sync with `tasecode`

Whenever user-facing features, workflows, CLI subcommands, shortcuts, or Mobile/Desktop screens change in `tasecode`, update `index.html`, `scripts/app.js`, `scripts/docs-data.js`, and `assets/screens/` here before considering the work finished. Bump `?v=` query strings in all HTML files when shipping CSS/JS changes.
