import { createElement, forwardRef, type ComponentPropsWithoutRef, type ComponentRef } from 'react'
import { AccordionHeadingScope, AutoAccordionHeading } from './primitives/accordionHeading'
import { Accordion as Base } from '@base-ui/react/accordion'
import { useAccordionSlide } from './components/useAccordionSlide'
import type { AccordionPresentationProps } from './components/accordionStyles'
import { accordionStyle, accordionParts as parts } from './primitives/accordionParts'
import { styledPart } from './primitives/styledPart'
import { collapsibleTriggerClasses, type CollapsibleTriggerAppearance } from './primitives/collapsibleTriggerStyles'

export const Accordion = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Base.Root> & AccordionPresentationProps>(
  function Accordion({ animated, hoverEffect, style, ...props }, ref) {
    const rootRef = useAccordionSlide(ref, animated)
    const rootProps = { ...props, ref: rootRef, 'data-forge-part': 'accordion', style: accordionStyle(hoverEffect, style) }
    return createElement(Base.Root, rootProps)
  }
) as <Value = any>(props: Base.Root.Props<Value> & AccordionPresentationProps) => React.JSX.Element
export const AccordionItem: typeof Base.Item = styledPart(Base.Item, ...parts.item)
const HeadingPart = styledPart(Base.Header, ...parts.header)
const TriggerPart = styledPart(Base.Trigger, ...parts.trigger)
export const AccordionHeader = forwardRef<ComponentRef<typeof HeadingPart>, ComponentPropsWithoutRef<typeof HeadingPart>>(function AccordionHeader(props, ref) {
  return createElement(AccordionHeadingScope, null, createElement(HeadingPart, { ...props, ref }))
})
export const AccordionTrigger = forwardRef<ComponentRef<typeof TriggerPart>, ComponentPropsWithoutRef<typeof TriggerPart>>(function AccordionTrigger(props, ref) {
  return createElement(AutoAccordionHeading, { heading: HeadingPart }, createElement(TriggerPart, { ...props, ref }))
})
export const AccordionContent: typeof Base.Panel = styledPart(Base.Panel, ...parts.content)

export { Alert, AlertAction, AlertDescription, AlertTitle, type AlertProps } from './components/Alert'
export { AspectRatio, type AspectRatioProps } from './hooks/useResponsive'

export { Attachment, AttachmentMedia, AttachmentContent, AttachmentTitle, AttachmentDescription, AttachmentActions, AttachmentGroup } from './components/Attachment'
export { AttachmentTrigger, AttachmentAction } from './primitives/attachmentBase'
export * from './primitives/baseAlertDialog'
export * from './primitives/baseAvatar'

export { Bubble, BubbleGroup, BubbleReactions, type BubbleProps, type BubbleReactionsProps } from './components/Bubble'
export { BubbleContent, type BubbleContentProps } from './primitives/bubbleBase'
export { Badge } from './primitives/baseBadge'
export { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbSeparator, BreadcrumbPage, BreadcrumbEllipsis } from './components/Breadcrumbs'
export * from './primitives/baseBreadcrumb'

export { ButtonGroup, type ButtonGroupProps } from './components/ButtonGroup'
export { ButtonGroupText, ButtonGroupSeparator } from './primitives/buttonGroupBase'
export { Button } from './primitives/baseButton'

export { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter, type CardProps } from './components/Card'
export { DateCalendar as Calendar, CalendarDayButton, type DateCalendarProps as CalendarProps } from './components/DateCalendar'

export { useCarousel, Carousel, CarouselContent, CarouselItem, type CarouselApi, type CarouselOptions, type CarouselPlugins } from './components/Carousel'

export { Checkbox } from './primitives/baseCheckbox'

export { CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockContent, CodeBlockLine, CodeBlockFooter, useHighlightedCode, type CodeBlockProps } from './components/CodeBlock'

export { Command, type CommandProps, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator, CommandShortcut } from './components/Command'
export * from './primitives/baseCombobox'
import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible'
export const Collapsible: typeof BaseCollapsible.Root = styledPart(BaseCollapsible.Root, 'collapsible', {})
const DisclosureTrigger: typeof BaseCollapsible.Trigger = styledPart(BaseCollapsible.Trigger, 'collapsible-trigger', {})
type DisclosureTriggerProps = ComponentPropsWithoutRef<typeof DisclosureTrigger> & CollapsibleTriggerAppearance
export const CollapsibleTrigger = forwardRef<ComponentRef<typeof DisclosureTrigger>, DisclosureTriggerProps>(function CollapsibleTrigger(
  { variant, size, fullWidth, className, ...props }, ref
) {
  if (props.render && variant === undefined && size === undefined && fullWidth === undefined) {
    return createElement(DisclosureTrigger, { ...props, ref, className })
  }

  const appearance = { variant, size, fullWidth }
  return createElement(DisclosureTrigger, {
    ...props, ref,
    className: typeof className === 'function'
        ? state => collapsibleTriggerClasses(appearance, className(state))
        : collapsibleTriggerClasses(appearance, className)
  })
})

