# Portfolio website

A plain website: no build step. Open `index.html`, or put this folder on any web host.

- `index.html`: the main page (name, experience, skills, contact)
- `js/projects.js`: the projects
- `cv.html`: the CV, with a button that saves it as a PDF
- `css/site.css`: colours, type and layout
- `css/motion.css`, `js/motion.js` and `js/bubbles.js`: the animation. The skill bubbles are made from the list in `index.html`

After you change a file in `css` or `js`, run `python3 version.py`. It gives the
files a new address, so visitors never get an old copy with a new page.

## Put it online with GitHub Pages

1. Open Settings, then Pages.
2. Under "Build and deployment", choose "Deploy from a branch".
3. Pick `main` and `/ (root)`, then Save. The address appears on the same page after a minute or two.

On a free GitHub account, the repository must be public for this to work.

## Before you share it

1. Replace the sample name, jobs, projects, dates and email in `index.html`, `cv.html` and `js/projects.js`.
2. Delete the "Sample ..." notes at the bottom of both pages.
3. Delete the `noindex` line in `index.html` and `cv.html`, so search engines can find you.

## Licences

`js/three.min.js` is three.js (MIT). The Hind typeface is under the SIL Open Font License.
