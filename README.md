<img width="200" height="200" alt="Untitled Design (1)" src="https://github.com/user-attachments/assets/2fcca0a5-d2e9-4113-9035-db9464a371ee" />

# Rubuntu

Rubuntu is a Windows-style Ubuntu distro built for metal musicians and home recording. The goal is simple: plug in your Focusrite Scarlett 2i2, open REAPER, and start tracking without touching a terminal or spending hours configuring audio drivers.

## What You Get

* **A Windows-like desktop:** Built on a lightweight, customized desktop with a standard bottom taskbar, Start menu, file explorer, and system tray. If you know how to use Windows, you already know how to use Rubuntu—and it stays light on RAM and CPU so your plugins have plenty of headroom.
* **No terminal needed:** Terminal apps are hidden from the menus and desktop. Everything—from installing apps to updating the system or changing your audio buffer size—is handled through straightforward graphical menus.
* **Scarlett 2i2 ready out of the box:** Pre-configured with low-latency PipeWire/JACK audio and `alsa-scarlett-gui`, so you have full visual control over 48V phantom power, Air mode, direct monitoring, and routing as soon as you plug in.
* **Ready for metal production:** Comes with **REAPER** pre-installed and tuned for low-latency tracking, alongside built-in guitar amp sims and effects so you can dial in high-gain tones right away.
* **Light web browsing:** Ships with a fast web browser for looking up tabs, pulling up backing tracks, or watching tutorials without eating up CPU headroom during a session.

## Release Schedule

Rubuntu is not a rolling-release distro. Rolling updates are great until a random package update breaks your audio routing right in the middle of a recording session.

Instead, Rubuntu follows a point-release schedule with around **5 to 10 tested updates a year** (like `1.01`, `1.02`, `1.03`).

* **Point releases (`1.01`, `1.02`, `1.03`...):** Come out 5 to 10 times a year. These bundle updated REAPER builds, audio tweaks, and Ubuntu security patches after they have been tested together.
* **Major releases (`2.00`):** Reserved for big under-the-hood jumps, like moving to a new Ubuntu LTS base.
* **Updating an existing install:** You don't have to wipe your drive every time a new ISO drops. Just open the graphical Software app store and hit **Update All** to get regular security and app updates.

## System Requirements

* **CPU:** 64-bit dual-core processor or better (quad-core recommended if you run heavy amp sims)
* **RAM:** 4 GB minimum (8 GB or more recommended)
* **Storage:** 25 GB of free drive space
* **Interface:** Focusrite Scarlett 2i2 (1st through 4th Gen) or any standard USB class-compliant audio interface

## How to Install

1. **Download the ISO:** Grab the latest `.iso` file from the [Releases](../../releases) page.
2. **Flash it to a USB stick:** Use [Rufus](https://rufus.ie) (Windows), [BalenaEtcher](https://balena.io), or [Ventoy](https://ventoy.net) to write the ISO to an 8 GB or larger flash drive.
3. **Boot it up:** Plug in the USB stick and your Scarlett 2i2, restart your computer, and boot from the USB drive (usually `F12`, `F2`, `F8`, or `Del` during startup). You can test everything in Live Mode first, or click **Install Rubuntu** on the desktop to put it on your drive.

## Bugs and Feedback

If you run into audio crackles, hardware quirks, or have suggestions for the next release, open an [Issue](../../issues) and mention your CPU, RAM, and which generation Scarlett 2i2 you're using.

## Disclaimer

Rubuntu is an independent remix based on Ubuntu. Ubuntu is a registered trademark of Canonical Ltd. REAPER is a trademark of Cockos Incorporated. Focusrite and Scarlett are trademarks of Focusrite Audio Engineering Ltd.


