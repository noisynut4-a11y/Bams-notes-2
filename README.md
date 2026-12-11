# BAMS Notes (web app)

Same app and notes as the Android APK, as a static site. Notes load online from this site's `files/` folder.
A note you open is saved on the phone and then opens offline. Add to home screen from the Chrome menu ("Install app" / "Add to Home screen").

## Publish on GitHub Pages
1. Create a new empty repo on GitHub (for example `bams-notes-app`).
2. Upload this whole folder to the `main` branch (about 350 MB, `files/` holds 497 notes). Use git or GitHub Desktop. The browser "Upload files" page caps at 100 files per upload, so it is not enough.
3. Repo Settings > Pages > Source: "Deploy from a branch" > `main` / (root) > Save.
4. Open `https://<your-username>.github.io/<repo-name>/` on the phone.

Updating notes later: put the new PDF in `files/`, add its entry to `manifest.json` (url `files/<name>`, sha256, rev) and push.
The site is self-contained: it does not read the old noisynut4-a11y/Bams-notes1 repo at runtime.