export const CollapsibleContent: typeof BaseCollapsible.Panel = styledPart(BaseCollapsible.Panel, 'collapsible-content', {})
export { CommandDialog, type CommandDialogProps } from './primitives/baseCommandDialog'

export { CodeBlock, CodeBlockCopyButton } from './primitives/baseCodeBlock'
export * from './primitives/baseContextMenu'

export { TableRoot, TableRoot as Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption } from './components/TableParts'
export * from './primitives/basePopover'
export * from './primitives/baseDialog'
export * from './primitives/baseDirection'

export { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter, DrawerClose, DrawerSwipeHandle } from './primitives/baseSwipeDrawer'
export * from './primitives/baseDropdownMenu'

export { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from './components/Empty'
export type { EmptyProps, EmptyMediaProps, EmptyTitleProps, EmptyContentProps } from './components/Empty'
export * from './primitives/baseHoverCard'
export { Input } from './primitives/baseInput'
export { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSeparator, FieldSet, FieldTitle, FieldLabel } from './components/Field'
export type { FieldProps, FieldErrorProps } from './components/Field'

export { InputGroup, InputGroupAddon, InputGroupText, InputGroupInput, InputGroupTextarea, InputGroupButton } from './primitives/baseInputGroup'

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator, REGEXP_ONLY_DIGITS, REGEXP_ONLY_CHARS, REGEXP_ONLY_DIGITS_AND_CHARS } from './components/InputOTP'
export type { InputOTPProps, InputOTPSlotProps } from './components/InputOTP'

export { Kbd, KbdGroup, type KbdProps } from './components/Typography'
export { Label, type LabelProps } from './components/Typography'
export * from './primitives/baseItem'
export { ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemHeader, ItemFooter } from './components/Item'

export { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader, type MessageProps } from './components/Message'

export { Marker, MarkerIcon, MarkerContent } from './primitives/baseMarker'
export * from './primitives/baseMenubar'

export { NativeSelect, NativeSelectOption, NativeSelectOptGroup, type NativeSelectProps } from './primitives/nativeSelect'
export * from './primitives/baseNavigationMenu'

export { PaginationRoot as Pagination, PaginationContent, PaginationItem, PaginationEllipsis } from './components/PaginationParts'
export { PaginationLink, PaginationNext, PaginationPrevious } from './primitives/basePagination'

export * from './components/MessageScroller'
export * from './primitives/baseProgress'

export { QuestionnaireRoot as Questionnaire, QuestionnaireProgress, QuestionnaireItem, QuestionnaireTitle, QuestionnaireDescription, QuestionnaireChoices, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireInput, QuestionnaireError, QuestionnaireActions, QuestionnairePrevious, QuestionnaireSkip, QuestionnaireNext, QuestionnaireSubmit } from './components/QuestionnaireParts'
export type { QuestionnaireRootProps } from './components/QuestionnaireParts'
export type { QuestionnaireChoiceDefinition, QuestionnaireItemDefinition, QuestionnaireInputType, QuestionnaireItemStatus, QuestionnaireShortcutMode } from './components/QuestionnaireParts'
export * from './primitives/baseRadioGroup'
export * from './primitives/baseScrollArea'
export * from './primitives/resizablePanels'

export * from './primitives/baseSelect'

export { Skeleton } from './components/Skeleton'
export type { SkeletonProps } from './components/Skeleton'
export * from './primitives/baseSheet'
export { Separator } from './primitives/baseuiSeparator'
export * from './primitives/baseSlider'
export * from './primitives/baseSidebar'
export { SidebarAccountMenu, type SidebarAccountMenuProps } from './components/SidebarAccountMenu'
export { Toggle, type ToggleProps } from './primitives/baseToggle'
export { Switch } from './primitives/baseSwitch'
export { SpinnerIcon as Spinner, type SpinnerIconProps as SpinnerProps } from './components/SpinnerIcon'
export { ToggleGroup, ToggleGroupItem, type ToggleGroupProps, type ToggleGroupItemProps } from './primitives/baseToggleGroup'
export * from './primitives/baseTabs'
export { TextareaControl as Textarea, type TextareaControlProps as TextareaProps } from './components/TextareaControl'
export * from './primitives/baseToast'
export { Trace, TraceDescription, TraceIcon, TraceLine, TraceTitle } from './components/Trace'
export { TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent } from './primitives/baseTrace'
export * from './primitives/baseTooltip'
export { Typography, TypographyScroll, type TypographyProps, type TypographyScrollProps } from './components/Typeset'

export { badgeVariants, buttonVariants, buttonGroupVariants, markerVariants, toggleVariants } from './components/variantClasses'

export { CarouselPrevious, CarouselNext } from './primitives/baseCarousel'

export type { SidebarSearchConfig, SidebarTeamSwitcherConfig } from './components/SidebarChrome'
