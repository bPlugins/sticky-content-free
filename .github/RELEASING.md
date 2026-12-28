# Releasing

1. Stop `npm start`, run `npm ci --legacy-peer-deps`, `npm run build` and `npm run i18n`. `build/` must hold the production build: no `.map` files.
2. Use one version in `index.php` (header and `STMB_VERSION`), `package.json` and `Stable tag` in `readme.txt`. Add the changelog to `readme.txt` and `src/admin/utils/data.js`, with the release date.
3. If bpl-tools changed, update its tag in `readme.txt` ("Source Code & Build") and `.github/workflows/ci.yml`. The tag must exist in bPlugins/bpl-tools.
4. Commit, wait for CI, then tag that commit: `git tag -a v2.1.0 -m "2.1.0"` and `git push origin v2.1.0`. The readme links to this tag.
5. Package only what `.github/scripts/stage-dist.sh <folder>` copies. Attach the zip to the GitHub Release; do not commit it.
6. SVN: commit the package to `trunk`, then copy it to a new `tags/<version>` in the same release.

Never:

- change, move or delete a released tag, in git or in SVN (`tags/*`);
- commit a readme-only or whitespace-only change to SVN. Readme changes ship with the next version.
