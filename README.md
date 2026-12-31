# Netflix-style theme for Jellyfin

A dark, Netflix-like look for the Jellyfin 12 web client: a large banner, rows of posters, full-width movie pages and one menu next to your avatar.

**[Try the interactive demo](https://tholeb.github.io/jellyfin-nexflix-ui/)**

![Home page](docs/home.jpg)

![Rows of posters](docs/rows.jpg)

| Menu | Search (optional script) |
| --- | --- |
| ![Menu under the avatar](docs/menu.jpg) | ![Search field with suggestions](docs/search.jpg) |

| Movie page | Login page |
| --- | --- |
| ![Movie page](docs/movie.jpg) | ![Login page](docs/login.jpg) |

The screenshots come from a test server with made-up titles.

## Setup

1. In Jellyfin, open **Dashboard > Branding** and save a copy of your current Custom CSS.
2. Replace it with this line, then save:

   ```css
   @import url("https://cdn.jsdelivr.net/gh/tholeb/jellyfin-nexflix-ui@master/netflix.css");
   ```

3. Reload the page with Ctrl+F5.

Users must be on Jellyfin's **Dark** theme. To undo everything, paste your old CSS back.

### Your logo and settings

Set them again below the import. All the settings are at the top of [`netflix.css`](netflix.css).

```css
@import url("https://cdn.jsdelivr.net/gh/tholeb/jellyfin-nexflix-ui@master/netflix.css");

:root {
  --nf-logo: url("https://example.com/logo.png"); /* about 4 times wider than tall */
  --nf-red: #e50914;       /* progress bars, reviews, sign-in button */
  --nf-hover-scale: 1.06;  /* poster zoom on hover, 1 = off */
  --nf-bar-opacity: 0.88;  /* top bar background when scrolled */
  --nf-radius: 8px;        /* poster corners */
}
```

### Login page without a password form

If everyone signs in with single sign-on or Quick Connect, add a second import right after the first:

```css
@import url("https://cdn.jsdelivr.net/gh/tholeb/jellyfin-nexflix-ui@master/login-sso.css");
```

It hides the password form and puts your login message, with its sign-on button, first.

![Login page without the password form](docs/login-sso.jpg)

> [!WARNING]
> This only hides the form. Password login stays enabled on the server. To show the form again on the login page, run this in the browser console:
> `document.querySelector('.manualLoginForm').style.display = 'block'`

### Optional scripts

CSS cannot do these. Install the [JavaScript Injector](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector) plugin and restart Jellyfin. Then, for each script, choose **Add Script**, paste the file, tick **Enabled** and save.

| Script | What it does |
| --- | --- |
| [`search.js`](scripts/search.js) | The search button opens a field with suggestions |
| [`footer.js`](scripts/footer.js) | Small footer under the home rows. Set your server's name at the top of the file. |
| [`section-titles-fr.js`](scripts/section-titles-fr.js) | French titles for some Home Screen Sections rows |

## Plugins

None is required. The theme also styles these:

- [Media Bar](https://github.com/IAmParadox27/jellyfin-plugin-media-bar): the home banner. Media Bar Enhanced has a different layout and does not fit.
- [Home Screen Sections](https://github.com/IAmParadox27/jellyfin-plugin-home-sections): the upcoming and discover rows.
- [Jellyfin Enhanced](https://github.com/n00bcodr/Jellyfin-Enhanced): review cards, active streams and request pages.

## Demo

The [demo page](https://tholeb.github.io/jellyfin-nexflix-ui/) is an interactive preview made with Claude. It lets you try the settings and copy the result. GitHub Pages serves it from [`docs/index.html`](docs/index.html).

![Demo page](docs/demo.jpg)

The demo holds its own copy of `netflix.css` and `search.js`, so update both when you change either file.

## Updates

jsDelivr can keep an old version of a branch for up to 12 hours, and browsers for longer. To pin a version, replace `@master` with a commit hash.

## What was tested

A local Jellyfin 12.4 with Media Bar: home, movie page, library, search, login and player. The Home Screen Sections and Jellyfin Enhanced parts were checked on sample cards and buttons, not with the plugins running. The Legacy display mode is untested.

## Credits

The first version was built on the Abyss theme, which is no longer loaded. The Inter font comes from Google Fonts. This is a fan-made look, not affiliated with Netflix or Jellyfin.
