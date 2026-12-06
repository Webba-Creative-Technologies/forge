import { useEffect, useRef, useState, type AriaAttributes, type ChangeEvent, type CSSProperties, type DragEvent, type ReactNode } from 'react'
import {
  Add16Regular,
  ArrowClockwise16Regular,
  ArrowUpload20Regular,
  Checkmark16Regular,
  CloudArrowUp32Regular,
  Dismiss16Regular,
  Document20Regular,
  FolderOpen24Regular,
  Image20Regular,
  MusicNote220Regular,
  Video20Regular
} from '@fluentui/react-icons'
import { Button } from './Button'
import { Attachment, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from './Attachment'
import { mergeDescriptions, useFieldIds, useNativeReset } from '../hooks/useFieldControl'
import { useInteractionState } from '../hooks/useInteractionState'
import { useReducedMotion } from '../hooks/useReducedMotion'

export interface UploadedFile {
  id: string
  file: File
  preview?: string
  progress: number
  status: 'pending' | 'uploading' | 'success' | 'error'
  error?: string
}

export interface FileRejection {
  file: File
  reason: 'type' | 'size' | 'limit'
  message: string
}

export interface FileUploadContext {
  signal: AbortSignal
  onProgress: (percent: number) => void
}

export interface FileUploadProps extends Pick<AriaAttributes, 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'> {
  /** Called with the accepted files from each picker or drop action. */
  onFilesSelected?: (files: File[]) => void
  /** Called with the complete selection after additions, removals or form reset. */
  onFilesChange?: (files: File[]) => void
  onFilesRejected?: (rejections: FileRejection[]) => void
  /** Optional transport. Files start automatically and failed or cancelled files can be retried. */
  upload?: (file: File, context: FileUploadContext) => Promise<void>
  accept?: string
  multiple?: boolean
  maxFiles?: number
  maxSize?: number
  disabled?: boolean
  label?: string
  description?: string
  showPreview?: boolean
  variant?: 'dropzone' | 'button' | 'compact'
  /** Show the full dropzone's dashed border on hover or file drag, always, or never. */
  dotPattern?: 'hover' | 'always' | 'none'
  /** Briefly show a checkmark when a picker or drop action adds an accepted file. */
  motion?: 'none' | 'expressive'
  children?: ReactNode
  id?: string
  name?: string
  form?: string
  required?: boolean
}

type QueueItem = UploadedFile & { cancelled?: boolean }

const hiddenFieldStyle: CSSProperties = { position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }
const feedbackStyle: CSSProperties = { margin: 0, padding: 0, color: 'var(--error-text)', fontSize: '0.8125rem' }

function formatFileSize(bytes: number) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1048576).toFixed(1) + ' MB'
}

function matchesAccept(file: File, accept: string) {
  const types = accept.split(',').map(type => type.trim().toLowerCase()).filter(Boolean)
  const name = file.name.toLowerCase()
  const mime = file.type.toLowerCase()
  return !types.length || types.some(type =>
    type.startsWith('.') ? name.endsWith(type) : type.endsWith('/*') ? mime.startsWith(type.slice(0, -1)) : mime === type
  )
}

function rejectFile(file: File, accept: string, maxSize?: number): FileRejection | undefined {
  if (!matchesAccept(file, accept)) return { file, reason: 'type', message: 'File type is not accepted.' }
  if (maxSize !== undefined && file.size > maxSize) {
    return { file, reason: 'size', message: 'Exceeds the ' + formatFileSize(maxSize) + ' size limit.' }
  }
}

