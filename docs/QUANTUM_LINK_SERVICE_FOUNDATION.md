# QUANTUM LINK Service Foundation

Status: design and implementation contract. No production calling service is deployed by this document.

## Service boundary

QUANTUM LINK is the shared communications layer for ETERNAL WORLDS and future QUANTUM ANGEL games. The game client must never be the authority for account identity, contact permissions, call membership, or message delivery.

Recommended first deployment:
- HTTPS API for identity, contacts, conversations, and call invitations.
- WebSocket signaling gateway for WebRTC offer/answer and ICE candidate exchange.
- TURN relay for restrictive mobile networks.
- PostgreSQL (or equivalent) for accounts, consent, contacts, blocks, reports, and message metadata.
- Short-lived signed access tokens; refresh tokens stored only in secure, HttpOnly, SameSite cookies where browser architecture permits.
- Push notifications only after platform permission and privacy review.

## Identity model

A QUANTUM ID belongs to a real service account. A game character is a separate profile linked only by explicit user action.

Minimum account fields:
- immutable internal account ID
- unique public handle
- verified email or supported sign-in identity
- created/updated timestamps
- account status and recovery state

Never use a character name as an authentication secret. Never store passwords, access tokens, or session secrets in localStorage.

## Initial API contract

All endpoints require HTTPS. Authenticated routes require a valid short-lived bearer token unless noted.

- POST /v1/auth/register
- POST /v1/auth/login
- POST /v1/auth/refresh
- POST /v1/auth/logout
- GET /v1/me
- PATCH /v1/me/profile
- GET /v1/contacts
- POST /v1/contact-requests
- POST /v1/contact-requests/{id}/accept
- POST /v1/blocks
- POST /v1/reports
- GET /v1/conversations
- POST /v1/conversations
- GET /v1/conversations/{id}/messages
- POST /v1/conversations/{id}/messages
- POST /v1/calls
- POST /v1/calls/{id}/accept
- POST /v1/calls/{id}/decline
- POST /v1/calls/{id}/end
- GET /v1/calls/{id}/signal (WebSocket upgrade)

The server must verify that every contact, conversation, and call participant is authorized for the requested resource. Return generic errors where detailed responses could reveal whether an account exists.

## WebRTC call flow

1. Caller requests a call invitation through POST /v1/calls.
2. Server verifies identity, contact/party policy, blocks, age/safety policy, rate limits, and recipient availability.
3. Recipient receives an invitation through an authenticated WebSocket or push notification.
4. Recipient explicitly accepts or declines. No microphone or camera starts before explicit acceptance and a separate browser permission grant.
5. Both clients exchange SDP offer/answer and ICE candidates through authenticated call-scoped signaling.
6. WebRTC carries media peer-to-peer when possible; TURN relays media when direct connectivity fails.
7. Either participant can end the call. The server closes signaling and expires the call record.
8. Missed-call and reconnect behavior must not silently restart microphone or camera capture.

Use a reviewed WebRTC implementation and maintained TURN software. Do not invent encryption. WebRTC transport encryption is not equivalent to a verified end-to-end encryption design for all relay and multi-party configurations.

## Safety, privacy, and operations

- Explicit opt-in for contacts and game-account linking.
- Block, report, mute, and privacy controls before public calling launches.
- Restrict unsolicited call invitations; rate-limit invites and messages.
- Never expose email addresses or phone numbers as public identifiers.
- No contact-book scraping or background microphone/camera access.
- Publish retention periods and deletion/export procedures.
- Add abuse response, moderation escalation, account recovery, audit logging, and incident response before public launch.
- Add age-appropriate defaults and parental-safety controls before minors can use social features.
- Phone-number PSTN calling is a later carrier project. Do not present internet calling as emergency calling.

## Client integration contract

The game should depend on a small QuantumLinkClient interface, not a vendor-specific SDK:
- getSession()
- listContacts()
- sendMessage(conversationId, body)
- createCall(recipientId, media)
- acceptCall(callId)
- declineCall(callId)
- endCall(callId)
- connectCallSignal(callId)

The current static browser prototype does not yet have a deployed API, authenticated accounts, TURN credentials, or WebRTC signaling. Until those exist, Messenger remains the clearly labeled external audio/video option. Local browser storage may hold non-sensitive preferences only.

## Release gates

1. Backend deployed to a staging domain with TLS and secrets configured outside source control.
2. Authentication, authorization, abuse, and data-retention tests pass.
3. One-to-one audio calls work across two separate mobile networks, including TURN relay.
4. Video calls work after explicit camera permission.
5. Reconnect, missed calls, blocking, reporting, and account deletion are tested.
6. Security and privacy review completed before production rollout.