# Cross-Platform Release Strategy

## Target platforms

The long-term release target for QUANTUM ANGEL ∞: ETERNAL WORLDS is one shared game experience across:

- PlayStation 4
- PlayStation 5
- Xbox One
- Xbox Series X|S
- Nintendo Switch family, including Nintendo Switch 2

Platform support is a release goal, not a claim that the current browser prototype already runs natively on consoles. Each console release requires access to the relevant platform-holder SDKs, approved developer status, hardware testing, platform services integration, and certification.

## Technical direction

### Shared game, platform adapters

Keep gameplay rules, world simulation, character data, progression, inventory, abilities, quests, NPC logic, and online account data independent of any one console vendor.

Put platform-specific functionality behind adapters:

- Input adapter: controller mapping, remapping, vibration, accessibility.
- Platform identity adapter: platform sign-in and entitlement checks where required.
- Commerce adapter: platform store purchases and downloadable content.
- Social adapter: friends, invitations, presence, voice/chat permissions and cross-play policy.
- Storage adapter: local save data and cloud-save integration.
- Performance adapter: graphics quality, resolution, frame-rate and memory budgets.

Use QUANTUM ID as the game's own cross-platform identity where platform policies permit account linking. Platform accounts remain separate identities and must be linked with clear consent. Never assume platform services can be bypassed.

### Engine evaluation

The current GitHub Pages build is a browser prototype made with HTML, CSS and JavaScript. It is useful for testing game flow and ideas, but it is not a native console game engine project.

Unity is the initial engine candidate because its official console development materials cover PlayStation, Xbox and Nintendo platforms, including current documentation for Switch 2. This is a candidate decision, not a final engine lock-in. Before committing to migration, compare Unity and Unreal against:
- The team's Android-first development workflow and available hardware.
- Console access, licensing and approved platform modules.
- Large-world streaming, animation, networking and persistence needs.
- Performance on the oldest target hardware.
- Build automation and long-term maintenance.

Console platform modules and SDKs are restricted. Access requires approval from each platform holder; a public web build or ordinary desktop build cannot be treated as a console build.

## Performance tiers

Design content to scale down gracefully rather than creating separate games.

### Baseline tier: PS4, Xbox One, original Nintendo Switch
- Target stable 30 FPS as the initial quality goal.
- Conservative memory budgets and world streaming.
- Scalable crowd, foliage, shadow, effects and view-distance settings.
- Baked or simplified lighting where appropriate.
- Small, efficient multiplayer simulation cells and asset bundles.

### Enhanced tier: PS5, Xbox Series X|S, Nintendo Switch 2
- Higher-resolution assets and textures.
- Improved lighting, shadows, effects, draw distance and crowd density.
- Faster world streaming and optional higher frame-rate modes where validated.
- More detailed environments while preserving gameplay and save compatibility.

Exact resolution, frame-rate and visual targets will be set only after profiling on approved development hardware. Do not promise ray tracing or a specific frame rate on every platform.

## Cross-play and shared progression

The design goal is shared accounts, progression and multiplayer across supported platforms. This depends on:
- A server-authoritative backend and durable cloud saves.
- Platform-specific account linking and consent.
- Cross-network multiplayer permissions and policies.
- Platform certification and any required agreements.
- Moderation, parental controls, privacy and security systems.

Build networking around a platform-neutral service layer, then integrate each console's required services through adapters. Cross-play is a target subject to approval and platform rules, not guaranteed by the engine alone.

## Controller and interface requirements

- Full controller navigation: title screen, character creator, inventory, menus, chat and accessibility options.
- Remappable controls and clear focus states.
- No feature that requires a touchscreen, mouse or keyboard.
- Safe-area-aware UI and readable text at television distance.
- Optional keyboard/mouse support only where each platform permits it.
- Handheld, docked and portable display layouts for Nintendo platforms.

## Development stages

1. Keep the browser prototype as a rapid design sandbox.
2. Extract gameplay rules and data schemas into documented, engine-independent specifications.
3. Build a small native vertical slice in the selected engine: movement, camera, one region, one creature encounter, save/load and controller UI.
4. Profile the baseline tier first: PS4, Xbox One and original Switch-class constraints.
5. Add enhanced visual tiers for PS5, Xbox Series X|S and Switch 2.
6. Implement account linking, cross-play, platform services and certification after developer access is approved.
7. Run device-specific performance, accessibility, network, save migration and certification testing.

## Official starting references

- Unity console development overview: https://activation.unity3d.com/solutions/console
- Unity PlayStation development: https://unity.com/solutions/playstation
- Unity Nintendo Switch development: https://unity.com/solutions/nintendo-switch
- Microsoft Xbox publishing and ID@Xbox onboarding: https://learn.microsoft.com/en-us/gaming/game-publishing/onboarding/overview

These are starting points. Platform-holder documentation and signed agreements take precedence as development progresses.
