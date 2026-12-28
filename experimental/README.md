# experimental/ - the fast host

This folder is a **second host**, kept apart from the production one on
purpose. Nothing in here is wired into `index.html`, `load.html` or
`js/jb.js`: those files are untouched, so the normal host keeps working
exactly as it does and the two can be run on the same console and
compared.

Open **`/experimental/index.html`** on the console. Press **Run fast**.

```
experimental/
  index.html            the test page (minimal: run button, state, timings, log)
  js/fast_host.js       the host: primitive, ROP bridge, dispatch, timings
  js/afterglow_fast.js  fast copy of js/afterglow.js   (14.00 / 14.02)
  js/chain_1405_fast.js fast copy of js/chain_1405.js   (14.05)
  js/prefetch.js        fetch the big files while the exploit works
```

## What is different, and why

**1. The files are fetched first, not later.**

Two waits in this host are pure waiting:

* the enabler (`bin/goldhen.bin`, 326 KB) and the kernel patch set are
  fetched by the production host *after* the kernel is already open, so
  the console sits there with a live exploit and an idle network stack;
* the 14.05 chain fetches its font (`fonts/f1405.ttf`) and its payload
  with a **synchronous** `XMLHttpRequest` in the middle of the heap
  groom - a blocking 326 KB read between the UAF and the payload exec.

In both cases the bytes are wanted exactly once and nothing has to happen
before they can be asked for. `js/prefetch.js` asks for them at the
start; the stage uses them when it gets there. Same URLs, same bytes, no
verification changed. **If a request did not land in time, the old
blocking read still runs** - a slow network makes the run slower, not
broken.

**2. Realtime priority is on by default** for the 14.00/14.02 kernel
stage (`?rtprio=0` turns it back off). The reclaim window is measured in
microseconds and a thread that can be descheduled in the middle of it
loses the hole.

**3. One attempt instead of four** for the 14.00/14.02 kernel stage
(`?tries=N` still sets the count). A second attempt re-reads the kernel
base and re-fires the whole window, so a run that misses used to cost the
whole stage again, four times over. The gap between attempts is 150 ms
instead of 400 ms.

**4. Every stage is timed** and the times are printed in the log and on
the page. The console is the only place these numbers exist, so they are
read off it rather than guessed at.

**5. Rows this host does not accelerate** (14.04 and everything older)
are handed to the production host unchanged, so the experimental page is
still a full host and not a half one.

## What has NOT been changed

* The kernel stage itself - the spray, the reclaim window, the base leak,
  the credentials, the payload delivery - is the production code.
* The 14.05 chain's userland UAF and kernel stage are the production
  chain. Only the two file fetches and the timestamps are different.
* The production files are byte for byte as they were:
  `git status` shows only this folder.

## How to compare the two hosts

On the same console, same firmware, same payload, same network:

1. Run the normal host, write down the total time and the time of the
   last log line.
2. Run `/experimental/index.html`, write down the same two numbers.
   The page prints a timing line per phase, and the log carries the
   millisecond stamp of every stage.

Run each one **three times**: the reclaim window is a race, so a single
run says nothing about the other two.

**Compare the chain, not the page load.** This folder carries two copies
of the chain (about 230 KB of JavaScript) and it is not in the appcache,
so the experimental page takes longer to *load*. That time is not part of
the jailbreak: the chain starts after it is loaded. Use the timestamps
inside the run - `X1408S-T` for 14.05, `TIME` for 14.00/14.02 - and not
the wall clock from "I opened the page".

**Serve both the same way.** The production chain's payload comes out of
the appcache, so it is already in memory; the experimental page's copy
is not in the manifest and comes off the network. If you compare the
two as they are, you are measuring the cache, not the host. Either add
this folder's files to `cache.appcache` and bump the revision (which
touches production) or take both hosts off the cache for the test.

## Status

**Nothing here has been run on a console yet.** The changes are read off
the code and checked for syntax; the speed numbers do not exist until
the page is run on the console that matters. The log lines
(`X1408S-T`, `TIME`) exist so the numbers can be read there.
