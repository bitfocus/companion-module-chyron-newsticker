## Chyron NewsTicker

Plays, pauses, resumes and stops NewsTicker runlevels, through the same web requests as the Broadcast page. Developed against NewsTicker 4 (Broadcast module 4.2.3).

### Setup

- **NewsTicker address**: the IP address or URL of the server.
- **Username / Password**: a NewsTicker user with access to the Broadcast page. Over plain HTTP the password is not encrypted on the network, so a separate user for Companion is a good idea.
- **CGs**: the CGs to control, as `number=name`, separated by commas. Count down the CG dropdown that appears after pressing Broadcast on the NewsTicker: the first entry is 1. Example: `1=Main, 2=Subchannel`.
- **Status interval**: the pause between status checks. Each check reads the Broadcast page, then each CG. That can take most of a second per CG, so list only the CGs you need.

**Test each CG number before using it on air.** NewsTicker accepts any number, so it can't warn you about a wrong one.

### Actions

- **Play runlevel** on a CG
- **Stop CG**, without the confirmation that the web page shows
- **Pause CG**, **Resume CG**, and **Pause or resume CG**
- **Reload runlevel list**

### Feedbacks and variables

- **CG state**: playing, paused, stopping, idle or unknown, whoever started it.
- **Runlevel is on CG**: true while that runlevel is playing or paused, whoever started it.
- Each CG has variables for its name, state, the runlevel on air, and when it started.

### Good to know

- A virtual runlevel can start on several CGs at once, whichever CG you choose.
- Commands are never repeated automatically. If one fails, check the output before pressing again.
