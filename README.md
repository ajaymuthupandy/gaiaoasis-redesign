# Gaia-Oasis redesign

A static redesign of www.gaia-oasis.com. It keeps the site's own fonts, colours, copy and photography.

## Structure

```
src/partials/   head, header (with the full-site menu), footer
src/pages/      one file per page; a JSON comment at the top sets the title, description and OG image
src/images.json image sizes, used to write width/height/srcset
assets/css/main.css   all styles; brand tokens are at the top
assets/js/main.js     header state, menu, scroll reveal, activity preview, photo-tour lightbox
assets/img/           WebP copies of the live site's photos (full size and 800w)
*.html          built pages (generated: don't edit these, edit src/)
_source/        reference capture of the live theme (HTML, style.css, original images)
```

Build after editing anything in `src/`:

```
node build.mjs
```

In page sources, `{{img name "alt text"}}` writes a responsive `<img>` and `{{arrow}}` writes the arrow icon.

## Brand tokens (from wp-content/themes/v2.3/style.css)

| Token | Value | Live-site use |
|---|---|---|
| `--orange` | `#f90` | page titles, links, highlighted menu item |
| `--olive` / `--olive-mid` / `--olive-dark` | `#8b8764` / `#7d7a5a` / `#797653` | nav hover, sub-menus, buttons |
| `--ink` | `#2b2b2b` | body text |
| `--cream` | `#fffcd7` | the content panel (cream-transparent.png) |
| `--cream-deep` | `#e8e5c0` | that panel as it renders over the olive |
| Display font | Century Gothic, bold, uppercase | `.entry-title` |
| Body font | Lato 400/700/900 | body |

## Pages

Rebuilt: Home, Pantai Beach Resort, Abasan Mountain Retreat, Gaia Foundation, Activities & Facilities, Rates & Promotions, Reservations (with Contact and Getting here). Every other menu item still links to its live page. The booking, enquiry and payment forms link to the existing WordPress forms (Contact Form 7), so those keep working unchanged.
