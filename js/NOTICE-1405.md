# NOTICE -- js/chain_1405.js (PS4 14.05 chain)

`js/chain_1405.js` and `js/rpc_worker_1405.js` are ported from the work of
**scamsploited** -- *"Kex by scamsploited made by BelgiumModz"* -- original
host: https://kex-scamsploited.netlify.app/

The source files were obtained from the public mirror at
https://github.com/brstation/ps4.github.io/tree/main/scamsploited (2026-12-24).

The upstream repository carries no license file. All credit for the exploit
chain (userland font UAF, kernel stage, ARW worker) belongs to its original
authors; this repo's port rewires the UI/log plumbing and asset paths, and
carries a few small reliability fixes to the vendored chain, each marked
"port fix" inline (crash guard for missing race-call entries, explicit
logging of the race-lost path, terminal fail screens instead of an endless
spinner, a throttled/capped log view so ?log=1 mode does not exhaust the
console's memory, RPC failure labels, and a working success signal (the
upstream X1408S-DONE is unreachable dead code) -- see the header comment in
js/chain_1405.js). If the original
authors want this attribution changed or the port removed, open an issue and
it will be done.

`bin/goldhen.bin` is GoldHEN v2.4b19.2 for 14.05 (per the original
package), by the GoldHEN team, redistributed unmodified -- since cache
rev 17 it is the single universal GoldHEN for every firmware.

`bin/hen.bin` (formerly `bin/hen_1405.bin`) is ps4-hen pre-release-main-190 from
https://github.com/Scene-Collective/ps4-hen/releases (502,656 bytes,
sha256 32f97d7ae665975a082a683dc97a9ed2aeb95241d1a18a90eaca19953cb6bceb).
Release 190 is exactly one commit, "Add 14.05 support" (2026-12-17,
d37f82ca). The binary was fetched from a public rehost and verified by
its exact published asset size and by the 14.05-only kernel offsets that
commit adds (the fself hook 0x644b06 is present in this build and absent
from releases 183/189). ps4-hen is the work of the Scene-Collective
contributors; redistributed unmodified. Since cache rev 18 it is the
single HEN for every firmware, not only 14.05. HEN may restart SceShellUI
right after launch, which kills this page -- normal for HEN on PS4.
