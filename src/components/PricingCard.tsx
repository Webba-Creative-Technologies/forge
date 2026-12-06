import { useId, type CSSProperties, type ReactNode } from 'react'
import { Checkmark16Filled } from '@fluentui/react-icons'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card'
import { Heading, Text } from './Typography'
import { Badge } from './Badge'
import { Button } from './Button'
import { VStack, HStack } from '../hooks/useResponsive'

// PRICING CARD
// Composable pricing tier card. Built on top of Card + VStack + Heading +
// Text + Badge + Button + Checkmark icon, so it inherits the design
// system (radius, padding, shadow, hover) and a featured-tier highlight
// works without literal hex.
//
// @example
//   <PricingCard
//     tier="Pro"
//     price="$12"
//     period="/ user / month"
//     tagline="For growing product teams."
//     features={['Unlimited workspaces', 'Async standups', 'SSO']}
//     cta={{ label: 'Start free', onClick: () => {} }}
//     featured
//   />

export interface PricingCardFeature {
  /** Bullet text. Pre-formatted, can be a node for inline emphasis. */
  text: ReactNode
  /** Render this bullet muted (e.g. an "everything in Pro plus..." separator). @default false */
  muted?: boolean
}

interface PricingCardProps {
  /** Tier name (Free / Pro / Team / Enterprise). Rendered as the card heading. */
  tier: ReactNode
  /** Pre-formatted price string ("$0", "$12", "Contact us"). */
  price: ReactNode
  /** Optional unit caption shown next to the price ("/ month", "/ user / mo"). */
  period?: ReactNode
  /** One-line tagline below the price. */
  tagline?: ReactNode
  /** Feature bullets. Pass strings or `{ text, muted }`. */
  features: Array<ReactNode | PricingCardFeature>
  /** Primary CTA. Set `variant` to override the default (primary on featured, secondary otherwise). */
  cta: {
    label: ReactNode
    onClick?: () => void
    href?: string
    disabled?: boolean
    variant?: 'primary' | 'secondary' | 'ghost'
  }
  /** Highlight this tier as the featured pick. Places a badge beside the tier name and uses a primary action. @default false */
  featured?: boolean
  /** Badge label shown when `featured` is true. @default 'Most popular' */
  featuredLabel?: ReactNode
  /** Hover effect on the card. @default true */
  hoverable?: boolean
  className?: string
  style?: CSSProperties
}

function normalizeFeature(item: ReactNode | PricingCardFeature): PricingCardFeature {
  if (item != null && typeof item === 'object' && 'text' in (item as PricingCardFeature)) {
    return item as PricingCardFeature
  }
  return { text: item as ReactNode }
}

export function PricingCard({
  tier,
  price,
  period,
  tagline,
  features,
  cta,
  featured = false,
  featuredLabel = 'Most popular',
  hoverable = true,
  className,
  style
}: PricingCardProps) {
  const titleId = useId()
  const action = {
    variant: cta.variant ?? (featured ? 'primary' : 'secondary'),
    fullWidth: true,
    disabled: cta.disabled,
  }

  return (
    <Card role="article" aria-labelledby={titleId} hoverable={hoverable}
      className={className} style={{ display: 'flex', flexDirection: 'column', ...style }}>
      <CardHeader style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <CardTitle><Heading id={titleId} level={3} size="lg">{tier}</Heading></CardTitle>
        {featured && <CardAction><Badge variant="secondary" size="sm">{featuredLabel}</Badge></CardAction>}
      </CardHeader>
      <CardContent style={{ flex: 1 }}>
        <VStack gap="lg">
          <VStack gap="sm">
            <HStack align="baseline" gap="sm" wrap>
              <Text weight="bold" style={{ fontSize: '2rem', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}>{price}</Text>
              {period && <Text size="sm" color="muted">{period}</Text>}
            </HStack>
            {tagline && <CardDescription>{tagline}</CardDescription>}
          </VStack>
          {features.length > 0 && <ul style={{ display: 'grid', gap: 'var(--spacing-md)', listStyle: 'none', margin: 0, padding: 0 }}>
            {features.map((item, index) => {
              const feature = normalizeFeature(item)
              return <li key={index}>
                <HStack gap="sm" align="start">
                  <Checkmark16Filled aria-hidden="true" style={{ flexShrink: 0, marginTop: 2, color: 'var(--text-secondary)' }} />
                  <Text size="sm" color={feature.muted ? 'muted' : 'primary'}>{feature.text}</Text>
                </HStack>
              </li>
            })}
          </ul>}
        </VStack>
      </CardContent>
      <CardFooter>
        {cta.href
          ? <Button {...action} href={cta.href} onClick={cta.onClick}>{cta.label}</Button>
          : <Button {...action} type="button" onClick={cta.onClick}>{cta.label}</Button>}
      </CardFooter>
    </Card>
  )
}
