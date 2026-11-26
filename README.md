# Browser Tools Hub

Representative showcase and downloader portal for **82 standalone browser utility repositories** extracted from [IJM](https://github.com/mdismail-nub/IJM).

## Features

- Displays all **82 tools** across File, Data, Business, Developer, and Student categories
- Search by tool name, slug, or keyword and filter by category
- **Select All / Multi-Select** any tools and download them packaged by name (`<slug>.zip`)
- Direct **GitHub Repo** and **Live Site** links to each of the 82 individual repositories

## Configure Your GitHub Username

Edit `src/config.ts` and set `githubUsername` to your GitHub handle (or run `push-all-to-github.ps1`, which sets it automatically).

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```
