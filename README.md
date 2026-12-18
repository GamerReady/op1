<<<<<<< HEAD
# GamerReady

PS4 9.00–14.04 jailbreak host (GitHub Pages + AppCache offline cache).

## Auto-update

The host updates itself whenever the console has Wi-Fi:

1. `index.html` fetches `version.json` a moment after load (cache-busted, so
   the answer always comes from the network).
2. If the `rev` there is newer than the `GR_REV` constant embedded in the
   page, the AppCache manifest is re-checked (`applicationCache.update()`),
   only the changed files re-download, and the page swaps the cache and
   reloads itself — no user action needed.
3. Offline, or same rev: silent no-op, the cached copy keeps working.

`version.json` is deliberately **not** listed in `cache.appcache` so it is
never served from the offline cache. `load.html` never auto-updates (it must
not reload mid-jailbreak). If an automatic attempt does not take, the page
falls back to a manual reload button instead of looping.

## Releasing

Run this first when cutting a release:

    python3 tools/bump-rev.py <rev> [--version X.Y.Z]

It bumps the three places that carry the revision — `version.json`, the
`cache.appcache` comment, and `index.html`'s `GR_REV`. Commit its output
together with the release changes. The `cache.appcache` comment must
byte-change on every release or offline clients will not re-download.
=======
For y'all forkers, at least leave a readme saying that this repo was the original lol
>>>>>>> origin/main
