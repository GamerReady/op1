/* prefetch.js -- the big files, off the network while the exploit works.

   Two waits in this host are pure waiting:

     - the enabler (bin/goldhen.bin or bin/hen.bin) and the kernel patch
       set are fetched AFTER the kernel is already open, so the console
       sits there with a live exploit and an idle network stack;
     - the 14.05 chain fetches its font and its 326 KB payload with a
       blocking XMLHttpRequest in the middle of the heap groom.

   In both cases the bytes are wanted exactly once, and nothing has to
   happen before they can be asked for. So ask for them at the start and
   use them when they arrive.

   Nothing here changes what is fetched: same URLs, same bytes, same
   verification. A file that did not arrive in time is fetched the old
   way at the point of use, so a slow network makes the run slower, not
   broken.

   The times are kept so the page can show where the run actually went. */

const cache = new Map();    /* url -> Uint8Array */
const timing = new Map();   /* url -> { ms, size } */
const pending = new Map();  /* url -> Promise */

function now() {
  return Date.now();
}

/* One file, asked for once. The promise resolves with the bytes or with
   null -- a failed request is not an error here, it just means the caller
   has to fetch it again the old way. */
export function prefetch(url) {
  if (cache.has(url)) return Promise.resolve(cache.get(url));
  if (pending.has(url)) return pending.get(url);

  const t0 = now();
  const job = (async () => {
    try {
      const r = await fetch(url);
      if (!r.ok) return null;
      const b = new Uint8Array(await r.arrayBuffer());
      if (!b.length) return null;
      cache.set(url, b);
      timing.set(url, { ms: now() - t0, size: b.length });
      return b;
    } catch (e) {
      return null;
    } finally {
      pending.delete(url);
    }
  })();

  pending.set(url, job);
  return job;
}

/* The bytes, if they are already here. null means "not yet, or not at
   all" -- the caller then fetches normally. */
export function prefetched(url) {
  return cache.get(url) || null;
}

/* Ask for a list of files and do not wait for them. The caller keeps
   running; the files are there when they are needed. */
export function prefetchAll(urls) {
  const wanted = [];
  for (const u of urls || []) {
    if (!u) continue;
    wanted.push(prefetch(u));
  }
  return Promise.all(wanted);
}

/* What it cost, for the page's timing table. */
export function prefetchReport() {
  const rows = [];
  for (const [url, t] of timing.entries()) {
    rows.push({ url: url, ms: t.ms, size: t.size });
  }
  rows.sort((a, b) => b.size - a.size);
  return rows;
}
