# IncantationUI

IncantationUI is the sharp, accessible React component library behind [onsigil.com](https://onsigil.com/incantation). Built around `0px` corners, hairline borders, white paper grounds, zero external runtime dependencies, and the open-source [Rune Fonts](https://github.com/onsigil/rune-fonts) pairing (`Rune Grotesk` and `Rune Mono`).

Licensed under the [MIT License](./LICENSE).

## Install

```bash
pnpm add @onsigil/incantation-ui @onsigil/rune-fonts
# or
npm install @onsigil/incantation-ui @onsigil/rune-fonts
```

Requirements: React 18 or 19, React DOM, and Tailwind CSS v4 (or equivalent utility styling).

## Setup

Import the Rune font stylesheet and IncantationUI styles once at your application entry:

```tsx
import '@onsigil/rune-fonts/rune-fonts.css';
import '@onsigil/incantation-ui/styles.css';
import { AppShell, IncantationProvider, ToastProvider } from '@onsigil/incantation-ui';

export function App() {
  return (
    <IncantationProvider>
      <ToastProvider>
        {/* Your application */}
      </ToastProvider>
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

## Components (`v0.3.0`)

| Group | Exports |
| --- | --- |
| Actions | `Button`, `ButtonGroup`, `ToggleGroup`, `CopyButton`, `RightTriangle`, `LeftTriangle`, `DropdownTriangle`, `ExternalArrow`, `MetricArrow` |
| App Layout | `AppShell`, `Sidebar`, `WorkspaceSwitcher`, `Card`, `CardHeader`, `CardContent`, `CardFooter`, `Tabs`, `Collapsible`, `ScrollArea`, `ResizableSplit`, `Separator` |
| Editorial & Page Layout | `SectionShell`, `PageHero`, `EditorialPage`, `EditorialColumn`, `EditorialRailLayout`, `EditorialIndexRow`, `SpecGrid`, `SplitFeatureCard` |
| Charts & Metrics | `ChartCard`, `Sparkline`, `MetricCard`, `AreaChart`, `LineChart`, `BarChart`, `DonutChart`, `ContributionGraph`, `Stat` |
| Data Views & Workflows | `DataTable` (`minimal`, `framed`), `DataToolbar`, `DataGrid`, `Timeline`, `Stepper`, `TreeView`, `CodeBlock` (`ink`, `navy`, `paper`), `Kbd` |
| Forms & Pickers | `Field`, `Input`, `InputGroup`, `Textarea`, `Select`, `Combobox`, `MultiSelect`, `Calendar`, `DatePicker`, `FormNotice` |
| Selection & Advanced Controls | `Switch`, `Checkbox`, `RadioGroup`, `TopicPills`, `TabRail`, `Accordion`, `Slider`, `InputOtp`, `TagInput`, `FileDropzone` |
| Overlays & Notifications | `CommandPalette`, `Dialog`, `AlertDialog`, `Drawer`, `Popover`, `HoverCard`, `ContextMenu`, `DropdownMenu`, `Tooltip`, `ToastProvider`, `useToast` |
| Feedback, Identity & Status | `Alert`, `AnnouncementBanner`, `Progress`, `Meter`, `Spinner`, `Skeleton`, `EmptyState`, `CalloutBanner`, `CreditBalanceCard`, `DepositAmountSelector`, `FeeBreakdown`, `Avatar`, `AvatarGroup`, `StatusDot` |
| Navigation | `Breadcrumbs`, `Pagination` |
| Brand & Texture | `SigilMark`, `SigilLogo`, `DitherSigilLogo`, `DitherDivider`, `DitherFrame`, `DitherMask`, `ColorSwatchCard`, `Kicker`, `Badge`, `ArticleCard` |
| Tokens | `INCANTATION_META`, `CHART_SERIES_COLORS`, `COLORS`, `PILLAR_THEMES`, `BRAND_COLOR_SCALES`, `NEUTRAL_SWATCHES`, `TYPOGRAPHY`, `SPACING`, `MOTION` |

## Development

```bash
npm run typecheck
npm run build
```

## Related

- Live interactive reference: [onsigil.com/incantation](https://onsigil.com/incantation)
- Typefaces (SIL OFL 1.1): [github.com/onsigil/rune-fonts](https://github.com/onsigil/rune-fonts)
