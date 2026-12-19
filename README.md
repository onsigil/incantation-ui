# IncantationUI

IncantationUI is the sharp, accessible React component library behind [onsigil.com](https://onsigil.com/design-system). Built around `0px` corners, hairline borders, white paper grounds, and the open-source [Rune Fonts](https://github.com/onsigil/rune-fonts) pairing (`Rune Grotesk` and `Rune Mono`).

Licensed under the [MIT License](./LICENSE).

## Install

```bash
pnpm add github:onsigil/incantation-ui github:onsigil/rune-fonts
```

Requirements: React 18 or 19, React DOM, and Tailwind CSS v4 (or equivalent utility styling).

## Setup

Import the Rune font stylesheet and IncantationUI styles once at your application entry:

```tsx
import '@onsigil/rune-fonts/rune-fonts.css';
import '@onsigil/incantation-ui/styles.css';
import { Button, IncantationProvider } from '@onsigil/incantation-ui';

export function App() {
  return (
    <IncantationProvider>
      <Button variant="primary" arrow>
        Open documentation
      </Button>
    </IncantationProvider>
  );
}
```

### Custom router link

Pass your router's link component via `IncantationProvider`:

```tsx
import { IncantationProvider, type IncantationLinkProps } from '@onsigil/incantation-ui';
import { Link as RouterLink } from 'react-router-dom';

function AdapterLink({ to, ...rest }: IncantationLinkProps) {
  return <RouterLink to={to} {...rest} />;
}

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <IncantationProvider linkComponent={AdapterLink}>
      {children}
    </IncantationProvider>
  );
}
```

## Components

| Group | Exports |
| --- | --- |
| Actions | `Button`, `CopyButton`, `RightTriangle`, `LeftTriangle`, `DropdownTriangle`, `ExternalArrow`, `MetricArrow` |
| Layout | `SectionShell`, `PageHero`, `EditorialPage`, `EditorialColumn`, `EditorialRailLayout`, `EditorialIndexRow`, `SpecGrid`, `SplitFeatureCard`, `Separator` |
| Selection | `Switch`, `Checkbox`, `RadioGroup`, `TopicPills`, `TabRail`, `Accordion` |
| Forms | `Field`, `Input`, `Textarea`, `Select`, `FormNotice` |
| Overlays | `Dialog`, `Drawer`, `Tooltip`, `DropdownMenu` |
| Feedback | `Alert`, `Progress`, `Meter`, `Skeleton`, `EmptyState`, `CalloutBanner` |
| Data & Code | `DataTable` (`minimal`, `framed`), `CodeBlock` (`ink`, `navy`, `paper`), `Stat`, `Kbd` |
| Navigation | `Breadcrumbs`, `Pagination` |
| Brand & Texture | `SigilMark`, `SigilLogo`, `DitherSigilLogo`, `DitherDivider`, `DitherFrame`, `ColorSwatchCard`, `Kicker`, `Badge`, `ArticleCard` |
| Tokens | `INCANTATION_META`, `COLORS`, `PILLAR_THEMES`, `BRAND_COLOR_SCALES`, `NEUTRAL_SWATCHES`, `TYPOGRAPHY`, `SPACING`, `MOTION` |

## Development

```bash
npm run typecheck
npm run build
```

## Related

- Live interactive reference: [onsigil.com/design-system](https://onsigil.com/design-system)
- Typefaces (SIL OFL 1.1): [github.com/onsigil/rune-fonts](https://github.com/onsigil/rune-fonts)
