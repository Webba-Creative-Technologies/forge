import { createElement, forwardRef, type ComponentPropsWithoutRef, type ComponentRef } from 'react'
import { AccordionHeadingScope, AutoAccordionHeading } from './primitives/accordionHeading'
import { Button, Disclosure, DisclosureGroup, DisclosurePanel, Heading } from 'react-aria-components/DisclosureGroup'
import { useAccordionSlide } from './components/useAccordionSlide'
import type { AccordionPresentationProps } from './components/accordionStyles'
import { accordionStyle, accordionParts as parts } from './primitives/accordionParts'
import { styledPart } from './primitives/styledPart'
import { collapsibleTriggerClasses, type CollapsibleTriggerAppearance } from './primitives/collapsibleTriggerStyles'

export const Accordion = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof DisclosureGroup> & AccordionPresentationProps>(
  function Accordion({ animated, hoverEffect, style, ...props }, ref) {
    const rootRef = useAccordionSlide(ref, animated)
    const rootProps = { ...props, ref: rootRef, 'data-forge-part': 'accordion', style: accordionStyle(hoverEffect, style) }
    return createElement(DisclosureGroup, rootProps)
  }
)
export const AccordionItem: typeof Disclosure = styledPart(Disclosure, ...parts.item)
const HeadingPart = styledPart(Heading, ...parts.header)
const TriggerPart = styledPart(Button, ...parts.trigger, { slot: 'trigger' })
export const AccordionHeader = forwardRef<ComponentRef<typeof HeadingPart>, ComponentPropsWithoutRef<typeof HeadingPart>>(function AccordionHeader(props, ref) {
  return createElement(AccordionHeadingScope, null, createElement(HeadingPart, { ...props, ref }))
})
export const AccordionTrigger = forwardRef<ComponentRef<typeof TriggerPart>, ComponentPropsWithoutRef<typeof TriggerPart>>(function AccordionTrigger(props, ref) {
  return createElement(AutoAccordionHeading, { heading: HeadingPart }, createElement(TriggerPart, { ...props, ref }))
})
export const AccordionContent: typeof DisclosurePanel = styledPart(DisclosurePanel, ...parts.content)

export { Alert, AlertAction, AlertDescription, AlertTitle, type AlertProps } from './components/Alert'
export { AspectRatio, type AspectRatioProps } from './hooks/useResponsive'

export { Attachment, AttachmentMedia, AttachmentContent, AttachmentTitle, AttachmentDescription, AttachmentActions, AttachmentGroup } from './components/Attachment'
export { AttachmentTrigger, AttachmentAction } from './primitives/attachmentAria'
export * from './primitives/ariaAlertDialog'
export { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage, type AvatarProps, type AvatarGroupProps } from './components/Avatar'

export { Bubble, BubbleGroup, BubbleReactions, type BubbleProps, type BubbleReactionsProps } from './components/Bubble'
export { BubbleContent, type BubbleContentProps } from './components/Bubble'
export { Badge } from './components/Badge'
export { Breadcrumb, BreadcrumbPage, BreadcrumbEllipsis } from './components/Breadcrumbs'
export * from './primitives/ariaBreadcrumb'

export { ButtonGroup, type ButtonGroupProps } from './components/ButtonGroup'
export { ButtonGroupText, ButtonGroupSeparator } from './primitives/buttonGroupAria'
export { Button, LinkButton } from './primitives/ariaButton'
export { Calendar, RangeCalendar, type CalendarProps, type RangeCalendarProps } from './primitives/ariaCalendar'

export { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter, type CardProps } from './components/Card'

export { useCarousel, Carousel, CarouselContent, CarouselItem, type CarouselApi, type CarouselOptions, type CarouselPlugins } from './components/Carousel'

export { Checkbox } from './primitives/ariaCheckbox'

export { CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockContent, CodeBlockLine, CodeBlockFooter, useHighlightedCode, type CodeBlockProps } from './components/CodeBlock'

export { Command, type CommandProps, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator, CommandShortcut } from './primitives/ariaCommand'
export * from './primitives/ariaCombobox'
export const Collapsible: typeof Disclosure = styledPart(Disclosure, 'collapsible', {})
const DisclosureTrigger: typeof Button = styledPart(Button, 'collapsible-trigger', {}, { slot: 'trigger' })
type DisclosureTriggerProps = ComponentPropsWithoutRef<typeof DisclosureTrigger> & CollapsibleTriggerAppearance
export const CollapsibleTrigger = forwardRef<ComponentRef<typeof DisclosureTrigger>, DisclosureTriggerProps>(function CollapsibleTrigger(
  { variant, size, fullWidth, className, ...props }, ref
) {

  const appearance = { variant, size, fullWidth }
  return createElement(DisclosureTrigger, {
    ...props, ref,
    className: typeof className === 'function'
        ? state => collapsibleTriggerClasses(appearance, className(state))
        : collapsibleTriggerClasses(appearance, className)
  })
})

