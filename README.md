# Portfolio website

A plain website: HTML, CSS and JavaScript, with nothing to install. Open `index.html`, or put this folder on any web host.

## The pages

| Page | What is on it |
| --- | --- |
| `index.html` | Start: name, projects, how I got here, skills |
| `work.html` | All projects at a glance |
| `harbour.html`, `koi.html`, `kelp.html` | One page for each project, with a small version to try |
| `about.html` | About me |
| `cv.html` | The CV, with a button that saves it as a PDF |
| `contact.html` | Email address, and a note that opens in the visitor's own email app |
| `404.html` | Shown when an address does not exist |

## Changing things

- **Words on one page:** change them in that page. The projects on the start page are in `js/projects.js`.
- **The menu, the footer, and the lines in `<head>` that every page shares:** change them once in `parts/`.
- **Colours, type and layout:** `css/site.css` for all pages, `css/pages.css` for the inner pages, `css/cv.css` for the CV.
- **Animation:** `css/motion.css` and `js/motion.js`. The skill bubbles are made from the list in `index.html`.

After a change in `parts`, `css` or `js`, run this:

    python3 build.py

It puts the shared parts into every page. It also gives changed files a new address,
so visitors never get an old file with a new page.

### Adding a project

1. Copy `kelp.html` to a new file, and change the words. If there is nothing to try,
   delete the first `<section>` and the line with `js/kelp.js`.
2. Add the project to `work.html` and to `js/projects.js`.
3. Run `python3 build.py`.

The object in the water is set by `data-shapes`: `ring`, `fish`, `frond`, `boat`, `bottle`, `drop`, `jelly` or `shell`.

## Put it online with GitHub Pages

1. Open Settings, then Pages.
2. Under "Build and deployment", choose "Deploy from a branch".
3. Pick `main` and `/ (root)`, then Save. The address appears on the same page after a minute or two.

On a free GitHub account, the repository must be public for this to work.

With your own domain, change `SITE` in `build.py` to `"/"` and run it once more. The "not found" page needs it.

## Before you share it

1. Replace the sample name, jobs, projects, dates and email. They are in every page, in `js/projects.js`, and in `parts/nav.html` and `parts/footer.html`.
2. Delete the "Sample ..." line in `parts/footer.html` and at the bottom of `cv.html`.
3. Delete the `noindex` line in `parts/head.html`, so search engines can find you.
4. Run `python3 build.py`.

## Licences

`js/three.min.js` is three.js (MIT). The Hind typeface is under the SIL Open Font License.
