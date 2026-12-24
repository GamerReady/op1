# TUTORIAL — testing the media-player method on PS4 13.02

Follow the stages **in order**. Each stage is a complete test on its own and
tells you something definite. Stop at any stage whose outcome table says stop.

You need:
- your PS4 on firmware **13.02**
- a USB stick formatted **FAT32**
- a PC with **Python 3**, on the **same network** as the console
- about 15 minutes

---

## STAGE 0 — does the 13.02 Media Player have the bug at all?

**No PC, no IP address, no setup — the two test files are already generated
in this folder.**

1. Copy `test_stage0_control.mkv` and `test_stage0_crashprobe.mkv` to the
   **root** of the USB stick.
2. Plug the USB into the console, open **Media Player**.
3. Play **`test_stage0_control.mkv`** first.
4. Then play **`test_stage0_crashprobe.mkv`**.

**What "crashes" looks like on the console:** the PS4 normally shows a dialog
— *"An error has occurred in the following application."* (often with code
**CE-34878-0**) — and closes Media Player. You dismiss it with the
controller's **OK (X/O)** button. **That error IS the success signal for
this stage — it is expected, not a problem.** (If instead the whole console
freezes, hold the power button ~7 seconds to restart it; that is rare.)

| Result | Meaning | What to do |
|---|---|---|
| Control plays/does nothing, **crashprobe crashes or closes Media Player** (the CE-style error dialog appears) | **The out-of-bounds bug exists in the 13.02 Media Player** | Go to STAGE 1 |
| Control plays/does nothing, crashprobe also behaves normally | No bug through this route on 13.02 — the media-player door is closed on your firmware | **Stop.** That is the definitive answer to your question |
| Control file ALSO crashes | Something is wrong with the stick/format, not the exploit | Reformat FAT32, recopy, retry |

(If you want to regenerate the stage-0 files yourself: `python3 gen_mkv_1302.py stage0`.)

---

## STAGE 1 — can the Media Player be made to execute code?

This is the real "is my console reachable through the media player" test.
The MKV's shellcode simply connects to your PC and reports — no kernel, no
files, nothing persistent.

**Easiest way — one command does steps 1-3 for you:**
```
python3 gen_mkv_1302.py auto
```
It detects this device's LAN IP automatically (works in Termux too),
generates the file, and starts the listener in the same window. If you
prefer doing it manually:

1. Find your PC's LAN IP (Windows: `ipconfig`, Linux: `ip addr`, macOS:
   `ifconfig`) — something like `192.168.1.50`.
2. Generate the test file (in this folder):
   ```
   python3 gen_mkv_1302.py diag --ip 192.168.1.50
   ```
   (use YOUR PC's IP, and accept the Windows firewall prompt for port 9091
   if it appears — the console connects TO your PC, so inbound TCP 9091 must
   be allowed.)
3. Start the listener on your PC and leave it running:
   ```
   python3 listener_1302.py --port 9091
   ```
4. Copy `test_stage1_diag.mkv` to the root of the USB stick, plug in, play it
   in Media Player.

**IMPORTANT — do NOT wait for a crash in this stage.** Unlike stage 0, the
crash is NOT the signal here. The signal is the **listener printing the
`MP132` line**. After sending its report the app may crash, close, or appear
to do nothing — all of those are fine; the report has already left the
console. Watch the listener window, not the TV.

| Listener output | Meaning | What to do |
|---|---|---|
| `*** STAGE 1 HIT ***` with `MP132` report | **The 13.02 Media Player executed our code.** Your console IS reachable through the media player | Go to STAGE 2 |
| Nothing connects (file "plays" or crashes) | The hijack didn't land — likely the heap spray base guess (0x100000000) is wrong on 13.02 | Run the sweep (below) |
| Nothing, and stage 0 crashed | The bug exists but the gadget-free dispatch doesn't fire on 13.02 | Tell us — we need the original gadget chain with real 13.02 becore.elf offsets |

### The big-sled pack — if the plain diag got no callback

**Honest note first:** the old small-blob sweep tested one *byte-exact*
address per file, which in practice was nearly impossible to hit — that's
why it felt endless. The sled mode fixes the engineering instead of the
grind: each file sprays ~150 MB of heap with a **self-locating jmp-sled**,
so the jump just has to land *somewhere* inside the sprayed region — each
play tests a ~150 MB **range**, and the whole pack is **3 files, max 3
plays**. One guess per play is fundamental to this bug, but now every guess
counts.

1. Generate the pack (each file carries the diag shellcode that calls your
   listener):
   ```
   python3 gen_mkv_1302.py sled --ip 192.168.1.50 --pack
   ```
   This writes `sled_pack/1.mkv`, `2.mkv`, `3.mkv` (~150 MB each — make
   sure the stick has ~500 MB free).
2. Copy **all three** to the root of the USB stick at once (no file swapping
   between plays), keep the listener running, and play `1.mkv`, then
   `2.mkv`, then `3.mkv`.
