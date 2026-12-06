import type { ReactNode } from 'react'
import { ArrowDownload16Regular, DocumentText20Regular } from '@fluentui/react-icons'
import { Attachment, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle, Box, Button, VStack } from 'wss3-forge'

export interface AttachmentPreviewProps {
  filename: string
  href: string
  metadata?: string
  preview?: ReactNode
}

export function AttachmentPreview({ filename, href, metadata, preview }: AttachmentPreviewProps) {
  return (
    <VStack gap="sm" align="stretch">
      <Attachment style={{ display: 'flex', flexWrap: 'wrap' }}>
        <AttachmentMedia aria-hidden="true"><DocumentText20Regular /></AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>{filename}</AttachmentTitle>
          {metadata && <AttachmentDescription>{metadata}</AttachmentDescription>}
        </AttachmentContent>
        <AttachmentActions>
          <Button href={href} download={filename} aria-label={`Download ${filename}`} size="sm" variant="secondary"
            icon={<ArrowDownload16Regular aria-hidden="true" />}>Download</Button>
        </AttachmentActions>
      </Attachment>
      {preview != null && <Box bg="var(--bg-tertiary)" p="md" rounded="sm" style={{ minInlineSize: 0 }}>{preview}</Box>}
    </VStack>
  )
}