export const CollapsibleContent: typeof DisclosurePanel = styledPart(DisclosurePanel, 'collapsible-content', {})
export { CommandDialog, type CommandDialogProps } from './primitives/ariaCommandDialog'

export { CodeBlock, CodeBlockCopyButton } from './primitives/ariaCodeBlock'
export * from './primitives/ariaContextMenu'

export * from './primitives/ariaTable'
export * from './primitives/ariaPopover'
export * from './primitives/ariaDialog'
export * from './primitives/ariaDirection'

export { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter, DrawerClose, DrawerSwipeHandle } from './components/SwipeDrawer'
export * from './primitives/ariaDropdownMenu'

export { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from './components/Empty'
export type { EmptyProps, EmptyMediaProps, EmptyTitleProps, EmptyContentProps } from './components/Empty'
export * from './primitives/ariaHoverCard'
export { Input } from './primitives/ariaInput'
export { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSeparator, FieldSet, FieldTitle } from './components/Field'
export type { FieldProps, FieldErrorProps } from './components/Field'
export { FieldLabel } from './primitives/ariaField'

export { InputGroup, InputGroupAddon, InputGroupText, InputGroupInput, InputGroupTextarea, InputGroupButton } from './primitives/ariaInputGroup'

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator, REGEXP_ONLY_DIGITS, REGEXP_ONLY_CHARS, REGEXP_ONLY_DIGITS_AND_CHARS } from './components/InputOTP'
export type { InputOTPProps, InputOTPSlotProps } from './components/InputOTP'

export { Kbd, KbdGroup } from './primitives/ariaKbd'
export { Label } from './primitives/ariaField'
export * from './primitives/ariaItem'
export { ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemHeader, ItemFooter } from './components/Item'

export { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader, type MessageProps } from './components/Message'

export { Marker, MarkerIcon, MarkerContent } from './components/Marker'
export * from './components/Menubar'

export { NativeSelect, NativeSelectOption, NativeSelectOptGroup, type NativeSelectProps } from './primitives/nativeSelect'
export * from './components/NavigationMenu'

export { PaginationRoot as Pagination, PaginationContent, PaginationItem, PaginationEllipsis } from './components/PaginationParts'
export { PaginationLink, PaginationNext, PaginationPrevious } from './primitives/ariaPagination'

export * from './components/MessageScroller'
export * from './primitives/ariaProgress'

export { QuestionnaireRoot as Questionnaire, QuestionnaireProgress, QuestionnaireItem, QuestionnaireTitle, QuestionnaireDescription, QuestionnaireChoices, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireInput, QuestionnaireError, QuestionnaireActions, QuestionnairePrevious, QuestionnaireSkip, QuestionnaireNext, QuestionnaireSubmit } from './components/QuestionnaireParts'
export type { QuestionnaireRootProps } from './components/QuestionnaireParts'
export type { QuestionnaireChoiceDefinition, QuestionnaireItemDefinition, QuestionnaireInputType, QuestionnaireItemStatus, QuestionnaireShortcutMode } from './components/QuestionnaireParts'
export * from './primitives/ariaRadioGroup'
export * from './primitives/ariaScrollArea'
export * from './primitives/resizablePanels'

export * from './primitives/ariaSelect'

export { Skeleton } from './components/Skeleton'
export type { SkeletonProps } from './components/Skeleton'
export * from './primitives/ariaSheet'
export { Separator } from './primitives/reactariaSeparator'
export * from './primitives/ariaSlider'
export * from './primitives/ariaSidebar'
export { SidebarAccountMenu, type SidebarAccountMenuProps } from './components/SidebarAccountMenu'
export { Toggle, type ToggleProps } from './primitives/ariaToggle'
export { Switch } from './primitives/ariaSwitch'
export { SpinnerIcon as Spinner, type SpinnerIconProps as SpinnerProps } from './components/SpinnerIcon'
export { ToggleGroup, ToggleGroupItem, type ToggleGroupProps, type ToggleGroupItemProps } from './primitives/ariaToggleGroup'
export * from './primitives/ariaTabs'
export { Textarea } from './primitives/ariaTextarea'
export { Trace, TraceDescription, TraceIcon, TraceLine, TraceTitle } from './components/Trace'
export { TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent } from './primitives/ariaTrace'
export * from './primitives/ariaTooltip'
export { Typography, TypographyScroll, type TypographyProps, type TypographyScrollProps } from './components/Typeset'

export { badgeVariants, buttonVariants, buttonGroupVariants, markerVariants, toggleVariants } from './components/variantClasses'

export { CarouselPrevious, CarouselNext } from './primitives/ariaCarousel'

export type { SidebarSearchConfig, SidebarTeamSwitcherConfig } from './components/SidebarChrome'
