import { useId, type ComponentPropsWithoutRef, type HTMLAttributeAnchorTarget, type ReactNode } from 'react'
import { WebbaLogo } from './WebbaLogo'
import '../styles/footer.css'

export interface FooterLink {
  label: string
  href?: string
  onClick?: () => void
  target?: HTMLAttributeAnchorTarget
  rel?: string
}

export interface FooterSection {
  title: string
  links: FooterLink[]
}

export interface FooterProps extends Omit<ComponentPropsWithoutRef<'footer'>, 'children' | 'copyright'> {
  logo?: ReactNode
  logoHref?: string
  /** Accessible name for a linked logo or custom brand mark. */
  logoLabel?: string
  /** Where the logo link opens. Defaults to the current tab. */
  logoTarget?: HTMLAttributeAnchorTarget
  tagline?: string
  sections?: FooterSection[]
  socialLinks?: ReactNode
  copyright?: string
  bottomLinks?: FooterLink[]
  variant?: 'default' | 'minimal' | 'centered' | 'stacked' | 'split' | 'inline' | 'directory'
}

function FooterLinkItem({ link }: { link: FooterLink }) {
  if (link.href !== undefined) {
    return <a className="forge-footer-link" href={link.href} onClick={link.onClick}
      target={link.target} rel={link.rel ?? (link.target === '_blank' ? 'noopener noreferrer' : undefined)}>{link.label}</a>
  }
  if (link.onClick) return <button type="button" className="forge-footer-link" onClick={link.onClick}>{link.label}</button>
  return <span className="forge-footer-label">{link.label}</span>
}

function LinkList({ links }: { links: FooterLink[] }) {
  return <ul className="forge-footer-list">{links.map((link, index) => (
    <li key={index}><FooterLinkItem link={link} /></li>
  ))}</ul>
}

function FooterLinks({ links }: { links?: FooterLink[] }) {
  if (!links?.length) return null
  return <nav className="forge-footer-links" aria-label="Footer links"><LinkList links={links} /></nav>
}

function SectionLinks({ section }: { section: FooterSection }) {
  const titleId = useId()
  return <nav className="forge-footer-section" aria-labelledby={titleId}>
    <h2 id={titleId}>{section.title}</h2>
    <LinkList links={section.links} />
  </nav>
}

export function Footer({
  logo, logoHref, logoLabel, logoTarget, tagline, sections, socialLinks, copyright, bottomLinks,
  variant = 'default', ...props
}: FooterProps) {
  const mark = logo === undefined ? <WebbaLogo /> : logo
  const copyrightText = copyright || ('© ' + new Date().getFullYear() + ' All rights reserved.')
  const hasBrand = Boolean(mark || tagline || socialLinks)
  const brand = hasBrand && <div className="forge-footer-brand">
    {mark && (logoHref !== undefined
      ? <a className="forge-footer-logo" href={logoHref} target={logoTarget} rel={logoTarget === '_blank' ? 'noopener noreferrer' : undefined}
          aria-label={logoLabel ?? (logo === undefined ? 'Webba home' : 'Home')}>{mark}</a>
      : <span className="forge-footer-logo" role={logoLabel ? 'img' : undefined} aria-label={logoLabel}>{mark}</span>)}
    {tagline && <p>{tagline}</p>}
    {socialLinks && <div className="forge-footer-social">{socialLinks}</div>}
  </div>
  const sectionList = sections?.filter(section => section.links.length)
  const navigation = sectionList?.length ? <div className="forge-footer-sections">
    {sectionList.map((section, index) => <SectionLinks key={index} section={section} />)}
  </div> : null
  const grouped = variant !== 'minimal' && variant !== 'centered' && variant !== 'directory'
  const bottom = <div className="forge-footer-bottom">
    {variant === 'centered' && <FooterLinks links={bottomLinks} />}
    <small>{copyrightText}</small>
    {variant !== 'centered' && <FooterLinks links={bottomLinks} />}
  </div>

  return <footer {...props} data-forge-footer={variant}>
    <div className="forge-footer-inner">
      {grouped && (hasBrand || navigation) && <div className="forge-footer-main">
        {brand}
        {navigation}
      </div>}
      {variant === 'centered' && brand}
      {variant === 'directory' ? <>
        {navigation}
        <div className="forge-footer-directory-base">{brand}{bottom}</div>
      </> : bottom}
    </div>
  </footer>
}

export interface SimpleFooterProps extends Omit<ComponentPropsWithoutRef<'footer'>, 'children'> {
  companyName?: string
  /** Replaces the generated copyright, including its year. */
  text?: string
  links?: FooterLink[]
}

export function SimpleFooter({ companyName, text, links, ...props }: SimpleFooterProps) {
  const year = new Date().getFullYear()
  return <footer {...props} data-forge-footer="simple">
    <div className="forge-footer-bottom">
      <small>{text || ('© ' + year + (companyName ? ' ' + companyName + '. All rights reserved.' : ''))}</small>
      <FooterLinks links={links} />
    </div>
  </footer>
}
