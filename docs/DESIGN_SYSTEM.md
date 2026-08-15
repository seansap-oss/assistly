# Assistly Design System

## Approved direction

The supplied Assistly reference is authoritative: dark midnight navigation and framing, clean white information surfaces, violet/indigo emphasis, four-color priority cards, compact data density, restrained corner radii, recognizable icons, tasteful category emojis and a prominent circular center AI action.

## Foundations

- Midnight: `#070B18`; elevated navy: `#101728`.
- Primary violet: `#6847FF`; indigo: `#4F46E5`; soft violet: `#A78BFA`.
- Critical: `#EF4444`; warning: `#F59E0B`; useful: `#3B82F6`; success: `#22C55E`.
- Content ink: `#151B2D`; muted: `#687289`; borders: `#E8EBF2`.
- Radius: 7–14px for controls/cards. Avoid excessive pill shapes and glass effects.
- Minimum interactive target: approximately 44px on touch layouts; persistent mobile safe-area padding.

## Reusable primitives

- `AssistlyLogo`: geometric gradient A and responsive wordmark.
- `Button`: primary, secondary, ghost and danger variants.
- `Card`: shared surface, border, radius and subtle elevation.
- `Badge`: violet, green, amber, red and blue semantic states.
- `Toggle`: accessible `role=switch` control.
- `Modal`: accessible labelled dialog, backdrop dismissal and mobile bottom-sheet behavior.
- `Toast`: explicit success/status feedback.
- `SectionHeading`, `MiniTrend`, empty state and form-row patterns.
- Shared desktop sidebar, tablet rail, mobile drawer and five-item bottom navigation.

## Responsive rules

| Range | Navigation | Layout |
| --- | --- | --- |
| `<760px` | bottom nav + drawer | phone-first white content, stacked cards, four compact metrics |
| `760–1120px` | compact left rail | two-column where useful, larger touch spacing |
| `>1120px` | full dark sidebar | dense dashboard grid and multi-column cards |

Mobile uses the approved violet orb raised above the footer. Tablet is an adaptation, not an enlarged phone. Desktop keeps the approved high-density dashboard and complete left navigation.

## Interaction states

Every data-driven surface reserves patterns for loading, empty, error, success and retry. Stage 1 demonstrates empty and success feedback locally; network loading/error/retry states are connected when data services begin. Keyboard focus, semantic labels and reduced-motion support are global.
