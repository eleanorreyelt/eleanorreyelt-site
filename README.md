# eleanorreyelt.com

Eleanor Reyelt's portfolio website: plain HTML and CSS, hosted free on GitHub Pages.

## What's in here

| File | What it is |
|---|---|
| `index.html` | Home page |
| `paintings.html`, `textiles.html` | Grid galleries. Click a picture to see it large with its details. |
| `installation.html`, `print.html` | Side-scrolling galleries, one row per project. |
| `about.html`, `press.html`, `shop.html`, `contact.html` | The other pages. |
| `style.css` | All the colors, fonts and spacing. The pink is `--pink: #ff78aa` at the top. |
| `site.js` | Menu on phones, sliders, the big-picture viewer. You shouldn't need to touch it. |
| `images/`, `video/`, `files/` | Pictures, videos and PDFs. |
| `assets-to-download.txt` | The list used to copy files over from Wix (one time only). |

## Editing a page

Open the `.html` file on GitHub, click the pencil icon, change the text, then click **Commit changes**. The live site updates in a minute or two.

**Adding a painting:** upload the photo into `images/paintings/`, then in `paintings.html` copy one whole `<figure class="work"> … </figure>` block, paste it where you want the new one, and change the file name, title and description inside it.

## Things still to set up

1. **Contact form and mailing list.** GitHub Pages can't send email by itself. Make a free account at formspree.io, create a form, and replace `YOUR_FORM_ID` in `contact.html` (it appears twice) with the id Formspree gives you. Messages will then arrive in your email.
2. **Shop.** Right now each print has an "Order this print" button that opens the contact form with the print's name filled in. Taking card payments needs a separate service (for example Stripe payment links, Shopify, or Etsy).
3. **Your domain.** Once the site looks right on GitHub, eleanorreyelt.com can be pointed at it (Settings → Pages → Custom domain, plus a DNS change where the domain is registered).

> Note: the older **Import from Figma** workflow in the Actions tab is from an earlier experiment. Running it would copy the Figma version's files on top of this site, so leave it alone (or delete `.github/workflows/import-from-figma.yml`).
