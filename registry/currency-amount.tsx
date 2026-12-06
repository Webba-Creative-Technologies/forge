'use client'

import { Field, HStack, NumberInput, Select } from 'wss3-forge'

export interface CurrencyAmountValue {
  amount: number | ''
  currency: string
}

export interface CurrencyAmountProps {
  value: CurrencyAmountValue
  onValueChange: (value: CurrencyAmountValue) => void
  currencies: readonly { value: string; label: string }[]
  min?: number
  max?: number
  precision?: number
}

export function CurrencyAmount({ value, onValueChange, currencies, min = 0, max, precision = 2 }: CurrencyAmountProps) {
  return <HStack wrap gap="sm" align="start" role="group" aria-label="Currency amount">
    <NumberInput label="Amount" value={value.amount} onValueChange={amount => onValueChange({ ...value, amount })}
      allowEmpty showButtons={false} min={min} max={max} precision={precision} />
    <Field label="Currency">
      <Select options={[...currencies]} value={value.currency} onValueChange={currency => onValueChange({ ...value, currency })} />
    </Field>
  </HStack>
}