function useObjectPreview(file?: File) {
  const [preview, setPreview] = useState<string>()
  useEffect(() => {
    if (!file) {
      setPreview(undefined)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  return preview
}

export function FileUpload({
  onFilesSelected,
  onFilesChange,
  onFilesRejected,
  upload,
  accept = '',
  multiple = false,
  maxFiles = 10,
  maxSize,
  disabled = false,
  label,
  description,
  showPreview = true,
  variant = 'dropzone',
  dotPattern = 'hover',
  motion = 'none',
  children,
  id,
  name,
  form,
  required = false,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  'aria-describedby': externalDescription,
  'aria-invalid': externalInvalid,
}: FileUploadProps) {
  const ids = useFieldIds(id)
  const picker = useRef<HTMLInputElement>(null)
  const formInput = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const idleIcon = useRef<HTMLSpanElement>(null)
  const acceptedIcon = useRef<HTMLSpanElement>(null)
  const feedbackAnimations = useRef<Animation[]>([])
  const reducedMotion = useReducedMotion()
  const [items, setItems] = useState<QueueItem[]>([])
  const [rejections, setRejections] = useState<FileRejection[]>([])
  const [missing, setMissing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const queue = useRef<QueueItem[]>([])
  const sequence = useRef(0)
  const tasks = useRef(new Map<string, AbortController>())
  const { bind, hovered, focused } = useInteractionState({ enabled: !disabled })
  const managedSelection = showPreview || Boolean(upload || name || required || onFilesChange)
  const compact = variant === 'compact'
  const dragActive = dragging && !disabled
  const hoverActive = hovered && !disabled
  const showDashedBorder = variant === 'dropzone' && (dotPattern === 'always' || (dotPattern === 'hover' && (hoverActive || dragActive)))
  const triggerLabel = label ?? (multiple ? 'Choose files' : 'Choose a file')
  const hint = [description ?? (variant === 'button' ? undefined : 'Or drag and drop here.'), required ? 'Required.' : undefined]
    .filter(Boolean).join(' ')
  const limit = multiple ? Math.max(0, Math.floor(maxFiles)) : 1
  const limits = [
    accept.split(',').map(type => type.trim()).filter(Boolean).join(', '),
    maxSize !== undefined && 'Up to ' + formatFileSize(maxSize) + ' per file',
    multiple && Number.isFinite(limit) && ('Up to ' + limit + (limit === 1 ? ' file' : ' files')),
  ].filter(Boolean).join(' · ')
  const limitsId = ids.hintId + '-limits'
  const triggerA11y = {
    'aria-label': ariaLabel ?? (variant === 'button' && children != null ? label : undefined),
    'aria-labelledby': labelledBy,
    'aria-invalid': missing || (managedSelection && rejections.length > 0 && items.length === 0) || externalInvalid,
    'aria-describedby': mergeDescriptions(externalDescription,
      hint ? ids.hintId : undefined,
      limits ? limitsId : undefined,
      missing || rejections.length ? ids.errorId : undefined),
  }

  useEffect(() => {
    const activeTasks = tasks.current
    return () => {
      const controllers = [...activeTasks.values()]
      activeTasks.clear()
      controllers.forEach(controller => controller.abort())
    }
  }, [])

  function clearFeedback() {
    feedbackAnimations.current.forEach(animation => animation.cancel())
    feedbackAnimations.current = []
  }

  useEffect(() => clearFeedback, [motion, reducedMotion, variant, disabled])

  function confirmSelection() {
    const idle = idleIcon.current
    const accepted = acceptedIcon.current
    if (motion !== 'expressive' || reducedMotion || !idle?.animate || !accepted?.animate) return
    const duration = 700
    feedbackAnimations.current = [
      idle.animate([{ opacity: 1 }, { opacity: 0, offset: 0.14 }, { opacity: 0, offset: 0.78 }, { opacity: 1 }], duration),
      accepted.animate([
        { opacity: 0, transform: 'translateY(-3px) scale(.8)', easing: 'ease-out' },
        { opacity: 1, transform: 'none', offset: 0.22 },
        { opacity: 1, transform: 'none', offset: 0.78, easing: 'ease-in' },
        { opacity: 0, transform: 'translateY(2px)' },
      ], duration),
    ]
  }

  function writeQueue(next: QueueItem[], selectionChanged: boolean) {
    queue.current = next
    setItems(next)
    if (selectionChanged) {
      const files = next.map(item => item.file)
      const control = formInput.current
      if (control) {
        const data = new DataTransfer()
        files.forEach(file => data.items.add(file))
        control.files = data.files
      }
      onFilesChange?.(files)
    }
  }

  function update(id: string, patch: Partial<QueueItem>) {
    writeQueue(queue.current.map(item => item.id === id ? { ...item, ...patch } : item), false)
  }

  function abort(id: string) {
    const controller = tasks.current.get(id)
    tasks.current.delete(id)
    controller?.abort()
  }

  async function start(item: QueueItem) {
    if (!upload || disabled || tasks.current.has(item.id)) return
    const controller = new AbortController()
    tasks.current.set(item.id, controller)
    update(item.id, { status: 'uploading', progress: 0, error: undefined, cancelled: false })
    const isCurrent = () => tasks.current.get(item.id) === controller
    try {
      await upload(item.file, {
        signal: controller.signal,
        onProgress: percent => {
          if (isCurrent() && Number.isFinite(percent)) {
            update(item.id, { progress: Math.max(0, Math.min(100, percent)) })
          }
        }
      })
      if (isCurrent()) update(item.id, { status: 'success', progress: 100 })
    } catch (error) {
      if (isCurrent()) {
        update(item.id, { status: 'error', error: error instanceof Error && error.message ? error.message : 'Upload failed.' })
      }
    } finally {
      if (isCurrent()) tasks.current.delete(item.id)
    }
  }

  function processFiles(selected: FileList | File[]) {
    if (disabled) return
    clearFeedback()
    const existing = multiple ? queue.current : []
    const accepted: QueueItem[] = []
    const rejected: FileRejection[] = []
    for (const file of Array.from(selected)) {
      const issue = rejectFile(file, accept, maxSize)
      if (issue) rejected.push(issue)
      else if (existing.length + accepted.length >= limit) {
        rejected.push({ file, reason: 'limit', message: multiple ? 'The ' + limit + ' file limit has been reached.' : 'Choose one file at a time.' })
      } else {
        accepted.push({ id: ids.id + '-' + ++sequence.current, file, progress: 0, status: 'pending' })
      }
    }
    setRejections(rejected)
    if (rejected.length) onFilesRejected?.(rejected)
    if (!accepted.length) return
    confirmSelection()
    setMissing(false)
    if (managedSelection) {
      if (!multiple) queue.current.forEach(item => abort(item.id))
      writeQueue([...existing, ...accepted], true)
    }
    onFilesSelected?.(accepted.map(item => item.file))
    if (upload) accepted.forEach(item => { void start(item) })
  }

  function remove(id: string) {
    abort(id)
    setRejections([])
    writeQueue(queue.current.filter(item => item.id !== id), true)
    trigger.current?.focus()
  }

  useNativeReset(formInput, () => {
    clearFeedback()
    const hadFiles = queue.current.length > 0
    queue.current.forEach(item => abort(item.id))
    writeQueue([], hadFiles)
    setMissing(false)
    setRejections([])
  })

  function handlePicker(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ''
    if (selected.length) processFiles(selected)
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    if (!event.dataTransfer.files.length && !event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    setDragging(false)
    processFiles(event.dataTransfer.files)
  }

  const openPicker = () => picker.current?.click()
  const icon = variant === 'button' ? <Add16Regular aria-hidden="true" />
    : compact ? <FolderOpen24Regular aria-hidden="true" /> : <CloudArrowUp32Regular aria-hidden="true" />
  const pickerIcon = motion === 'expressive' ? (
    <span aria-hidden="true" style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
      <span ref={idleIcon} style={{ display: 'inline-flex' }}>{icon}</span>
      <span ref={acceptedIcon} data-forge-part="file-upload-accepted" style={{
        position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: 0, color: 'var(--success-text)',
      }}><Checkmark16Regular style={{ width: '100%', height: '100%' }} /></span>
    </span>
  ) : icon

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'start', gap: 'var(--spacing-sm)', width: '100%', minWidth: 0, overflowWrap: 'anywhere' }}>
      <input ref={picker} type="file" accept={accept} multiple={multiple} disabled={disabled}
        aria-hidden="true" tabIndex={-1} style={{ display: 'none' }} onChange={handlePicker} />
      <input ref={formInput} type="file" name={name} form={form} multiple={multiple} required={required} disabled={disabled}
        tabIndex={-1} aria-hidden="true" style={hiddenFieldStyle}
        onInvalid={event => {
          event.preventDefault()
          setMissing(true)
          trigger.current?.focus()
        }} />

      {variant === 'button' ? (
        <Button ref={trigger} id={ids.id} type="button" variant="secondary" onClick={openPicker} disabled={disabled}
          icon={children && motion === 'none' ? undefined : pickerIcon} {...triggerA11y}>
          {children ?? triggerLabel}
        </Button>
      ) : (
        <button ref={trigger} id={ids.id} type="button" disabled={disabled} onClick={openPicker}
          {...triggerA11y} {...bind}
          onDragOver={event => {
            if (!event.dataTransfer.types.includes('Files')) return
            event.preventDefault()
            if (!disabled) setDragging(true)
          }}
          onDragLeave={event => {
            if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false)
          }}
          onDrop={handleDrop}
          style={{
            alignItems: 'center',
            backgroundColor: dragActive ? 'var(--bg-active)' : hoverActive ? 'var(--bg-tertiary)' : 'var(--field-surface, var(--bg-secondary))',
            borderWidth: variant === 'dropzone' && dotPattern === 'always' ? 2 : 1,
            borderStyle: compact || showDashedBorder ? 'dashed' : 'solid',
            borderColor: dragActive ? 'var(--focus-ring)'
              : variant === 'dropzone' && dotPattern === 'always' ? (hoverActive ? 'color-mix(in srgb, var(--text-primary), var(--text-muted))' : 'var(--text-muted)')
              : hoverActive ? 'var(--text-muted)' : 'var(--border-color)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-primary)',
            cursor: disabled ? 'not-allowed' : 'pointer',
            display: 'flex',
            flexDirection: compact ? 'row' : 'column',
            font: 'inherit',
            gap: compact ? 'max(12px, var(--spacing-sm))' : 'var(--spacing-md)',
            justifyContent: 'center',
            minHeight: compact ? 44 : 160,
            opacity: disabled ? 0.5 : 1,
            outline: focused ? 'var(--forge-focus-outline, 2px solid var(--focus-ring))' : undefined,
            outlineOffset: 2,
            padding: compact ? 'max(16px, var(--spacing-md))' : 'var(--spacing-lg)',
            textAlign: compact ? 'start' : 'center',
            width: '100%'
          }}>
          <span aria-hidden="true" style={{
            display: 'inline-flex', flexShrink: 0, justifyContent: 'center',
            width: compact ? 40 : undefined, color: 'var(--text-secondary)',
          }}>{pickerIcon}</span>
          <span style={{ display: 'grid', gap: 'var(--spacing-xs)', minWidth: 0, flex: compact ? 1 : undefined }}>
            <strong style={compact ? { fontSize: '.8125rem', lineHeight: 1.4, fontWeight: 600 } : undefined}>
              {dragActive ? 'Release to add ' + (multiple ? 'files' : 'a file') : triggerLabel}
            </strong>
            {hint && <span aria-hidden="true" id={ids.hintId} style={{ color: 'var(--text-muted)', fontSize: compact ? '.75rem' : '.8125rem' }}>{hint}</span>}
            {limits && <span aria-hidden="true" id={limitsId} style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{limits}</span>}
          </span>
        </button>
      )}

      {variant === 'button' && hint && <span id={ids.hintId} style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>{hint}</span>}
      {variant === 'button' && limits && <span id={limitsId} style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{limits}</span>}
      {(rejections.length > 0 || missing) && (
        <div id={ids.errorId} role="alert" style={{ ...feedbackStyle, overflowWrap: 'anywhere' }}>
          {missing && <p style={feedbackStyle}>Choose at least one file.</p>}
          {rejections.length > 0 && (
            <ul style={{ margin: 0, paddingInlineStart: 'var(--spacing-md)' }}>
              {rejections.map(({ file, message }, index) => <li key={index}>{file.name}. {message}</li>)}
            </ul>
          )}
        </div>
      )}
      {items.length > 0 && (
        <ul aria-label="Selected files" style={{ display: 'grid', gap: 'var(--spacing-sm)', listStyle: 'none', margin: 0, padding: 0, width: '100%' }}>
          {items.map(item => (
            <FileItem key={item.id} item={item} disabled={disabled} showPreview={showPreview} managed={Boolean(upload)}
              onCancel={() => {
                abort(item.id)
                update(item.id, { status: 'pending', progress: 0, cancelled: true })
              }}
              onRetry={() => { void start(item) }}
              onRemove={() => remove(item.id)} />
          ))}
        </ul>
      )}
    </div>
  )
}

interface FileItemProps {
  item: QueueItem
  disabled: boolean
  showPreview: boolean
  managed: boolean
  onCancel: () => void
  onRetry: () => void
  onRemove: () => void
}

function FileItem({ item, disabled, showPreview, managed, onCancel, onRetry, onRemove }: FileItemProps) {
  const { file, progress, status, error, cancelled } = item
  const type = file.type.split('/')[0]
  const preview = useObjectPreview(showPreview && type === 'image' ? file : undefined)
  const [broken, setBroken] = useState<string>()
  const icon = type === 'image' ? <Image20Regular /> : type === 'video' ? <Video20Regular />
    : type === 'audio' ? <MusicNote220Regular /> : <Document20Regular />
  const uploading = status === 'uploading'
  const canRetry = managed && (cancelled || status === 'error')
  const actionLabel = uploading ? 'Cancel upload for ' : canRetry ? 'Retry upload for ' : 'Remove '
  const image = preview !== broken ? preview : undefined
  const state = status === 'pending' ? 'idle' : status === 'success' ? 'done' : status
  return (
    <li style={{ minWidth: 0 }}>
      <Attachment state={state} style={{ display: 'flex', width: '100%' }}>
        <AttachmentMedia variant={image && status !== 'error' ? 'image' : 'icon'} aria-hidden="true">
          {image ? <img key={image} src={image} alt="" onError={() => setBroken(image)} /> : icon}
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>{file.name}</AttachmentTitle>
          <AttachmentDescription>{formatFileSize(file.size)}</AttachmentDescription>
          {uploading && <progress aria-label={'Upload progress for ' + file.name} max={100} value={progress}
            style={{ display: 'block', width: '100%', accentColor: 'var(--brand-primary)' }} />}
          {status === 'success' && <AttachmentDescription role="status" style={{ color: 'var(--success-text)' }}><Checkmark16Regular aria-hidden="true" /> Uploaded</AttachmentDescription>}
          {status === 'error' && <AttachmentDescription role="alert">{error}</AttachmentDescription>}
          {cancelled && <AttachmentDescription role="status">Upload cancelled</AttachmentDescription>}
        </AttachmentContent>
        <AttachmentActions>
          <Button variant="ghost" size="icon-sm" type="button" disabled={disabled} aria-label={actionLabel + file.name}
            onClick={uploading ? onCancel : canRetry ? onRetry : onRemove}
            icon={canRetry ? <ArrowClockwise16Regular /> : <Dismiss16Regular />} />
          {canRetry && <Button variant="ghost" size="icon-sm" type="button" aria-label={'Remove ' + file.name}
            icon={<Dismiss16Regular />} onClick={onRemove} disabled={disabled} />}
        </AttachmentActions>
      </Attachment>
    </li>
  )
}

export interface AvatarUploadProps {
  currentImage?: string
  onImageSelected: (file: File) => void
  onFileRejected?: (rejection: FileRejection) => void
  maxSize?: number
  size?: number
  disabled?: boolean
  label?: string
}

export function AvatarUpload({
  currentImage,
  onImageSelected,
  onFileRejected,
  maxSize,
  size = 100,
  disabled = false,
  label = 'Choose a profile picture'
}: AvatarUploadProps) {
  const input = useRef<HTMLInputElement>(null)
  const ids = useFieldIds()
  const [file, setFile] = useState<File>()
  const [error, setError] = useState('')
  const [broken, setBroken] = useState<string>()
  const preview = useObjectPreview(file)
  const { bind, hovered, focused } = useInteractionState({ enabled: !disabled })
  const source = preview ?? currentImage

  useEffect(() => {
    setFile(undefined)
    setError('')
    setBroken(undefined)
  }, [currentImage])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (disabled || !selected) return
    const rejection = rejectFile(selected, 'image/*', maxSize)
    if (rejection) {
      setError(rejection.message)
      onFileRejected?.(rejection)
      return
    }
    setError('')
    setBroken(undefined)
    setFile(selected)
    onImageSelected(selected)
  }

  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--spacing-xs)' }}>
      <input ref={input} type="file" accept="image/*" disabled={disabled} onChange={handleChange}
        tabIndex={-1} aria-hidden="true" style={{ display: 'none' }} />
      <button type="button" aria-label={label} aria-describedby={error ? ids.errorId : undefined} disabled={disabled}
        onClick={() => input.current?.click()} {...bind}
        style={{
          position: 'relative', display: 'grid', placeItems: 'center', width: size, height: size, padding: 0, overflow: 'hidden',
          backgroundColor: 'var(--bg-tertiary)', color: 'var(--brand-text)', border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-full)', outline: focused ? 'var(--forge-focus-outline, 2px solid var(--focus-ring))' : undefined, outlineOffset: 2,
          cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1
        }}>
        {source && source !== broken ? <img key={source} src={source} alt="" onError={() => setBroken(source)}
          style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} /> : <Image20Regular aria-hidden="true" />}
        {(hovered || focused) && !disabled && (
          <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', backgroundColor: 'rgba(0,0,0,0.58)', color: '#fff' }}>
            <ArrowUpload20Regular />
          </span>
        )}
      </button>
      {error && <p id={ids.errorId} role="alert" style={feedbackStyle}>{error}</p>}
    </div>
  )
}
