'use client'

import qrCode from 'qrcode-generator'
import { useMemo } from 'react'
import { ArrowDownload16Regular } from '@fluentui/react-icons'
import { Button, Card, Container, CopyField, FieldError, Heading, VStack } from 'wss3-forge'

export interface QrCodeProps {
  url: string
  filename?: string
}

function encodeUrl(value: string) {
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return
    if (url.href.length > 1600) return
    const qr = qrCode(0, 'M')
    qr.addData(url.href, 'Byte')
    qr.make()
    const cell = Math.max(4, Math.ceil(220 / qr.getModuleCount()))
    return { value: url.href, image: qr.createDataURL(cell, cell * 4) }
  } catch {
    return undefined
  }
}

export function QrCode({ url, filename = 'qr-code.gif' }: QrCodeProps) {
  const encoded = useMemo(() => encodeUrl(url), [url])
  if (!encoded) return <FieldError>Enter an HTTP or HTTPS link of up to 1,600 characters.</FieldError>

  return (
    <Container maxWidth={304} padding={0}>
      <Card variant="outlined" padding="md">
        <VStack gap="md">
          <Heading level={3} size="md" align="center">Scan to open</Heading>
          <img src={encoded.image} alt="QR code for the displayed link" width={220} height={220}
            style={{ display: 'block', alignSelf: 'center', maxInlineSize: '100%', blockSize: 'auto', aspectRatio: '1' }} />
          <CopyField key={encoded.value} value={encoded.value} label="Encoded link" copyLabel="Copy link"
            successLabel="Link copied" errorLabel="Could not copy the link" />
          <Button type="button" fullWidth icon={<ArrowDownload16Regular aria-hidden="true" />} onClick={event => {
            const link = event.currentTarget.ownerDocument.createElement('a')
            link.href = encoded.image
            link.download = filename
            link.click()
          }}>Download QR code</Button>
        </VStack>
      </Card>
    </Container>
  )
}
