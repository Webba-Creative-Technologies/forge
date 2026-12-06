'use client'

import { Card, CardContent, CardHeader, CardTitle, FileUpload } from 'wss3-forge'
import type { FileUploadContext, FileUploadProps } from 'wss3-forge'

export interface UploadQueueProps extends Pick<FileUploadProps, 'accept' | 'maxFiles' | 'maxSize' | 'disabled'> {
  upload: (file: File, context: FileUploadContext) => Promise<void>
  label?: string
  description?: string
}

export function UploadQueue({ label = 'Upload files', description = 'Failed and canceled uploads can be retried.', ...props }: UploadQueueProps) {
  return (
    <Card variant="outlined" padding="md">
      <CardHeader><CardTitle>Upload queue</CardTitle></CardHeader>
      <CardContent>
        <FileUpload {...props} label={label} description={description} multiple variant="compact" showPreview />
      </CardContent>
    </Card>
  )
}
