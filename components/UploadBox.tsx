"use client";
import { useRef, useState, type ReactNode } from "react";
import { FileIcon, UploadIcon, XIcon } from "@/components/icons";

type UploadBoxProps = {
  files: File[];
  disabled: boolean;
  onFilesChange: (files: File[]) => void;
  footer?: ReactNode;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadBox({ files, disabled, onFilesChange, footer }: UploadBoxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function addFiles(fileList: FileList | null) {
    if (!fileList || disabled) return;
    const pdfs = Array.from(fileList).filter(
      (file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
    );
    const merged = [...files];
    for (const pdf of pdfs) {
      if (!merged.some((f) => f.name === pdf.name && f.size === pdf.size)) merged.push(pdf);
    }
    onFilesChange(merged);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <section className="card overflow-hidden">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        className={`m-4 flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-4 py-10 text-center transition ${
          isDragging
            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
            : "border-[var(--border-idle)] bg-[var(--surface-alt)]"
        }`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
          <UploadIcon width={26} height={26} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Drop PDF resumes here</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            or browse your computer &middot; PDF only &middot; up to 10 MB each
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          hidden
          onChange={(event) => addFiles(event.target.files)}
        />
        <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()} className="btn btn-secondary">
          Choose Files
        </button>
      </div>

      {files.length ? (
        <div className="px-4 pb-2">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-semibold text-[var(--text-primary)]">
              {files.length} file{files.length === 1 ? "" : "s"} selected
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onFilesChange([])}
              className="text-[var(--text-secondary)] underline-offset-2 hover:text-[var(--text-primary)] hover:underline disabled:opacity-50"
            >
              Clear all
            </button>
          </div>
          <ul className="grid max-h-48 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {files.map((file) => {
              const tooBig = file.size > MAX_FILE_SIZE;
              return (
                <li
                  key={`${file.name}-${file.size}`}
                  className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${
                    tooBig
                      ? "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
                      : "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--text-primary)]"
                  }`}
                >
                  <FileIcon className="shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium" title={file.name}>{file.name}</span>
                    <span className="block text-xs opacity-70">{formatSize(file.size)}{tooBig ? " · too large" : ""}</span>
                  </span>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`Remove ${file.name}`}
                    onClick={() => onFilesChange(files.filter((f) => f !== file))}
                    className="btn btn-icon border-transparent bg-transparent hover:bg-[var(--pill-bg)]"
                  >
                    <XIcon width={16} height={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {footer ? <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] px-4 py-3">{footer}</div> : null}
    </section>
  );
}
