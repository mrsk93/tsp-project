'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFileUpload } from '@/hooks/useFileUpload';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FileDropzone, FilePreview } from '@/components/upload/FileDropzone';
import { UploadProgress } from '@/components/upload/UploadProgress';

export default function UploadPage() {
  const router = useRouter();
  const { file, progress, isUploading, error, sessionId, selectFile, upload, reset } =
    useFileUpload();

  // Redirect to session page after successful upload
  useEffect(() => {
    if (sessionId) {
      router.push(`/sessions/${sessionId}`);
    }
  }, [sessionId, router]);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground">Upload Therapy Session</h1>
        <p className="mt-2 text-muted-foreground">
          Upload an audio recording to transcribe, analyze, and search your sessions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Audio File</CardTitle>
        </CardHeader>
        <CardContent>
          {!file && !isUploading && (
            <FileDropzone onFileSelect={selectFile} disabled={isUploading} />
          )}

          {file && !isUploading && (
            <div className="space-y-4">
              <FilePreview file={file} onRemove={reset} />
              <Button onClick={upload} className="w-full" size="lg">
                Upload and Process Session
              </Button>
            </div>
          )}

          {isUploading && <UploadProgress progress={progress} fileName={file?.name || ''} />}

          {error && (
            <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-destructive mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="text-destructive font-medium">{error}</span>
              </div>
              <Button onClick={reset} variant="outline" className="mt-3" size="sm">
                Try Again
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground">
          After upload, your session will be automatically transcribed, speakers identified,
          summarized, and made searchable.
        </p>
      </div>
    </div>
  );
}
