'use client'

import { useState } from 'react'
import { FieldDescription, FileUpload, VStack } from 'wss3-forge'
import type { FileUploadProps } from 'wss3-forge'

export type FileDropzoneProps = Pick<FileUploadProps, 'accept' | 'maxFiles' | 'maxSize' | 'disabled' | 'name' | 'onFilesChange'>

export function FileDropzone({ onFilesChange, ...props }: FileDropzoneProps) {
  const [count, setCount] = useState(0)
  return (
    <VStack gap="sm" align="stretch">
      <FileUpload {...props} variant="dropzone" dotPattern="always" multiple label="Attachments"
        description="Drop files here or choose them from your device."
        onFilesChange={files => {
          setCount(files.length)
          onFilesChange?.(files)
        }} />
      <FieldDescription role="status">{count === 1 ? '1 attachment selected.' : `${count} attachments selected.`}</FieldDescription>
    </VStack>
  )
}
