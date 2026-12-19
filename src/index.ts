export * from './tokens';

export {
  RightTriangle,
  LeftTriangle,
  DropdownTriangle,
  ExternalArrow,
  MetricArrow,
} from './components/GeometricArrow';
export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from './components/Button';
export { Kicker, type KickerProps, type KickerVariant } from './components/Kicker';
export { Badge, type BadgeProps, type BadgeTone } from './components/Badge';
export {
  SectionShell,
  type SectionShellProps,
  type ShellSurface,
  type ShellSpacing,
} from './components/SectionShell';
export { PageHero, type PageHeroProps, type BreadcrumbItem } from './components/PageHero';
export { SpecGrid, type SpecGridProps, type SpecGridItem } from './components/SpecGrid';
export { SplitFeatureCard, type SplitFeatureCardProps } from './components/SplitFeatureCard';
export { TabRail, type TabRailProps, type TabRailItem } from './components/TabRail';
export { CodeBlock, type CodeBlockProps, type CodeTab } from './components/CodeBlock';
export {
  DataTable,
  type DataTableProps,
  type DataTableColumn,
} from './components/DataTable';
export { Accordion, type AccordionProps, type AccordionItem } from './components/Accordion';
export {
  CalloutBanner,
  type CalloutBannerProps,
  type CalloutTone,
} from './components/CalloutBanner';
export { ColorSwatchCard, type ColorSwatchCardProps } from './components/ColorSwatchCard';
export { ArticleCard, type ArticleCardProps } from './components/ArticleCard';
export {
  EditorialPage,
  EditorialColumn,
  EditorialRailLayout,
  EditorialIndexRow,
  type EditorialPageProps,
  type EditorialColumnProps,
  type EditorialRailLayoutProps,
  type EditorialIndexRowProps,
} from './components/EditorialLayout';
export {
  Field,
  Input,
  Textarea,
  Select,
  TopicPills,
  FormNotice,
  type FieldProps,
  type TopicOption,
} from './components/FormControls';
export {
  Switch,
  Checkbox,
  RadioGroup,
  type SwitchProps,
  type CheckboxProps,
  type RadioOption,
  type RadioGroupProps,
} from './components/SelectionControls';
export {
  Dialog,
  Drawer,
  Tooltip,
  DropdownMenu,
  type DialogProps,
  type DrawerProps,
  type TooltipProps,
  type DropdownMenuItem,
  type DropdownMenuProps,
} from './components/Overlays';
export {
  Alert,
  Progress,
  Meter,
  Skeleton,
  EmptyState,
  type AlertProps,
  type AlertTone,
  type ProgressProps,
  type MeterProps,
  type SkeletonProps,
  type EmptyStateProps,
} from './components/Feedback';
export {
  Breadcrumbs,
  Pagination,
  Stat,
  Kbd,
  CopyButton,
  Separator,
  type TrailItem,
  type BreadcrumbsProps,
  type PaginationProps,
  type StatProps,
  type KbdProps,
  type CopyButtonProps,
  type SeparatorProps,
} from './components/NavigationAndUtility';

// Re-export brand marks and dither primitives from the canonical homepage modules
export {
  SIGIL_ICON_PATHS,
  SIGIL_WORDMARK_PATHS,
  SigilMark,
  SigilLogo,
  DitherSigilLogo,
} from './components/SigilLogo';
export { DitherDivider } from './components/DitherDivider';
export { DitherFrame } from './components/DitherFrame';

export { IncantationProvider, Link, type IncantationLinkComponent, type IncantationLinkProps, type IncantationProviderProps } from './lib/LinkProvider';
