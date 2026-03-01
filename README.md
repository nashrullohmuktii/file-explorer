# File Explorer Web App

A Windows Explorer-like web application built with a modern full-stack setup. Features a two-panel layout, expandable folder tree, file display, search, and folder creation.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | [Bun](https://bun.sh/) |
| Backend | [Elysia](https://elysiajs.com/) (TypeScript) |
| ORM | [Drizzle ORM](https://orm.drizzle.team/) |
| Database | PostgreSQL 16 (Docker) |
| Frontend | [Vue 3](https://vuejs.org/) (Composition API) + Pinia |
| Bundler | [Vite](https://vitejs.dev/) |
| Icons | [Lucide Vue Next](https://lucide.dev/) |

## Architecture

Hexagonal (Clean) Architecture in a Bun monorepo:

```
packages/
├── backend/
│   └── src/
│       ├── domain/          # Entities + Repository interfaces
│       ├── application/     # Business logic (FolderService)
│       ├── infrastructure/  # DB, Drizzle, DrizzleFolderRepository
│       └── presentation/    # Elysia routes (/api/v1)
└── frontend/
    └── src/
        ├── api/             # Axios API client
        ├── stores/          # Pinia state (explorerStore)
        ├── components/      # FolderTree, FileGrid, SearchBar, NewFolderButton
        └── views/           # ExplorerView
```

## Features

- **Recursive Folder Tree** — custom-built from scratch, no tree library
- **Two-Panel Layout** — left panel for full tree, right panel for direct children
- **Expand / Collapse** — click the chevron to open/close folders in the tree
- **Files in Right Panel** — shows both folders and files with size/MIME metadata
- **Search** — real-time debounced search across all nodes (case-insensitive)
- **Add Folder** — inline folder creation inside the currently selected folder
- **Rename Item** — inline renaming of folders and files
- **Delete Item** — recursive deletion of folders and all nested contents
- **Scalable Design** — O(n) tree build using a hash map; `ilike` for PG-native case-insensitive search

## API Endpoints

All endpoints are prefixed with `/api/v1`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/folders/tree` | Full nested tree (left panel) |
| `GET` | `/api/v1/folders/root/children` | Root-level nodes |
| `GET` | `/api/v1/folders/:id/children` | Direct children of a folder |
| `GET` | `/api/v1/folders/search?q=` | Case-insensitive name search |
| `POST` | `/api/v1/folders` | Create a new folder |
| `PATCH`| `/api/v1/folders/:id` | Rename an existing folder/file |
| `DELETE`| `/api/v1/folders/:id` | Delete a folder/file and its contents recursively |

Swagger UI available at `http://localhost:3000/swagger`.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) `>= 1.0`
- [Docker](https://www.docker.com/) with Docker Compose v2 plugin

### Setup & Run

```bash
# 1. Start PostgreSQL (Docker Compose v2 — note: no hyphen)
docker compose up -d db

# 2. Install all dependencies (root + workspaces)
bun install

# 3. Run database migrations
cd packages/backend
bun run db:migrate

# 4. Seed the database (116 sample nodes)
bun run db:seed

# 5. Start both backend and frontend
cd ../..
bun dev
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| Swagger | http://localhost:3000/swagger |

> **Note:** Use `docker compose` (space, no hyphen). The legacy `docker-compose` v1 is not compatible with Python 3.12.

## Environment Variables

`packages/backend/.env`:

```env
DATABASE_URL=postgres://explorer:explorer_pass@localhost:5433/file_explorer
PORT=3000
```

## Testing

### Backend

```bash
cd packages/backend

# Unit tests (NodeService)
bun test tests/unit

# Integration tests (requires PostgreSQL running)
DATABASE_URL=postgres://explorer:explorer_pass@localhost:5433/file_explorer bun test tests/integration

# All tests
DATABASE_URL=postgres://explorer:explorer_pass@localhost:5433/file_explorer bun test
```

### Frontend

```bash
cd packages/frontend

# Run once (CI-friendly)
bun run test:unit --run

# Watch mode
bun run test:unit
```

### Test Coverage

| Suite | Tests | Covers |
|-------|-------|--------|
| Backend unit | 7 | `FolderService` — tree build, `createFolder`, `renameFolder` validation |
| Backend integration (repository) | 13 | `DrizzleFolderRepository` — all CRUD ops against real DB |
| Backend integration (HTTP) | 14 | All API endpoints including `PATCH` and `DELETE /folders` |
| Frontend unit (store) | 16 | `explorerStore` — fetch, select, search, create, rename, delete |
| Frontend unit (components) | 29 | `FolderTree`, `FileGrid`, `SearchBar`, `NewFolderButton` |
| **Total** | **79** | |
