'use client';
import { useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { UploadCloud, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface PhotoUploaderProps {
  onUploadComplete: (urls: string[]) => void;
  maxFiles?: number;
  bucketName?: string;
}

type FileState = {
  name: string;
  status: 'compressing' | 'uploading' | 'done' | 'error';
  url?: string;
  preview?: string;
  error?: string;
};

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

export default function PhotoUploader({
  onUploadComplete,
  maxFiles = 5,
  bucketName = 'quote-photos',
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<FileState[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).slice(0, maxFiles - items.length);
    if (list.length === 0) return;

    console.log(`[PhotoUploader] Starting upload of ${list.length} files`);
    const supabase = createClient();

    // Reject HEIC immediately
    for (const f of list) {
      if (!ACCEPTED.includes(f.type)) {
        setItems((prev) => [
          ...prev,
          {
            name: f.name,
            status: 'error',
            error: 'Please convert HEIC photos to JPG before uploading',
          },
        ]);
        return;
      }
    }

    const initialIndex = items.length;
    setItems((prev) => [
      ...prev,
      ...list.map((f) => ({ name: f.name, status: 'compressing' as const })),
    ]);

    const uploadedUrls: string[] = [];

    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      const idx = initialIndex + i;

      try {
        const originalKB = Math.round(file.size / 1024);
        const compressed = await imageCompression(file, {
          maxSizeMB: 0.8,
          maxWidthOrHeight: 1200,
          useWebWorker: true,
        });
        const compressedKB = Math.round(compressed.size / 1024);
        console.log(
          `[PhotoUploader] Compressed ${file.name}: ${originalKB}KB → ${compressedKB}KB`
        );

        setItems((prev) => {
          const next = [...prev];
          next[idx] = { ...next[idx], status: 'uploading' };
          return next;
        });

        const path = `public/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const { error: uploadErr } = await supabase.storage
          .from(bucketName)
          .upload(path, compressed, { contentType: file.type, upsert: false });

        if (uploadErr) throw uploadErr;

        const { data } = supabase.storage.from(bucketName).getPublicUrl(path);
        const publicUrl = data.publicUrl;
        console.log(`[PhotoUploader] Uploaded: ${publicUrl}`);

        uploadedUrls.push(publicUrl);

        setItems((prev) => {
          const next = [...prev];
          next[idx] = { name: file.name, status: 'done', url: publicUrl };
          return next;
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        console.error(`[PhotoUploader] Failed for ${file.name}:`, err);
        setItems((prev) => {
          const next = [...prev];
          next[idx] = { name: file.name, status: 'error', error: msg };
          return next;
        });
      }
    }

    // Aggregate all successful URLs across all current items
    setItems((prev) => {
      const allUrls = prev
        .filter((i) => i.status === 'done' && i.url)
        .map((i) => i.url as string);
      const combined = Array.from(new Set([...allUrls, ...uploadedUrls]));
      onUploadComplete(combined);
      return prev;
    });
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
  };

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        style={{
          border: `2px dashed ${isDragging ? 'var(--color-cedar)' : 'var(--color-border)'}`,
          borderRadius: '10px',
          padding: '2rem 1rem',
          textAlign: 'center',
          cursor: 'pointer',
          background: isDragging ? 'var(--color-sky)' : 'white',
          transition: 'border-color 0.15s ease, background 0.15s ease',
        }}
      >
        <UploadCloud
          size={32}
          style={{ margin: '0 auto', color: 'var(--color-cedar)', display: 'block' }}
        />
        <p style={{ marginTop: '0.5rem', fontSize: '0.95rem', color: 'var(--color-bark)' }}>
          Drag photos here or click to select
        </p>
        <p style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: '0.25rem' }}>
          JPG, PNG, or WEBP · up to {maxFiles} photos
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(',')}
          multiple
          hidden
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
      </div>

      {items.length > 0 && (
        <div
          style={{
            marginTop: '1rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
            gap: '0.5rem',
          }}
        >
          {items.map((item, idx) => (
            <div
              key={idx}
              style={{
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                padding: '0.5rem',
                background: 'white',
                fontSize: '0.78rem',
                color: 'var(--color-muted)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.35rem',
                minHeight: '90px',
                justifyContent: 'center',
                textAlign: 'center',
              }}
            >
              {item.status === 'compressing' && (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Compressing…</span>
                </>
              )}
              {item.status === 'uploading' && (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Uploading…</span>
                </>
              )}
              {item.status === 'done' && item.url && (
                <>
                  {}
                  <img
                    src={item.url}
                    alt={item.name}
                    style={{
                      width: '100%',
                      height: '60px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                    }}
                  />
                  <CheckCircle2 size={16} color="var(--color-success)" />
                </>
              )}
              {item.status === 'error' && (
                <>
                  <AlertCircle size={20} color="var(--color-emergency)" />
                  <span style={{ color: 'var(--color-emergency)' }}>{item.error}</span>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
