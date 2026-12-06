'use client'

import { useEffect, useRef, useState } from 'react'
import { Box, Button, Card, FieldDescription, FieldError, Heading, HStack, InputOTP, InputOTPGroup, InputOTPSlot, REGEXP_ONLY_DIGITS, VStack, useIsMobile } from 'wss3-forge'

export interface OtpResendProps {
  onVerify: (code: string) => void | Promise<void>
  onResend: () => void | Promise<void>
  length?: number
  cooldownSeconds?: number
}

export function OtpResend({ onVerify, onResend, length = 6, cooldownSeconds = 30 }: OtpResendProps) {
  const compact = useIsMobile()
  const [code, setCode] = useState('')
  const [action, setAction] = useState<'verify' | 'resend' | null>(null)
  const [seconds, setSeconds] = useState(0)
  const [notice, setNotice] = useState<{ error?: boolean; text: string }>()
  const inFlight = useRef(false)

  useEffect(() => {
    if (seconds === 0) return
    const timer = setTimeout(() => setSeconds(current => Math.max(0, current - 1)), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  async function run(next: 'verify' | 'resend') {
    if (inFlight.current || (next === 'verify' ? code.length !== length : seconds > 0)) return
    inFlight.current = true
    setAction(next)
    setNotice(undefined)
    try {
      if (next === 'verify') {
        await onVerify(code)
        setNotice({ text: 'Code verified.' })
      } else {
        await onResend()
        setCode('')
        setSeconds(Math.max(0, Math.ceil(cooldownSeconds)))
        setNotice({ text: 'New code sent.' })
      }
    } catch {
      setNotice({ error: true, text: next === 'verify' ? 'Could not verify the code.' : 'Could not resend the code.' })
    } finally {
      inFlight.current = false
      setAction(null)
    }
  }

  return <Card variant="outlined" padding={compact ? 'sm' : 'md'}>
    <form aria-busy={action !== null} onSubmit={event => { event.preventDefault(); void run('verify') }}>
      <VStack gap="md">
        <Box px={compact ? 'sm' : undefined} pt={compact ? 'sm' : undefined}>
          <Heading level={3}>Verify your code</Heading>
        </Box>
        <Box maxW="100%" mx="auto" style={{ overflowX: 'auto' }}>
          <InputOTP value={code} onChange={value => { setCode(value); setNotice(undefined) }} disabled={action !== null}
            aria-label="Verification code" maxLength={length} pattern={REGEXP_ONLY_DIGITS}>
            <InputOTPGroup>{Array.from({ length }, (_, index) => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup>
          </InputOTP>
        </Box>
        <Box px={compact ? 'sm' : undefined} pb={compact ? 'sm' : undefined}>
          <VStack gap="sm">
            <HStack gap="sm" justify="center" wrap>
              <Button type="submit" size="sm" loading={action === 'verify'} disabled={action !== null || code.length !== length}>Verify code</Button>
              <Button type="button" variant="secondary" size="sm" loading={action === 'resend'} disabled={action !== null || seconds > 0}
                onClick={() => void run('resend')}>{seconds ? 'Resend in ' + seconds + 's' : 'Resend code'}</Button>
            </HStack>
            {notice && (notice.error ? <FieldError>{notice.text}</FieldError> : <FieldDescription role="status">{notice.text}</FieldDescription>)}
          </VStack>
        </Box>
      </VStack>
    </form>
  </Card>
}
