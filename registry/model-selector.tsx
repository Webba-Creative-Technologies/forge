'use client'

import { useId } from 'react'
import { Field, FieldDescription, FieldLabel, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'wss3-forge'

export interface ModelOption {
  id: string
  label: string
  description?: string
  disabled?: boolean
}

export interface ModelSelectorProps {
  models: readonly ModelOption[]
  value: string
  onValueChange: (id: string) => void
  label?: string
  disabled?: boolean
}

export function ModelSelector({ models, value, onValueChange, label = 'Model', disabled }: ModelSelectorProps) {
  const active = models.find(model => model.id === value)
  const id = useId()
  const description = active?.description ?? (models.length === 0 ? 'No models are available.' : undefined)
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={active ? value : ''} onValueChange={onValueChange} disabled={disabled || models.length === 0}>
        <SelectTrigger id={id} aria-describedby={description ? id + '-description' : undefined}>
          <SelectValue placeholder="Choose a model" />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          {models.map(model => <SelectItem key={model.id} value={model.id} disabled={model.disabled}>{model.label}</SelectItem>)}
        </SelectContent>
      </Select>
      {description && <FieldDescription id={id + '-description'}>{description}</FieldDescription>}
    </Field>
  )
}
