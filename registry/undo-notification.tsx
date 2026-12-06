'use client'

import { toast } from 'wss3-forge/sonner'

export interface UndoNotificationOptions {
  title: string
  message?: string
  undoLabel?: string
  duration?: number
  onUndo: () => void | Promise<void>
}

export function useUndoNotification() {
  return function notifyWithUndo({ title, message, onUndo, undoLabel = 'Undo', duration = 0 }: UndoNotificationOptions) {
    let undoStarted = false
    const id = toast.info(title, {
      description: message,
      duration: duration || Infinity,
      action: { label: undoLabel, onClick: async () => {
        if (undoStarted) return
        undoStarted = true
        try {
          await onUndo()
          toast.dismiss(id)
        } catch {
          undoStarted = false
          toast.error('Could not undo the change.')
        }
      } },
    })
    return id
  }
}
