import { createElement, forwardRef, type ComponentPropsWithoutRef, type ComponentRef } from 'react'
import { AccordionHeadingScope, AutoAccordionHeading } from './primitives/accordionHeading'
import { Accordion as Radix } from 'radix-ui'
import { useAccordionSlide } from './components/useAccordionSlide'
import type { AccordionPresentationProps } from './components/accordionStyles'
import { accordionStyle, accordionParts as parts } from './primitives/accordionParts'
import { styledPart } from './primitives/styledPart'
import { collapsibleTriggerClasses, type CollapsibleTriggerAppearance } from './primitives/collapsibleTriggerStyles'

export const Accordion = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof Radix.Root> & AccordionPresentationProps>(
  function Accordion({ animated, hoverEffect, style, ...props }, ref) {
    const rootRef = useAccordionSlide(ref, animated)
    const rootProps = { ...props, ref: rootRef, 'data-forge-part': 'accordion', style: accordionStyle(hoverEffect, style) }
    return createElement(Radix.Root, rootProps)
  }
)
export const AccordionItem: typeof Radix.Item = styledPart(Radix.Item, ...parts.item)
const HeadingPart = styledPart(Radix.Header, ...parts.header)
const TriggerPart = styledPart(Radix.Trigger, ...parts.trigger)
export const AccordionHeader = forwardRef<ComponentRef<typeof HeadingPart>, ComponentPropsWithoutRef<typeof HeadingPart>>(function AccordionHeader(props, ref) {
  return createElement(AccordionHeadingScope, null, createElement(HeadingPart, { ...props, ref }))
})
export const AccordionTrigger = forwardRef<ComponentRef<typeof TriggerPart>, ComponentPropsWithoutRef<typeof TriggerPart>>(function AccordionTrigger(props, ref) {
  return createElement(AutoAccordionHeading, { heading: HeadingPart }, createElement(TriggerPart, { ...props, ref }))
})
export const AccordionContent: typeof Radix.Content = styledPart(Radix.Content, ...parts.content)

export { Alert, AlertAction, AlertDescription, AlertTitle, type AlertProps } from './components/Alert'
export { AspectRatio, type AspectRatioProps } from './primitives/radixAspectRatio'

export { Attachment, AttachmentMedia, AttachmentContent, AttachmentTitle, AttachmentDescription, AttachmentActions, AttachmentGroup } from './components/Attachment'
export { AttachmentTrigger, AttachmentAction } from './primitives/attachmentRadix'
export * from './primitives/radixAlertDialog'
export * from './primitives/radixAvatar'

export { Bubble, BubbleGroup, BubbleReactions, type BubbleProps, type BubbleReactionsProps } from './components/Bubble'
export { BubbleContent, type BubbleContentProps } from './primitives/bubbleRadix'
export { Badge } from './primitives/radixBadge'
export { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbSeparator, BreadcrumbPage, BreadcrumbEllipsis } from './components/Breadcrumbs'
export * from './primitives/radixBreadcrumb'

export { ButtonGroup, type ButtonGroupProps } from './components/ButtonGroup'
export { ButtonGroupText, ButtonGroupSeparator } from './primitives/buttonGroupRadix'
export { Button } from './primitives/radixButton'

export { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter, type CardProps } from './components/Card'
export { DateCalendar as Calendar, CalendarDayButton, type DateCalendarProps as CalendarProps } from './components/DateCalendar'

export { useCarousel, Carousel, CarouselContent, CarouselItem, type CarouselApi, type CarouselOptions, type CarouselPlugins } from './components/Carousel'

export { Checkbox } from './primitives/radixCheckbox'

export { CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockContent, CodeBlockLine, CodeBlockFooter, useHighlightedCode, type CodeBlockProps } from './components/CodeBlock'

export { Command, type CommandProps, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator, CommandShortcut } from './components/Command'
import { Collapsible as RadixCollapsible } from 'radix-ui'
export const Collapsible: typeof RadixCollapsible.Root = styledPart(RadixCollapsible.Root, 'collapsible', {})
const DisclosureTrigger: typeof RadixCollapsible.Trigger = styledPart(RadixCollapsible.Trigger, 'collapsible-trigger', {})
type DisclosureTriggerProps = ComponentPropsWithoutRef<typeof DisclosureTrigger> & CollapsibleTriggerAppearance
export const CollapsibleTrigger = forwardRef<ComponentRef<typeof DisclosureTrigger>, DisclosureTriggerProps>(function CollapsibleTrigger(
  { variant, size, fullWidth, className, ...props }, ref
) {
  if (props.asChild && variant === undefined && size === undefined && fullWidth === undefined) {
    return createElement(DisclosureTrigger, { ...props, ref, className })
  }

  const appearance = { variant, size, fullWidth }
  return createElement(DisclosureTrigger, {
    ...props, ref,
    className: collapsibleTriggerClasses(appearance, className)
  })
})

export const CollapsibleContent: typeof RadixCollapsible.Content = styledPart(RadixCollapsible.Content, 'collapsible-content', {})
export { CommandDialog, type CommandDialogProps } from './primitives/radixCommandDialog'

