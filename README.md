# School portal web addresses (free GitHub Pages)

This repository gives every school a short, easy web address, for example

    https://YOUR-GITHUB-NAME.github.io/royalhill/

The page opens that school's own portal (its Google Apps Script web app) full screen.
No school data and none of the portal's code is in this repository — it only holds
the list of schools and their links, so it is safe for it to be **public**
(free GitHub Pages only works for public repositories).

## One-time set-up

1. Sign in to github.com and click **New repository**.
   * Repository name: **YOUR-GITHUB-NAME.github.io** (your exact GitHub user name, all small letters).
     This gives the short addresses above.
   * Choose **Public**. Click **Create repository**.
2. Click **uploading an existing file** and drag in everything from this folder:
   `schools.json`, `README.md`, the `site` folder and the `tools` folder. Click **Commit changes**.
3. The `.github` folder starts with a dot, so some computers hide it and it may not upload.
   Add it by hand: **Add file → Create new file**, type the name
   `.github/workflows/pages.yml`, paste in the contents of that file from this folder, and click
   **Commit changes**.
4. Open **Settings → Pages**. Under **Build and deployment → Source**, choose **GitHub Actions**.

## Adding a school

1. In the school's Apps Script project: **Deploy → Manage deployments**, copy the **Web app URL**
   (it ends in `/exec`).
2. On GitHub, open `schools.json`, click the pencil (Edit) and add the school:

```json
{
  "siteTitle": "School Portals",
  "showListOnHomePage": false,
  "schools": [
    {
      "slug": "royalhill",
      "name": "Royal Hill Academy",
      "town": "Abesim, Sunyani",
      "colour": "#1e4fbf",
      "portalUrl": "https://script.google.com/macros/s/AKfy...the-school-link.../exec"
    },
    {
      "slug": "grace",
      "name": "Grace Preparatory School",
      "town": "Techiman",
      "colour": "#7b1e3a",
      "portalUrl": "https://script.google.com/macros/s/AKfy...another-link.../exec"
    }
  ]
}
```

   * **slug** – the end of the web address: small letters, numbers or `-` only (`royalhill` →
     `…github.io/royalhill/`).
   * Put a comma between schools, as above.
3. Click **Commit changes**. After 1–2 minutes the address works. Watch progress under the
   **Actions** tab (a green tick = done; a red cross = open it to read what to fix in `schools.json`).
4. Give the school its address. Parents and pupils can add it to their phone's Home screen.

`showListOnHomePage`: `false` keeps the home page (`…github.io/`) from listing your schools;
`true` lists them all.

## Good to know

* If you redeploy a school's portal as a **new** deployment its link changes — paste the new link
  into `schools.json`. Updating an existing deployment (**Manage deployments → Edit → New version**)
  keeps the same link.
* If the portal ever does not open inside the page, the page also shows a link to open it directly.
