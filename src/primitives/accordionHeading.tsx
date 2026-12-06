import { createContext, useContext, type ComponentType, type ReactNode } from 'react'

const InsideAccordionHeader = createContext(false)

export function AccordionHeadingScope({ children }: { children?: ReactNode }) {
  return <InsideAccordionHeader.Provider value>{children}</InsideAccordionHeader.Provider>
}

export function AutoAccordionHeading({ heading: Heading, children }: {
  heading: ComponentType<{ children?: ReactNode }>; children?: ReactNode
}) {
  return useContext(InsideAccordionHeader) ? <>{children}</> : <Heading>{children}</Heading>
}
