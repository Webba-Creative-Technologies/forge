'use client'

import { CopyField } from 'wss3-forge'

export interface CopyLinkFieldProps {
  url: string
  label?: string
}

export function CopyLinkField({ url, label = 'Link' }: CopyLinkFieldProps) {
  return <CopyField key={url} value={url} label={label} copyLabel="Copy link" disabled={!url}
    successLabel="Link copied" errorLabel="Could not copy the link" />
}
