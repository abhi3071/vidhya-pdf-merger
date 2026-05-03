# Design Brief

## Overview
Day and Time Calculator — clean, functional tool app with Vidya PDF viewer branding (cursive 'v' logo + red/white theme). Minimal card-based layout optimized for mobile and desktop. Three calculator sections with clear input fields and instant results. Professional utility aesthetic.

## Tone & Differentiation
Precise, focused, reliable. Signature cursive 'v' logo in red crimson header. White background maximizes clarity for calculations. Red (#DC143C / 0.53 0.24 27 OKLCH) used sparingly on primary actions. Dark mode charcoal for comfortable viewing.

## Color Palette
| Token | Light OKLCH | Dark OKLCH | Usage |
|-------|---|---|---|
| primary (red) | 0.53 0.24 27 | 0.62 0.22 27 | Buttons, tabs, accents, logo |
| background | 0.99 0 0 | 0.14 0 0 | Page background |
| foreground | 0.15 0 0 | 0.96 0 0 | Body text, labels |
| card | 1.0 0 0 | 0.21 0 0 | Calculator cards, content sections |
| border | 0.85 0 0 | 0.32 0 0 | Input borders, dividers, card edges |
| muted | 0.92 0 0 | 0.26 0 0 | Placeholders, disabled states, secondary text |
| input | 0.96 0 0 | 0.32 0 0 | Input field background |

## Typography
- **Display**: Fraunces (serif) — logo, section headers, result display
- **Body**: DM Sans (sans-serif) — labels, inputs, button text, secondary content
- **Mono**: Geist Mono — time values, numeric results

## Shape Language
- Card sections: 8px rounded corners (lg)
- Input fields: 4px rounded corners (sm)
- Buttons: 8px rounded corners (md)
- Tab underlines instead of background shifts

## Structural Zones
| Zone | Light BG | Dark BG | Treatment |
|------|---|---|---|
| Header | `bg-primary` text-white | `bg-primary` text-white | Cursive 'v' logo (24×24), "day and time calculator" text (Fraunces), 24px padding |
| Tab bar | `bg-background` border-b | `bg-background` border-b | Three tabs with active underline in primary red, hover text-foreground |
| Main content | `bg-background` | `bg-background` | Centered max-w-2xl container, 20px padding mobile / 40px desktop |
| Calculator card | `bg-card` | `bg-card` | White/dark card with border-border, 24px padding, 8px radius, shadow-sm |
| Input group | `bg-input` | `bg-input` | Stacked labels + input fields with 8px gap, 4px input borders |
| Result area | `bg-card` border border-success | `bg-card` border border-success | Highlighted result card with larger Fraunces display font, subtle success styling |
| Footer | `bg-background` | `bg-background` | PWA install prompt and app info, 16px padding |

## Component Patterns
- **Tabs**: Underline indicator (bottom border 2px primary), smooth slide on active. Hover lightens text. No background change.
- **Inputs**: `input-field` utility — light bg, subtle border, focus ring 2px primary, smooth transitions. Placeholder text muted.
- **Buttons**: `btn-primary` (red bg, white text) + `btn-secondary` (muted bg). Min 44px height. 12px horizontal padding.
- **Cards**: 1px border-border, subtle shadow. Consistent 24px padding. 8px rounded corners.
- **Results**: Fraunces display font (1.5–2rem size), primary red text or foreground with accent border.
- **Touch targets**: All interactive elements ≥44px height/width.

## Motion
- Smooth transitions: 300ms cubic-bezier(0.4, 0, 0.2, 1) on all interactive elements
- Tab underline slides horizontally on tab change
- Input focus: ring grows smoothly, no animation
- No entrance animations (fast perceived performance)

## Constraints
- No gradients or decorative effects
- No shadows beyond shadow-sm
- Red used only on primary buttons, active tabs, and accents — never on labels
- High contrast for accessibility (WCAG AA+)
- Touch-friendly spacing: 16px minimum gap, 24px padding on cards
- Fraunces used intentionally for branding — DM Sans for all utility text

## Signature Detail
Cursive 'v' logo (Fraunces italic) in red header as recognizable brand marker. Minimal, clean calculator cards with clear field hierarchy and result highlights. Single accent color (crimson red) deployed with restraint across interactive elements.

## Offline & PWA
- Service worker caches styles, fonts, app shell
- Cursive 'v' icon 192×192 (red) + 512×512 (red) for home screen
- PWA manifest: app name "Day and Time Calculator", red icon and theme
- Full offline capability — no backend required for calculations

## Responsive
Mobile-first. Tabs stack vertically on xs screens, horizontal on sm+. Cards full-width with 16px padding on mobile, max-w-2xl centered on desktop. Input groups 100% width on mobile, side-by-side on md+.
