# Arboria website

Static site with no build step and no frameworks, made for GitHub Pages behind Cloudflare.

```
index.html      Homepage
legal/terms.md    ← EDIT THIS to change the Terms & Conditions
legal/privacy.md  ← EDIT THIS to change the Privacy Policy
terms.html      Page design for /terms   (loads legal/terms.md)
privacy.html    Page design for /privacy (loads legal/privacy.md)
404.html        "Page not found"
home.html, contact.html, reelfavours.html, our-services/, our-products/
                Old Google Sites addresses → forward to the right part of the new homepage
assets/site.css Styles (brand colours are at the top, in :root)
assets/site.js  Mobile menu, booking bar, FAQ (~2 KB; the site works without it)
assets/legal.js Turns the markdown files into the Terms / Privacy pages
preview.py      Local preview
assets/fonts/   Self-hosted Cormorant Garamond + League Spartan
assets/img/     Photos, logo, leaf sprig (optimised copies)
assets/video/   Gallery video
sample photos/  Your originals: kept on this PC only (in .gitignore, never uploaded)
CNAME           www.arboriasg.com
```

## Preview locally
From this folder, run: `python preview.py`, then open http://127.0.0.1:8765
To test on your phone (same Wi-Fi), run it with the `HOST` environment variable set to `0.0.0.0` and open `http://<this PC's IP>:8765`.
(It handles addresses like `/terms` the same way GitHub Pages does.)

## Adding photos
Each placeholder in `index.html` has a comment above it with the `<img>` tag to use. Example:

```html
<!-- before -->
<div class="ph" role="img" aria-label="..."><span>...</span></div>
<!-- after -->
<img class="photo" src="assets/img/hero.jpg" alt="Guests building keychains at an Arboria booth" width="960" height="1200" loading="lazy">
```

Keep the pages fast:
- Export as **JPEG** (or WebP) at about 1200px on the long edge, quality ~80 (squoosh.app works well). Aim for under 200 KB each.
- When you replace a photo but keep its file name, add or bump `?v=2` on its `src` so phones don't show the old cached one.
- Keep the `width` and `height` attributes so the page doesn't jump while it loads.
- Use `loading="lazy"` on every image **except** the hero. The hero gets `fetchpriority="high"` instead.
- In the gallery, keep the `tall` and `wide` classes on the tiles that have them.

## Deploy: GitHub Pages + Cloudflare
1. **GitHub → Settings → Pages:** Source *Deploy from a branch*, branch `main`, folder `/ (root)`. Custom domain `www.arboriasg.com` (the `CNAME` file already says this).
2. **Verify the domain (recommended):** GitHub profile → Settings → Pages → *Add a domain* → `arboriasg.com`. Add the TXT record it shows in Cloudflare DNS, then click Verify. This stops anyone else from claiming your domain on GitHub.
3. **Cloudflare DNS for arboriasg.com.** Delete the old Google Sites records (`www` → `ghs.googlehosted.com`, and any Google A records on `@`), then add:

   | Type | Name | Content | Proxy |
   |---|---|---|---|
   | CNAME | `www` | `<github-username>.github.io` | DNS only (grey cloud) |
   | A | `@` | `185.199.108.153` | DNS only |
   | A | `@` | `185.199.109.153` | DNS only |
   | A | `@` | `185.199.110.153` | DNS only |
   | A | `@` | `185.199.111.153` | DNS only |

   GitHub then serves www.arboriasg.com and redirects arboriasg.com to it.
   **Do not touch the MX / TXT (SPF, DKIM) records**: those keep contact@arboriasg.com working.
4. Wait until Pages shows *"DNS check successful"* and the certificate is issued (usually 15 minutes to a few hours), then tick **Enforce HTTPS**.
5. Optional, after HTTPS works: switch the records to *Proxied* (orange cloud) and set Cloudflare **SSL/TLS → Full**. Never use *Flexible*: it causes a redirect loop.
6. In **Google Sites**: Settings → Custom domains → remove arboriasg.com, once the new site is live.

## Updating the Terms / Privacy text
Edit `legal/terms.md` or `legal/privacy.md`. They're plain markdown, so you can edit them right on github.com: open the file, click the pencil, then **Commit changes**. The live site updates within a minute or two. You never need to touch `terms.html` or `privacy.html`.

- The first `# ` line is the page title. The line under it is the version line, so update it when the text changes.
- `## ` headings appear automatically in the section menu at the top of the page.
- Each file starts with a short editing cheat-sheet. It isn't shown on the website.

The text was copied word for word from the old Google Sites pages (version 2026-11-04).
