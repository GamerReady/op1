# PSFree / Lapse — third-party exploit chain (js/psfree/bundle.js)

`bundle.js` is the **PSFree + Lapse** exploit chain for PS4 firmware 7.00–9.60,
vendored unchanged (except file location) from
**https://github.com/ArabPixel/WebKitty** (`src/psfree-lapse/bundle.js`,
"Feyzee61's PSFree Lapse Bundle", which itself bundles Al-Azif/anonymous
**PSFree** (WebKit stage) and **Lapse** (kernel stage, with the per-firmware
kpatch blobs embedded)).

## License

PSFree and Lapse are licensed under the **GNU Affero General Public License
v3.0 (AGPL-3.0)** (see the header of `bundle.js` and `NOTICE-AGPL` in this
directory). The AGPL applies to this vendored component and to derivative
works of it; the complete corresponding source is this repository (the file
is distributed in source form).

Upstream projects:
- PSFree: https://github.com/nn9dev/psfree (and the anonymous original)
- Lapse: kernel chain + kpatch by the PSFree/Lapse authors (see file headers)
- Bundle repackaging: WebKitty / Feyzee61 ps4jb

## Payloads used with this chain

- `bin/goldhen.bin` — GoldHEN v2.4b19.2 (the 14.05 build). Since cache
  rev 17 it is the single universal GoldHEN for every firmware, replacing
  the old 9.xx-specific pairing (WebKitty's `goldhen_v2.4b18.9.bin`).
  GoldHEN is by SiSTRo and the GoldHEN team; redistributed here as every
  public host does.
- `bin/hen_legacy.bin` — ps4-hen (multi-firmware HEN with `/data/hen`
  installer and its own internal firmware check), from WebKitty
  (`includes/payloads/HEN/PS4HEN.bin`), sha256
  `2de1daf69b84906ce0ef18a1d5a37c96b5ee37bd9d8d28027512e4789948a134`.
