# experimental/ - the fast host

A **second host**, kept in this folder on purpose. `index.html`,
`load.html` and `js/` are the production ones and stay as they are, so
the normal host keeps working exactly as it does and the two can be run
on the same console and compared.

Open **`/experimental/index.html`** on the console. Press **Run fast**.

```
experimental/
  index.html          the test page: run button, state, timings, logs
  js/fast_host.js     the host: primitive, ROP bridge, dispatch, timers
```

## What the production files already do

These are in `js/` now, not here - the fast methods were promoted, so
the normal host runs them too:

- **The files the run needs are fetched while the exploit works.** The
  enabler and the kernel patch set used to be fetched after the kernel
  was already open; they are asked for before the exploit starts now.
- **The 14.05 chain no longer blocks on its files.** The font and the
  326 KB payload used to be fetched with a *synchronous* XHR in the
  middle of the heap groom. The font is requested as soon as the chain
  is parsed and the run waits for it; the payload is requested without
  blocking and the exec waits for it. The font keeps the old blocking
  read as a fallback.
- **Every stage is timed.** `X1408S-T` in the 14.05 chain, `[nnnms]` on
  every line of the 14.00/14.02 kernel stage, and a `TOTAL` line when
  the payload is running.

## What this folder still turns on

- **Realtime priority** for the 14.00/14.02 kernel stage (`?rtprio=0`
  turns it back off). The reclaim window is measured in microseconds and
  a thread that can be descheduled in the middle of it loses the hole.
- **One attempt instead of four** for that stage (`?tries=N` still sets
  the count). A second attempt re-reads the kernel base and re-fires the
  whole window, so a run that missed used to cost the whole stage again,
  four times over.
- **The timing page**, with the time to jailbroken spelled out.

Rows that are not accelerated (14.04 and everything older) are handed to
the production host unchanged, so the experimental page is still a full
host and not a half one.

## How to compare the two hosts

On the same console, same firmware, same payload, same network:

1. Run the normal host and write down the `TOTAL` line.
2. Run `/experimental/index.html` and write down the same line.
3. Run each one **three times**: the reclaim window is a race, so a
   single run says nothing about the other two.

**Compare the chain, not the page load.** This page is not in the
appcache, so it is fetched from the network while the production page
is served from the cache. That time is not part of the jailbreak - the
chain starts after the page is loaded - so use the `TOTAL` line and the
in-chain timestamps, not the wall clock from "I opened the page".

## Status

**Nothing here has been run on a console yet** beyond the numbers the
console itself reports. The speed numbers do not exist until the page
is run on the console that matters.