3. Outcomes:
   - **The listener prints a HIT line** — the console executed our code
     through the sled. The file's `--xx` value (printed next to each file)
     is the one that works; use it for stage 2:
     ```
     python3 gen_mkv_1302.py sled --ip 192.168.1.50 --stage 2 --xx 0x00FF   <- use the HIT file's xx
     ```
   - **All three crash Media Player but no callback** — either the player
     rejects huge CodecPrivate elements, or the heap lands outside the
     ~3.7–4.4 GB band the pack covers. Tell us exactly what you saw; the
     next step is a wider `--xx` range or smaller blobs with a finer G grid.
   - **All three behave completely normally** (no crash, no callback) — the
     dispatch never fired with huge files; tell us, we go back to the small-
     blob layout.
   - Optional extra signal: `python3 gen_mkv_1302.py sled --probe` builds a
     no-IP crash-probe file with int3 traps at the blob ends — if even THAT
     plays normally, the OOB dispatch isn't firing with big blobs at all.

(The old fine-grained `sweep` command still exists, but see the honest note
above — it is a long shot.)

---

## STAGE 2 — how far does a media-player jailbreak get? (EXPERIMENT)

**This stage executes kernel code that has never run on 13.02.** Worst case:
the console kernel-panics and reboots — recoverable by a normal power cycle,
nothing is written to flash/NVRAM. Run it only if Stage 1 gave you a HIT.

1. Copy these to the root of the USB stick:
   - `bin/hen.bin` from this repo → USB root, named `hen.bin`
   - `bin/patches/1302.bin` from this repo → USB root, named `kpatch.bin`
2. Generate the experiment file:
   ```
   python3 gen_mkv_1302.py final --ip 192.168.1.50
   ```
   (add `--base 0x...` if the sweep found a different winning base)
3. Start the listener (`python3 listener_1302.py`), copy
   `test_stage2_final.mkv` to the USB root, play it.

The listener prints one line per step. Whatever the LAST line is, that is
the answer:

| Last line | Meaning |
|---|---|
| `S1: workbuf ok` | Code execution works; setup for kernel stage ran |
| `S2b: kpatch.bin loaded from usb` | The 13.02 kpatch blob was read from the stick |
| `S4e: trigger fired, survived` | The kernel trigger ran without crashing |
| `S5: no ring0 magic - uaf did not fire` | **The afterglow UAF bug is NOT in the 13.02 kernel** — media player gives you code execution but not a kernel entry through this bug |
| `S5: RING0 MAGIC SEEN - kernel code exec!` | **KERNEL CODE EXECUTION through the media player on 13.02** — the big one |
| `S6: uid 0 - jailbreak landed` | **Full jailbreak through the media player** |
| `S8: hen returned - check the console screen` + HEN appears on screen | **A complete media-player jailbreak on your 13.02 console** |
| Console crashes/reboots at any line | That line is where it breaks — send us the line |

If nothing at all appears, the file didn't trigger — go back and re-check
Stage 1.

---

## No PC at all? Do everything from an Android phone with Termux

The whole kit is plain Python 3 with no extra packages, so it runs on a phone:

1. Install **Termux** from **F-Droid** (the Play Store version is outdated).
2. In Termux:
   ```
   pkg install python
   ```
3. Get this folder onto the phone — download it from the site, or in Termux:
   ```
   pkg install git
   git clone https://github.com/GamerReady/op1.git
   cd op1/mediaplayer-1302
   ```
4. **Easiest network setup: use the phone's hotspot.** Turn on the phone's
   Wi-Fi hotspot and connect the PS4 to it. The phone is then the entire
   network, the auto-detected IP is correct by construction, and no home
   router is involved. (Home Wi-Fi works too, as long as the phone and the
   PS4 are on the same network.)
5. One command does everything — detect the phone's IP, generate the file,
   run the listener:
   ```
   python3 gen_mkv_1302.py auto
   ```
6. **Getting the .mkv onto the USB stick:** use a **USB-OTG adapter** (or a
   USB-C flash drive) and copy `test_stage1_diag.mkv` to the stick's root
   with any file manager. If your phone has no OTG support, generate the file
   on the phone and move it to the stick with any PC once — the file is just
   a file.
7. Run stages 1 and 2 exactly as described above, with the Termux window as
   your listener screen. Keep Termux running in the foreground (Android may
   kill background apps); `termux-wake-lock` helps if you installed
   `termux-api`.

## What to send back

The listener output is the whole experiment. Copy the lines (or a photo of
the screen) and bring them back here — whatever line 13.02 stops on, we will
know exactly what your console can and cannot do through the media player,
and we can iterate on the next step from real data instead of guesses.

## Troubleshooting

- **Listener shows nothing ever, PC firewall** — allow inbound TCP 9091, or
  temporarily disable the PC firewall to test.
- **"connection refused"** — the listener must be running BEFORE you play the
  file.
- **Console can't see the PC** — both must be on the same LAN/subnet; guest
  Wi-Fi networks often isolate clients from each other.
- **Media Player doesn't show the file** — the stick must be FAT32 with the
  files in the ROOT (not in a folder), and the file must end in `.mkv`.
- **Want to verify the kit itself** — run `python3 verify_shellcode.py` and
  `python3 verify_mkv.py test_stage0_*.mkv` in this folder.
