# Stage 1 Test Plan

## Automated gates

- Production build and deployment artifact validation.
- Lint with zero errors and zero warnings.
- Render every Stage 1 route and require HTTP 200 plus Assistly metadata.

## Visual breakpoints

- 360×800: small Android phone.
- 390×844: current iPhone-class portrait.
- 768×1024: portrait tablet.
- 1024×768: landscape tablet.
- 1440×900: laptop/desktop.

## Interaction checks

- All navigation routes.
- Mobile center AI route and safe-area footer.
- Search, notifications, create channel, add source, priority item and support dialogs.
- Save/favorite state, channel/module/automation toggles, filters, form feedback and AI sample composer.
- Keyboard focus and reduced-motion behavior.

## Stage boundary

Stage 1 does not test live authentication, databases, payments, connectors, ingestion, AI, alerts, media embeds, push or packaging. Those are explicitly assigned to later stages.
