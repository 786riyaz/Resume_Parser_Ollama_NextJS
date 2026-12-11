"use client";
import { TrashIcon } from "@/components/icons";
import type { Candidate } from "@/lib/types";

type CandidateTableProps = {
  candidates: Candidate[];
  onChange: (id: string, field: keyof Candidate, value: string) => void;
  onDelete: (id: string) => void;
};

const visibleColumns: Array<{ label: string; key: keyof Candidate; width: string }> = [
  { label: "Name", key: "name", width: "min-w-[12rem]" },
  { label: "Mobile", key: "mobile", width: "min-w-[10rem]" },
  { label: "Email", key: "email", width: "min-w-[14rem]" },
  { label: "College", key: "college", width: "min-w-[14rem]" },
  { label: "Branch", key: "branch", width: "min-w-[11rem]" },
  { label: "B.Tech", key: "btechScore", width: "min-w-[6.5rem]" },
  { label: "CGPA", key: "cgpa", width: "min-w-[6.5rem]" },
  { label: "JEE Rank", key: "jeeRank", width: "min-w-[7rem]" },
  { label: "JEE %", key: "jeePercentile", width: "min-w-[7rem]" },
  { label: "Comment", key: "comment", width: "min-w-[18rem]" },
  { label: "Location", key: "location", width: "min-w-[14rem]" }
];

export function CandidateTable({ candidates, onChange, onDelete }: CandidateTableProps) {
  if (!candidates.length) return null;

  return (
    <div className="max-h-[70vh] overflow-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr>
            <th className="sticky top-0 z-10 w-12 bg-[var(--header-bg)] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-white">#</th>
            {visibleColumns.map((column) => (
              <th
                key={column.key}
                className={`sticky top-0 z-10 bg-[var(--header-bg)] px-2 py-3 text-xs font-semibold uppercase tracking-wide text-white ${column.width}`}
              >
                {column.label}
              </th>
            ))}
            <th className="sticky top-0 z-10 w-24 bg-[var(--header-bg)] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-white">Action</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((candidate, index) => (
            <tr key={candidate.id} className="border-t border-[var(--border)] odd:bg-[var(--surface)] even:bg-[var(--surface-alt)] hover:bg-[var(--accent-soft)]">
              <td className="px-3 py-2 align-top text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                <span className="mt-2 block">{index + 1}</span>
              </td>
              {visibleColumns.map((column) => (
                <td key={column.key} className="px-1 py-2 align-top">
                  <input
                    className="cell-input"
                    value={String(candidate[column.key] ?? "")}
                    onChange={(event) => onChange(candidate.id, column.key, event.target.value)}
                    aria-label={`${column.label} for ${candidate.fileName}`}
                  />
                  {column.key === "name" ? (
                    <span className="block truncate px-2 text-xs text-[var(--text-secondary)]" title={candidate.fileName}>
                      {candidate.fileName}
                    </span>
                  ) : null}
                </td>
              ))}
              <td className="px-3 py-2 align-top">
                <button type="button" onClick={() => onDelete(candidate.id)} className="btn btn-danger mt-1" aria-label={`Delete ${candidate.fileName}`}>
                  <TrashIcon width={15} height={15} />
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