export { CodeBlock, CodeBlockCopyButton } from './primitives/radixCodeBlock'
export * from './primitives/radixContextMenu'

export { TableRoot, TableRoot as Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption } from './components/TableParts'
export * from './primitives/radixPopover'
export * from './primitives/radixDialog'
export * from './primitives/radixDirection'

export { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter, DrawerClose, DrawerSwipeHandle } from './components/SwipeDrawer'
export * from './primitives/radixDropdownMenu'

export { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from './components/Empty'
export type { EmptyProps, EmptyMediaProps, EmptyTitleProps, EmptyContentProps } from './components/Empty'
export * from './primitives/radixHoverCard'
export { InputControl as Input } from './components/InputControl'
export { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSeparator, FieldSet, FieldTitle } from './components/Field'
export type { FieldProps, FieldErrorProps } from './components/Field'
export { FieldLabel } from './primitives/radixField'

export { InputGroup, InputGroupAddon, InputGroupText, InputGroupInput, InputGroupTextarea, InputGroupButton } from './primitives/radixInputGroup'

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator, REGEXP_ONLY_DIGITS, REGEXP_ONLY_CHARS, REGEXP_ONLY_DIGITS_AND_CHARS } from './components/InputOTP'
export type { InputOTPProps, InputOTPSlotProps } from './components/InputOTP'

export { Kbd, KbdGroup, type KbdProps } from './components/Typography'
export { Label } from './primitives/radixField'
export * from './primitives/radixItem'
export { ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemHeader, ItemFooter } from './components/Item'

export { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader, type MessageProps } from './components/Message'

export { Marker, MarkerIcon, MarkerContent } from './primitives/radixMarker'
export * from './primitives/radixMenubar'

export { NativeSelect, NativeSelectOption, NativeSelectOptGroup, type NativeSelectProps } from './primitives/nativeSelect'
export * from './primitives/radixNavigationMenu'

export { PaginationRoot as Pagination, PaginationContent, PaginationItem, PaginationEllipsis } from './components/PaginationParts'
export { PaginationLink, PaginationNext, PaginationPrevious } from './primitives/radixPagination'

export * from './components/MessageScroller'
export * from './primitives/radixProgress'

export { QuestionnaireRoot as Questionnaire, QuestionnaireProgress, QuestionnaireItem, QuestionnaireTitle, QuestionnaireDescription, QuestionnaireChoices, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireInput, QuestionnaireError, QuestionnaireActions, QuestionnairePrevious, QuestionnaireSkip, QuestionnaireNext, QuestionnaireSubmit } from './components/QuestionnaireParts'
export type { QuestionnaireRootProps } from './components/QuestionnaireParts'
export type { QuestionnaireChoiceDefinition, QuestionnaireItemDefinition, QuestionnaireInputType, QuestionnaireItemStatus, QuestionnaireShortcutMode } from './components/QuestionnaireParts'
export * from './primitives/radixRadioGroup'
export * from './primitives/radixScrollArea'
export * from './primitives/resizablePanels'

export * from './primitives/radixSelect'

export { Skeleton } from './components/Skeleton'
export type { SkeletonProps } from './components/Skeleton'
export * from './primitives/radixSheet'
export { Separator } from './primitives/radixSeparator'
export { ArraySlider as Slider, type ArraySliderProps as SliderProps } from './components/ArraySlider'
export * from './primitives/radixSidebar'
export { SidebarAccountMenu, type SidebarAccountMenuProps } from './components/SidebarAccountMenu'
export { Toggle, type ToggleProps } from './primitives/radixToggle'
export { Switch } from './primitives/radixSwitch'
export { SpinnerIcon as Spinner, type SpinnerIconProps as SpinnerProps } from './components/SpinnerIcon'
export { CompoundToggleGroup as ToggleGroup, CompoundToggleGroupItem as ToggleGroupItem, type CompoundToggleGroupProps as ToggleGroupProps, type ToggleGroupItemProps } from './components/CompoundToggleGroup'
export { ComposableTabs as Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants, type TabsListProps, type ComposableTabsProps as TabsProps } from './components/TabsParts'
export { TextareaControl as Textarea, type TextareaControlProps as TextareaProps } from './components/TextareaControl'
export { Trace, TraceDescription, TraceIcon, TraceLine, TraceTitle } from './components/Trace'
export { TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent } from './primitives/radixTrace'
export { ComposableTooltip as Tooltip, TooltipProvider, TooltipTrigger, TooltipContent, type TooltipProviderProps, type ComposableTooltipProps as TooltipProps, type TooltipContentProps } from './components/TooltipParts'
export { Typography, TypographyScroll, type TypographyProps, type TypographyScrollProps } from './components/Typeset'

export { badgeVariants, buttonVariants, buttonGroupVariants, markerVariants, toggleVariants } from './components/variantClasses'

export { CarouselPrevious, CarouselNext } from './primitives/radixCarousel'

export type { SidebarSearchConfig, SidebarTeamSwitcherConfig } from './components/SidebarChrome'
