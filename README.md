# SayMute website

Static landing page for SayMute. Plain HTML, CSS and JavaScript. No build step and no Node.

## Run locally

```bash
cd saymute-web
python3 -m http.server 8080
```

Open http://localhost:8080. Use a local server rather than opening the file directly, so `404.html` and absolute paths behave the way they will once deployed.

## Files

| File | What it is |
|---|---|
| `index.html` | The page: hero, providers, benefits, tagline reveal, how it works, connections, FAQ, download section |
| `styles.css` | All styling. Design tokens (colours, spacing, radius) are at the top in `:root` |
| `main.js` | Navigation, scroll reveals, hero waveform, hero app demo, tagline reveal |
| `404.html` | Branded not found page |
| `assets/` | Logos (light and dark), favicon, app icon, share image |
| `downloads/` | Where the macOS and Windows installers go |

## Before you launch

- **Download links.** The two buttons in `index.html` (`data-platform="mac"` and `data-platform="windows"`, in the hero and the final section) point to `downloads/SayMute.dmg` and `downloads/SayMute-setup.exe`. Add the files or change the URLs.
- **Open graph image.** `og:image` in `index.html` must be an absolute URL once you have a domain.
- **Terms.** The footer Terms item is disabled until a terms page exists. Privacy links to the FAQ answer about audio.
- **Claims.** Check the copy against the product, especially the privacy FAQ ("built to transcribe speech on your computer") and the Early access and Planned labels in the Connections section.
- **Unsigned builds.** The page tells visitors that early builds are unsigned. Remove that note once you sign the apps.

## Design notes

- Typeface is Geist from Google Fonts. Fallback is the system font.
- Scroll reveals, the tagline reveal and the hero demo all respect `prefers-reduced-motion`.
- The hero waveform is drawn on a canvas using the logo's own bar heights and colours.

## Deploy

Any static host works: GitHub Pages, Netlify, Vercel or Cloudflare Pages. Publish the folder as is. Most hosts serve `404.html` automatically.
