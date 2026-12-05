# Feature Hub — 82 Browser-Based Tools

A searchable directory for **82 standalone browser utilities**, organized into five practical collections. The hub helps people discover the right tool, open its project, or access its live version from one place.

> **Portfolio highlight:** This project brings together a collection of focused web utilities for everyday file, data, business, development, and student tasks.

## Live demo

**[Open Feature Hub](https://feature-hub-theta.vercel.app/)**

## Preview

![Feature Hub preview](https://feature-hub-theta.vercel.app/og-image.png)

> This is the project's existing social-preview graphic, not a captured screenshot of the running interface. A real UI screenshot can be added once one is captured.

## Explore the collections

| Collection | Tools | What you'll find |
|---|---:|---|
| [File Tools](https://github.com/kashif-reza/file-tools) | 20 | PDF and image utilities: merge, split, compress, convert, crop, watermark, and more |
| [Data & Text Tools](https://github.com/kashif-reza/data-tools) | 23 | CSV, Excel, JSON, and text cleaning, conversion, comparison, and formatting |
| [Developer Tools](https://github.com/kashif-reza/developer-tools) | 22 | JSON, Base64, URL, UUID, regex, JWT, SQL, CSS, QR, and other developer utilities |
| [Business Tools](https://github.com/kashif-reza/business-tools) | 7 | Invoice, quotation, tax, discount, profit, EMI, and salary calculators |
| [Student Tools](https://github.com/kashif-reza/student-tools) | 10 | CGPA/GPA, grades, exam planning, Pomodoro, scientific calculator, and study utilities |
| **Total** | **82** | **Five focused tool collections** |

## What the hub does

- Browse all 82 tools in one searchable interface.
- Filter tools by collection and search by name, slug, or keyword.
- Open the corresponding GitHub repository or live site.
- Select multiple tools and download them together as named ZIP packages.
- Keep the individual tool collections separate and independently maintainable.

## Tech stack

- React
- TypeScript
- Vite

## Run locally

```bash
npm install
npm run dev
```

## Build for production

```bash
npm run build
```

## Configure repository links

Edit `src/config.ts` and set `githubUsername` to the GitHub account that owns the tool repositories. The bulk publishing script can also configure this value.

## Project structure

- `feature-hub` — searchable catalogue and collection interface.
- `file-tools` — PDF and image utilities.
- `data-tools` — data and text utilities.
- `developer-tools` — developer-focused utilities.
- `business-tools` — business calculators and document generators.
- `student-tools` — study and academic utilities.

## Project goal

Make useful, focused browser tools easy to find and use, while keeping each collection modular and independently maintainable.

---

Built by [Kashif Reza](https://github.com/kashif-reza).
