# Laptop to live

A small website for teaching what a pipeline, DevOps and deployment are. The site explains the idea, and it is also deployed by a real pipeline that the class can watch.

| File | What it does |
| --- | --- |
| `index.html`, `style.css`, `script.js` | The website |
| `pipeline/test.mjs` | Test: looks for mistakes |
| `pipeline/build.mjs` | Build: packs the files and stamps the version |
| `.github/workflows/pipeline.yml` | The pipeline: test, then build, then deploy |

## Set it up once, before the class

1. On GitHub, create a new **public** repository called `laptop-to-live`. Leave it empty.
2. In a terminal inside this folder, run these commands. Put your GitHub username in the fourth one.

   ```
   git init -b main
   git add .
   git commit -m "First version"
   git remote add origin https://github.com/YOUR-USERNAME/laptop-to-live.git
   git push -u origin main
   ```

3. In the repository, open **Settings > Pages**. Under **Source**, choose **GitHub Actions**.
4. The first run may show a red Deploy box, because Pages was not switched on yet. Open **Actions > Pipeline**, click **Run workflow**, and wait for three green boxes.
5. Your site is at `https://YOUR-USERNAME.github.io/laptop-to-live/`.

## Show it in class

**1. The model.** Open the live site. Change the headline, push, and follow the capsule. Then tick "Add a mistake to the code" and push again.

**2. The real thing.** On GitHub, open `index.html`, click the pencil, and change the message near the top:

```html
<h2>Hello, class! This is version one.</h2>
```

Commit it to `main`, then open the **Actions** tab. When all three boxes are green, refresh the site. If the old message is still there, press Ctrl+F5.

**3. Break it on purpose.** Edit the same line, delete `</h2>`, and commit. Test turns red, Build and Deploy never start, and the live site still works. Click the red box to read which line is wrong.

**4. Fix it.** Put `</h2>` back and commit. Everything turns green again.

## Questions to ask the class

- Why does Test come before Deploy, and not after?
- The code was broken, but visitors never noticed. Why?
- Would you rather release one small change a day, or a hundred changes once a year?
