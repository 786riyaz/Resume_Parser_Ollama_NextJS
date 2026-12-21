<div align="center">

# AI Resume Parser

**Turn a batch of PDF resumes into a reviewed, searchable candidate list and an Excel workbook, using a language model you run yourself**

![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-local_LLM-000000?logo=ollama&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)

[Live Application](https://riyaz-ai-resume-parser.vercel.app) · [Screenshots](#screenshots) · [Features](#key-features) · [Architecture](#system-architecture) · [API](#api-documentation) · [Setup](#installation--setup)

</div>

---

<p align="center">
  <img src="00_UT/04_Extracted_Details.png" width="90%" alt="Candidate details extracted from uploaded resumes" />
</p>

## Table of Contents

- [Introduction](#introduction)
- [Project Overview](#project-overview)
- [Screenshots](#screenshots)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Architectural Decisions](#architectural-decisions)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [Extraction Pipeline](#extraction-pipeline)
- [Data Model](#data-model)
- [API Documentation](#api-documentation)
- [Security & Privacy](#security--privacy)
- [Progressive Web App](#progressive-web-app)
- [Project Directory Structure](#project-directory-structure)
- [Environment Variables](#environment-variables)
- [Installation & Setup](#installation--setup)
- [Error Handling & Validation](#error-handling--validation)
- [Performance Considerations](#performance-considerations)
- [Deployment](#deployment)
- [Testing & Code Quality](#testing--code-quality)
- [Developer Information](#developer-information)

## Introduction

AI Resume Parser reads PDF resumes and pulls out the details recruiters compare: contact information, academic scores, college, branch, entrance rank and location. A local model served by [Ollama](https://ollama.com) does the extraction, pattern matching fills gaps, and every value can be corrected before export.

## Project Overview

The application is a single Next.js project containing the web interface and three API routes. It needs no database and no cloud AI account.

| Step | What happens |
|---|---|
| **Upload** | Add one or many PDF resumes by drag and drop or file picker |
| **Extract** | Each resume is parsed in turn, with live progress |
| **Review** | Edit any cell, delete rows and search the list |
| **Export** | Download `Candidates.xlsx` |

## Screenshots

<table>
<tr>
<td width="50%" align="center" valign="top"><img src="00_UT/01_Dashboard.png" width="100%" alt="Dashboard" /><br /><sub>Dashboard</sub></td>
<td width="50%" align="center" valign="top"><img src="00_UT/02_Uploaded_PDFs.png" width="100%" alt="Uploaded PDF resumes" /><br /><sub>Resumes queued for parsing</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><img src="00_UT/03_Extracting_Details.png" width="100%" alt="Extraction in progress" /><br /><sub>Extraction in progress</sub></td>
<td width="50%" align="center" valign="top"><img src="00_UT/04_Extracted_Details.png" width="100%" alt="Extracted candidate details" /><br /><sub>Editable results</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><img src="00_UT/06_Searching_data.png" width="100%" alt="Searching candidates" /><br /><sub>Candidate search</sub></td>
<td width="50%" align="center" valign="top"><img src="00_UT/05_Sample_Excel_Data.png" width="100%" alt="Exported Excel workbook" /><br /><sub>Excel export</sub></td>
</tr>
</table>

## Key Features

**Extraction**
- Batch processing of PDF resumes, up to 10 MB each.
- Structured output enforced with a JSON schema.
- A stricter second attempt when the first response is unusable.
- Regular-expression fallback, so a model failure still produces a row for review.
- HR-friendly formatting rules for names, phone numbers, scores and addresses, with a short academic summary.

**Review and export**
- Inline editing of every visible column, and row deletion.
- Search by name, email, mobile, college, branch, location or file name.
- Formatted Excel export with a styled, frozen header row and filters.

**Experience**
- Drag-and-drop upload with file sizes and per-file removal.
- Progress bar naming the file being parsed.
- Per-file error and warning panel.
- Dark and light themes.
- Installable as an app, with an offline page.

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js 15 (App Router) | UI and API routes |
| UI | React 19, Tailwind CSS 3, CSS variables | Interface and theming |
| Language | TypeScript 5 | Static typing |
| PDF | `pdf-parse` | Text extraction |
| AI | Ollama `/api/chat`, default model `qwen3.5:9b` | Field extraction |
| Validation | Zod 3 | Response and export validation |
| Spreadsheet | ExcelJS 4 | `.xlsx` generation |
| Offline | Web App Manifest, Service Worker | Installation and caching |

## System Architecture

```mermaid
flowchart LR
    B["Browser / installed app"]
    subgraph Next["Next.js server"]
        U["/api/upload"]
        X["/api/extract"]
        E["/api/export"]
        P["PDF text extraction"]
        F["Regex fallback"]
        V["Zod validation"]
    end
    O["Ollama model server"]

    B -->|"PDF file"| U
    U --> P
    P --> O
    O --> V
    P --> F
    U -->|"candidate JSON"| B
    B -->|"resume text"| X
    X --> O
    B -->|"reviewed rows"| E
    E -->|"Candidates.xlsx"| B
```

## Architectural Decisions

| Decision | Rationale |
|---|---|
| Self-hosted model | Resume data can stay on your own machine or network, with no per-request AI fee |
| Hybrid extraction | The model handles varied layouts, and patterns cover missed or failed fields |
| One file per request | Results appear as each resume finishes, and one bad file does not stop the batch |
| Stateless server | Candidates live only in the browser, so there is no database to run |
| Null for missing values | The prompt instructs the model not to guess |

## Frontend Architecture

`app/page.tsx` owns the page state: selected files, candidates, errors, progress and search text.

| Component | Responsibility |
|---|---|
| `UploadBox` | Drag and drop, file list, duplicate and size handling |
| `CandidateTable` | Editable results grid with sticky header |
| `ProgressBar`, `Loader` | Processing feedback |
| `ThemeToggle` with `lib/theme` | Theme, saved in `localStorage` |
| `InstallButton`, `PwaRegister` | App installation and service worker |
| `icons` | Inline SVG icons |

## Backend Architecture

| Module | Responsibility |
|---|---|
| `app/api/upload` | Validate files, extract text, run extraction |
| `app/api/extract` | Extract from plain resume text |
| `app/api/export` | Validate rows and build the workbook |
| `lib/pdf` | PDF to text |
| `lib/prompt` | Resume context selection and instructions |
| `lib/ollama` | Model call, timeout, retry, JSON recovery |
| `lib/validator` | Normalisation and Zod schemas |
| `lib/fallback`, `lib/regex` | Pattern-based extraction and merging |
| `lib/excel` | Workbook layout and styling |

## Extraction Pipeline

```mermaid
flowchart TD
    A["PDF upload"] --> B{"PDF and 10 MB or less?"}
    B -->|No| R["Report file error"]
    B -->|Yes| C["Extract text"]
    C --> D{"At least 40 characters?"}
    D -->|No| R
    D -->|Yes| E["Model attempt"]
    E -->|Invalid| G["Strict retry"]
    E -->|Valid| H["Normalise, validate and fill gaps"]
    G -->|Valid| H
    G -->|Fails| I["Fallback row with warning"]
    H --> J["Candidate"]
    I --> J
```

1. **Context selection.** The prompt takes the first 80 lines, up to 80 lines mentioning education, scores or contact details, and the last 25 lines, capped at 9,000 characters.
2. **Model call.** Temperature 0.1, `top_p` 0.9, streaming and thinking off, a JSON schema as the response format, and a 120-second timeout per attempt.
3. **JSON recovery.** Reasoning tags and code fences are removed, and the first balanced JSON object is parsed.
4. **Normalisation.** Placeholders such as `N/A` become `null`, alternative key names are mapped and invalid emails are discarded.
5. **Merge.** Pattern matches fill fields the model left empty.

## Data Model

Each resume becomes one `Candidate`.

| Field | Excel column | Shown in table |
|---|---|---|
| `name` | Name | Yes |
| `mobile` | Phone | Yes |
| `email` | Email | Yes |
| `tenth`, `twelfth` | 10th, 12th | No |
| `diploma`, `graduation`, `postGraduation` | Diploma, Graduation, Post Graduation | No |
| `btechScore`, `cgpa` | B.Tech, CGPA | Yes |
| `percentage` | Percentage | No |
| `college`, `branch` | College, Branch | Yes |
| `graduationYear` | Graduation Year | No |
| `jeeRank`, `jeePercentile` | JEE Rank, JEE Percentile | Yes (JEE %) |
| `comment`, `location` | Comment, Location | Yes |

`id` and `fileName` identify each row in the application. Fields are strings or `null`, except `comment` and `location`, which are always strings.

## API Documentation

### `POST /api/upload`

`multipart/form-data` with one or more `files` fields.

```bash
curl -X POST http://localhost:3000/api/upload -F "files=@resume.pdf"
```

```json
{
  "candidates": [{ "id": "…", "fileName": "resume.pdf", "name": "Asha Patel", "cgpa": "8.8/10" }],
  "errors": []
}
```

The example shows a subset of the candidate fields. Returns 400 when no file is supplied. Individual file problems are listed in `errors`.

### `POST /api/extract`

| Body | Response |
|---|---|
| `{ "text": "resume text" }` | `{ "candidate": {…} }`, with `warning` when the fallback was used |

Returns 400 for empty text and 500 for unexpected failures.

### `POST /api/export`

| Body | Response |
|---|---|
| `{ "candidates": [ … ] }` with complete candidate objects | `Candidates.xlsx` download, or 400 if validation fails |

## Security & Privacy

- The server keeps candidates neither in a database nor on disk. Results stay in the browser tab, so export before refreshing.
- Resume text is sent only to the server set in `OLLAMA_BASE_URL`. Keep it local, or use a trusted, encrypted connection.
- Model responses, which contain candidate details, are written to the server log. Protect those logs.
- Uploads are restricted by type (MIME type or `.pdf` extension) and size.
- API responses are never cached by the service worker.
- The application has no sign-in or rate limiting. Run it on a trusted network, or place it behind an authenticating proxy.

## Progressive Web App

| Platform | How to install |
|---|---|
| Chrome or Edge (desktop and Android) | **Install App** in the header, or the address bar icon |
| iPhone or iPad | Safari → Share → **Add to Home Screen** |

Installation requires HTTPS or `localhost`. The service worker registers in production builds only. It serves pages network-first with an offline fallback, caches static assets and always sends `/api/*` to the network. Increase `CACHE_VERSION` in `public/sw.js` after changing static assets.

## Project Directory Structure

```text
.
├── 00_UT/                 # Application screenshots
├── app/
│   ├── api/               # upload, extract, export
│   ├── layout.tsx  page.tsx  manifest.ts  globals.css
├── components/            # Upload, table, progress, theme, install
├── lib/                   # pdf, prompt, ollama, validator, fallback, excel
├── public/                # Service worker, offline page, icons
├── next.config.mjs
├── tailwind.config.ts
├── postcss.config.js
└── package.json
```

## Environment Variables

Create a `.env` file in the project root.

```bash
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3.5:9b
```

| Variable | Default | Purpose |
|---|---|---|
| `OLLAMA_BASE_URL` | `http://127.0.0.1:11434` | Ollama server address |
| `OLLAMA_MODEL` | `qwen3.5:9b` | Model used for extraction |

## Installation & Setup

**Prerequisites:** a Node.js version supported by Next.js 15, npm, and Ollama with enough memory for the chosen model.

1. Download the model and start Ollama. Run `ollama serve` in its own terminal, or skip it if Ollama is already running.

   ```bash
   ollama pull qwen3.5:9b
   ollama serve
   ```

2. Install dependencies and start the application.

   ```bash
   npm install
   npm run dev
   ```

3. Open `http://localhost:3000`.

| Command | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |

## Error Handling & Validation

| Situation | Behaviour |
|---|---|
| Not a PDF, or over 10 MB | Rejected with a message |
| Scanned or empty PDF | Reported as unable to parse. OCR is not included |
| Ollama unreachable, slow or returning invalid data | Fallback row plus a warning |
| Export validation failure | Error shown in the interface |

## Performance Considerations

- Resumes are processed one at a time, which suits a single local model.
- Speed depends mainly on the model and hardware. A failing resume can use two 120-second attempts.
- Limiting the prompt context keeps requests small.
- Rows appear as soon as each resume completes.

## Deployment

**Live application:** [riyaz-ai-resume-parser.vercel.app](https://riyaz-ai-resume-parser.vercel.app), hosted on Vercel.

AI extraction on the hosted site depends on an Ollama server that Vercel can reach, set through `OLLAMA_BASE_URL`. A `127.0.0.1` address refers to the Vercel function itself, not your computer. Vercel also limits a function request body to 4.5 MB, so hosted uploads must be smaller than that, below the application's own 10 MB limit.

To run it yourself:

```bash
npm run build
npm start
```

Run the application where it can reach Ollama. The simplest arrangement is both on one machine. If Ollama runs elsewhere, set `OLLAMA_BASE_URL` to that server. Use HTTPS to install the app from other devices.

## Testing & Code Quality

The project is written in TypeScript, validates model and export data with Zod, and provides `lint` and `typecheck` scripts. The main workflow (upload, extraction, review, search and export) is illustrated in [Screenshots](#screenshots).

## Developer Information

Designed and developed by **Riyaz Pathan**.

For setup assistance: [moh.riyazpathan@gmail.com](mailto:moh.riyazpathan@gmail.com)
