# Eternal Worlds Phone and Connectivity Plan

## Goal

Give the player's phone a useful role in both chapters of the opening:
- First Life on Virtual Earth: a normal smartphone with internet search and real-world communication access.
- Eternal Worlds: a fantasy-styled Divine Phone with the same external connectivity, Mina's in-world messages, player contacts, and a path into QUANTUM LINK.

The phone is an in-game interface. It must not silently access a player's real contacts, microphone, camera, location, call history, or messages.

## Available in the current browser prototype

- Web search and website opening use the device's real browser. Search terms go to DuckDuckGo; explicit HTTP(S) URLs are opened directly.
- Browser bookmarks and the last opened URL are stored locally in the current browser.
- Facebook Messenger is the interim real-time audio/video option. The game opens Messenger in a separate tab. The player signs in there, selects a contact, and starts an audio or video call using Messenger's own controls.
- The same Earth phone controls are available during the human first-life chapter. The Divine Phone keeps the same options after reincarnation.
- The QUANTUM LINK hub is reachable from the in-game phone and provides a return link to Eternal Worlds.

These are real external web-service handoffs, not an embedded browser engine or native in-game calling stack. Calls happen in Messenger, not inside the game. The game does not read Messenger contacts or call data.

## Browser implementation boundary

A normal browser page cannot safely embed every website. Many sites block iframes, require their own sign-in flow, or enforce security headers. Therefore the browser handoff opens the requested page in the user's real browser. A future Android application can offer an in-app browser using Android WebView or Custom Tabs with safe navigation rules, while preserving external-browser fallback.

Only HTTP and HTTPS destinations are accepted. Do not permit javascript:, file:, intent:, or arbitrary custom schemes from typed browser input.

## QUANTUM LINK evolution

1. **Current bridge:** Open the QUANTUM LINK hub in a separate tab. Keep the game session open.
2. **Identity and messaging:** Build account registration, secure sign-in, player identity, opt-in contacts, private chat, delivery state, blocking, reporting, and account recovery.
3. **Internet voice/video:** Build a real calling service with WebRTC media, authenticated call signaling, TURN relay capacity, push notifications, call invitations, reconnect handling, and explicit microphone/camera permission prompts. Use reviewed cryptographic and media libraries rather than inventing cryptography.
4. **Game integration:** Connect player presence, party/guild invitations, world events, and cross-game conversations through authenticated APIs. The game server remains authoritative for game state.
5. **Carrier partnership:** After the business and service are ready, explore a Canadian carrier partnership for phone-number calling, SMS, and mobile data. A carrier-grade service requires commercial agreements, regulatory work, emergency-calling support, and operational infrastructure. Internet calling is the first milestone, not a substitute for emergency calling.

## Security and privacy requirements

- No microphone or camera activation until the player explicitly starts or accepts a call.
- No contact-book import without a clear opt-in and platform permission.
- Keep real-world accounts and game character identities separate unless the player deliberately links them.
- Never store passwords or access tokens in localStorage.
- Use HTTPS for all service traffic and secure server-side token handling.
- Provide block, report, mute, privacy, and parental-safety controls before opening public multiplayer calling.
- Clearly label third-party handoffs such as Messenger.
- Do not claim a feature is native, encrypted end-to-end, or operational until the implementation and security review prove it.

## Prototype test checklist

- During First Life, enter a search phrase and confirm it opens a real search page in the device browser.
- During First Life, open Messenger and confirm the player can choose an audio or video call there.
- After reincarnation, repeat both actions from the Divine Phone.
- Open QUANTUM LINK from the phone and return to Eternal Worlds without losing the game tab.
- Confirm browser bookmarks remain local to the current browser and no real contacts or device permissions are accessed.
