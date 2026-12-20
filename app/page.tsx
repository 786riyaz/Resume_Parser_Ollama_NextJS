"use client";

import { useMemo, useState } from "react";
import { CandidateTable } from "@/components/CandidateTable";
import { InstallButton } from "@/components/InstallButton";
import { Loader } from "@/components/Loader";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AlertIcon, DownloadIcon, InfoIcon, SearchIcon, SparkIcon, UsersIcon } from "@/components/icons";
import { UploadBox } from "@/components/UploadBox";
import type { Candidate, UploadResult } from "@/lib/types";

type ErrorItem = {
  fileName: string;
  message: string;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [errors, setErrors] = useState<ErrorItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Ready");
  const [query, setQuery] = useState("");

  const invalidFiles = useMemo(() => {
    return files.filter((file) => file.size > MAX_FILE_SIZE || !(file.type === "application/pdf" || file.name.endsWith(".pdf")));
  }, [files]);

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter((c) => [c.name, c.email, c.mobile, c.college, c.branch, c.location, c.fileName].some((v) => v?.toLowerCase().includes(q)));
  }, [candidates, query]);

  function updateCandidate(id: string, field: keyof Candidate, value: string) {
    setCandidates((current) =>
      current.map((candidate) => (candidate.id === id ? { ...candidate, [field]: value || null } : candidate))
    );
  }

  async function extractResumes() {
    if (!files.length || invalidFiles.length) return;
    setIsProcessing(true);
    setProgress(12);
    setStatus(`Uploading ${files.length} resume${files.length === 1 ? "" : "s"}...`);
    setErrors([]);

    try {
      const collectedCandidates: Candidate[] = [];
      const collectedErrors: ErrorItem[] = [];

      for (const [index, file] of files.entries()) {
        const formData = new FormData();
        formData.append("files", file);
        setProgress(Math.max(10, Math.round((index / files.length) * 90)));
        setStatus(`Parsing resume ${index + 1}/${files.length}: ${file.name}`);

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData
        });
        const data = await response.json() as UploadResult | { error: string };

        if (!response.ok || "error" in data) {
          collectedErrors.push({
            fileName: file.name,
            message: "error" in data ? data.error : "Unable to parse resume."
          });
        } else {
          collectedCandidates.push(...data.candidates);
          collectedErrors.push(...data.errors);
          setCandidates((current) => [...current, ...data.candidates]);
          setErrors([...collectedErrors]);
        }
      }

      setProgress(100);
      setStatus(`Parsed ${collectedCandidates.length} resume${collectedCandidates.length === 1 ? "" : "s"}.`);
      setErrors(collectedErrors);
      setFiles([]);
    } catch (error) {
      setProgress(0);
      setStatus(error instanceof Error ? error.message : "Unable to parse resumes.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function downloadExcel() {
    if (!candidates.length) return;
    setIsExporting(true);

    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidates })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({ error: "Unable to export Excel." }));
        throw new Error(data.error ?? "Unable to export Excel.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Candidates.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setErrors([{ fileName: "Excel export", message: error instanceof Error ? error.message : "Unable to export Excel." }]);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[var(--header-bg)] shadow-md">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
              <UsersIcon width={22} height={22} />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold leading-tight text-white">AI Resume Parser</h1>
              <p className="hidden truncate text-xs text-slate-300 sm:block">Local PDF extraction powered by Next.js, Ollama &amp; Excel export</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <InstallButton />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 rounded-lg border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4 text-sm text-[var(--warning-text)]">
          <InfoIcon className="mt-0.5 shrink-0 text-[var(--warning-heading)]" />
          <p>
            <strong className="text-[var(--warning-heading)]">Administrator setup required.</strong>{" "}
            This service needs the Ollama service running locally on the administrator&apos;s machine. Please contact the administrator before using it.{" "}
            <span className="whitespace-nowrap">
              Email:{" "}
              <a href="mailto:moh.riyazpathan@gmail.com" className="font-semibold underline">
                moh.riyazpathan@gmail.com
              </a>
            </span>
            {" | "}
            <span className="whitespace-nowrap">
              Phone:{" "}
              <a href="tel:+919909221451" className="font-semibold underline">
                +91 99092 21451
              </a>
            </span>
          </p>
        </div>

        <UploadBox
          files={files}
          disabled={isProcessing}
          onFilesChange={setFiles}
          footer={
            <>
              <button
                type="button"
                disabled={!files.length || Boolean(invalidFiles.length) || isProcessing}
                onClick={extractResumes}
                className="btn btn-primary"
              >
                {isProcessing ? <Loader /> : <SparkIcon />}
                {isProcessing ? "Extracting..." : "Extract Details"}
              </button>
              <span className="text-sm text-[var(--text-secondary)]">
                {files.length ? `${files.length} resume${files.length === 1 ? "" : "s"} ready to parse` : "Add PDF resumes to get started"}
              </span>
            </>
          }
        />

        {invalidFiles.length ? (
          <div className="flex items-start gap-3 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-sm text-[var(--danger-text)]">
            <AlertIcon className="mt-0.5 shrink-0" />
            <span>{invalidFiles.length} file{invalidFiles.length === 1 ? "" : "s"} rejected. Use PDF files up to 10 MB each.</span>
          </div>
        ) : null}

        {(isProcessing || progress > 0) ? <ProgressBar value={progress} label={status} /> : null}

        {errors.length ? (
          <section className="rounded-lg border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--warning-heading)]">
              <AlertIcon width={16} height={16} /> Files needing attention
            </h2>
            <div className="mt-3 grid gap-2 text-sm text-[var(--warning-text)]">
              {errors.map((error) => (
                <div key={`${error.fileName}-${error.message}`} className="rounded-md bg-[var(--surface)] px-3 py-2">
                  <strong>{error.fileName}</strong>: {error.message}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Candidates</h2>
              <span className="rounded-full bg-[var(--pill-bg)] px-3 py-1 text-xs font-semibold text-[var(--pill-text)]">
                {candidates.length} total
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {candidates.length ? (
                <div className="relative">
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" width={16} height={16} />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search candidates..."
                    aria-label="Search candidates"
                    className="field-input !w-56 !pl-9"
                  />
                </div>
              ) : null}
              <button
                type="button"
                disabled={!candidates.length || isExporting}
                onClick={downloadExcel}
                className="btn btn-secondary"
              >
                {isExporting ? <Loader /> : <DownloadIcon />}
                Download Excel
              </button>
            </div>
          </div>

          {candidates.length ? (
            filteredCandidates.length ? (
              <CandidateTable
                candidates={filteredCandidates}
                onChange={updateCandidate}
                onDelete={(id) => setCandidates((current) => current.filter((candidate) => candidate.id !== id))}
              />
            ) : (
              <div className="p-10 text-center text-sm text-[var(--text-secondary)]">No candidates match &ldquo;{query}&rdquo;.</div>
            )
          ) : (
            <div className="flex flex-col items-center gap-4 px-4 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                <UsersIcon width={26} height={26} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">No candidates yet</h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">Parsed candidate details will appear here.</p>
              </div>
              <ol className="grid gap-2 text-left text-sm text-[var(--text-muted)] sm:grid-cols-3 sm:gap-6">
                <li><strong className="text-[var(--accent)]">1.</strong> Upload PDF resumes</li>
                <li><strong className="text-[var(--accent)]">2.</strong> Click Extract Details</li>
                <li><strong className="text-[var(--accent)]">3.</strong> Review, edit &amp; download Excel</li>
              </ol>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}