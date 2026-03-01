import { db } from "./db";
import { folders } from "./schema";

async function seed() {
    console.log("🌱 Seeding database...");

    // Clear existing data
    await db.delete(folders);

    // ─────────────────────────────────────────
    // Root nodes
    // ─────────────────────────────────────────
    const [documents, pictures, music, videos, downloads, desktop, dev] =
        await db.insert(folders).values([
            { name: "Documents", type: "folder", parentId: null },
            { name: "Pictures", type: "folder", parentId: null },
            { name: "Music", type: "folder", parentId: null },
            { name: "Videos", type: "folder", parentId: null },
            { name: "Downloads", type: "folder", parentId: null },
            { name: "Desktop", type: "folder", parentId: null },
            { name: "Dev", type: "folder", parentId: null },
        ]).returning();

    // ─────────────────────────────────────────
    // Documents
    // ─────────────────────────────────────────
    const [work, personal, school, finance] = await db.insert(folders).values([
        { name: "Work", type: "folder", parentId: documents.id },
        { name: "Personal", type: "folder", parentId: documents.id },
        { name: "School", type: "folder", parentId: documents.id },
        { name: "Finance", type: "folder", parentId: documents.id },
    ]).returning();

    // Documents/Work
    const [projectA, projectB, meetings] = await db.insert(folders).values([
        { name: "Project Alpha", type: "folder", parentId: work.id },
        { name: "Project Beta", type: "folder", parentId: work.id },
        { name: "Meetings", type: "folder", parentId: work.id },
    ]).returning();

    await db.insert(folders).values([
        { name: "requirements.docx", type: "file", parentId: projectA.id, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", sizeBytes: 54000 },
        { name: "architecture.pdf", type: "file", parentId: projectA.id, mimeType: "application/pdf", sizeBytes: 245000 },
        { name: "roadmap.xlsx", type: "file", parentId: projectA.id, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", sizeBytes: 38000 },
        { name: "design-spec.pdf", type: "file", parentId: projectB.id, mimeType: "application/pdf", sizeBytes: 182000 },
        { name: "sprint-plan.docx", type: "file", parentId: projectB.id, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", sizeBytes: 29000 },
        { name: "Q1-review.docx", type: "file", parentId: meetings.id, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", sizeBytes: 21000 },
        { name: "Q2-review.docx", type: "file", parentId: meetings.id, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", sizeBytes: 19500 },
        { name: "standup-notes.txt", type: "file", parentId: meetings.id, mimeType: "text/plain", sizeBytes: 4200 },
    ]);

    // Documents/Work — loose files
    await db.insert(folders).values([
        { name: "resume.pdf", type: "file", parentId: work.id, mimeType: "application/pdf", sizeBytes: 88000 },
        { name: "cover-letter.docx", type: "file", parentId: work.id, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", sizeBytes: 16000 },
    ]);

    // Documents/Personal
    await db.insert(folders).values([
        { name: "diary-2024.txt", type: "file", parentId: personal.id, mimeType: "text/plain", sizeBytes: 12000 },
        { name: "bucket-list.txt", type: "file", parentId: personal.id, mimeType: "text/plain", sizeBytes: 3100 },
        { name: "passport-scan.pdf", type: "file", parentId: personal.id, mimeType: "application/pdf", sizeBytes: 620000 },
    ]);

    // Documents/School
    const [thesis, assignments] = await db.insert(folders).values([
        { name: "Thesis", type: "folder", parentId: school.id },
        { name: "Assignments", type: "folder", parentId: school.id },
    ]).returning();

    await db.insert(folders).values([
        { name: "thesis-draft-v3.docx", type: "file", parentId: thesis.id, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", sizeBytes: 1340000 },
        { name: "references.bib", type: "file", parentId: thesis.id, mimeType: "text/plain", sizeBytes: 28000 },
        { name: "data-analysis.ipynb", type: "file", parentId: thesis.id, mimeType: "application/json", sizeBytes: 512000 },
        { name: "assignment-1.pdf", type: "file", parentId: assignments.id, mimeType: "application/pdf", sizeBytes: 95000 },
        { name: "assignment-2.pdf", type: "file", parentId: assignments.id, mimeType: "application/pdf", sizeBytes: 104000 },
        { name: "lab-report.docx", type: "file", parentId: assignments.id, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", sizeBytes: 67000 },
    ]);

    // Documents/Finance
    await db.insert(folders).values([
        { name: "budget-2024.xlsx", type: "file", parentId: finance.id, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", sizeBytes: 72000 },
        { name: "taxes-2023.pdf", type: "file", parentId: finance.id, mimeType: "application/pdf", sizeBytes: 340000 },
        { name: "taxes-2024.pdf", type: "file", parentId: finance.id, mimeType: "application/pdf", sizeBytes: 298000 },
    ]);

    const [invoices] = await db.insert(folders).values([
        { name: "invoices", type: "folder", parentId: finance.id },
    ]).returning();

    await db.insert(folders).values([
        { name: "invoice-001.pdf", type: "file", parentId: invoices.id, mimeType: "application/pdf", sizeBytes: 45000 },
        { name: "invoice-002.pdf", type: "file", parentId: invoices.id, mimeType: "application/pdf", sizeBytes: 43000 },
        { name: "invoice-003.pdf", type: "file", parentId: invoices.id, mimeType: "application/pdf", sizeBytes: 51000 },
    ]);

    // ─────────────────────────────────────────
    // Pictures
    // ─────────────────────────────────────────
    const [vacation2023, vacation2024, family, wallpapers, screenshots] =
        await db.insert(folders).values([
            { name: "Vacation 2023", type: "folder", parentId: pictures.id },
            { name: "Vacation 2024", type: "folder", parentId: pictures.id },
            { name: "Family", type: "folder", parentId: pictures.id },
            { name: "Wallpapers", type: "folder", parentId: pictures.id },
            { name: "Screenshots", type: "folder", parentId: pictures.id },
        ]).returning();

    await db.insert(folders).values([
        { name: "bali-beach.jpg", type: "file", parentId: vacation2023.id, mimeType: "image/jpeg", sizeBytes: 3_200_000 },
        { name: "ubud-temple.jpg", type: "file", parentId: vacation2023.id, mimeType: "image/jpeg", sizeBytes: 2_800_000 },
        { name: "rice-fields.jpg", type: "file", parentId: vacation2023.id, mimeType: "image/jpeg", sizeBytes: 4_100_000 },
        { name: "tokyo-skyline.jpg", type: "file", parentId: vacation2024.id, mimeType: "image/jpeg", sizeBytes: 5_240_000 },
        { name: "mt-fuji.jpg", type: "file", parentId: vacation2024.id, mimeType: "image/jpeg", sizeBytes: 6_800_000 },
        { name: "shibuya.jpg", type: "file", parentId: vacation2024.id, mimeType: "image/jpeg", sizeBytes: 3_700_000 },
        { name: "christmas-2023.jpg", type: "file", parentId: family.id, mimeType: "image/jpeg", sizeBytes: 4_500_000 },
        { name: "birthday-dad.jpg", type: "file", parentId: family.id, mimeType: "image/jpeg", sizeBytes: 3_900_000 },
        { name: "new-year-2024.jpg", type: "file", parentId: family.id, mimeType: "image/jpeg", sizeBytes: 2_600_000 },
        { name: "dark-forest.jpg", type: "file", parentId: wallpapers.id, mimeType: "image/jpeg", sizeBytes: 8_100_000 },
        { name: "galaxy.png", type: "file", parentId: wallpapers.id, mimeType: "image/png", sizeBytes: 12_400_000 },
        { name: "minimal-white.png", type: "file", parentId: wallpapers.id, mimeType: "image/png", sizeBytes: 2_200_000 },
        { name: "screenshot-01.png", type: "file", parentId: screenshots.id, mimeType: "image/png", sizeBytes: 1_800_000 },
        { name: "screenshot-02.png", type: "file", parentId: screenshots.id, mimeType: "image/png", sizeBytes: 2_100_000 },
    ]);

    // ─────────────────────────────────────────
    // Music
    // ─────────────────────────────────────────
    const [hiphop, classical, lofi, playlists] = await db.insert(folders).values([
        { name: "Hip-Hop", type: "folder", parentId: music.id },
        { name: "Classical", type: "folder", parentId: music.id },
        { name: "Lo-Fi", type: "folder", parentId: music.id },
        { name: "Playlists", type: "folder", parentId: music.id },
    ]).returning();

    await db.insert(folders).values([
        { name: "kendrick-lamar-DAMN.mp3", type: "file", parentId: hiphop.id, mimeType: "audio/mpeg", sizeBytes: 52_000_000 },
        { name: "travis-scott-utopia.mp3", type: "file", parentId: hiphop.id, mimeType: "audio/mpeg", sizeBytes: 48_000_000 },
        { name: "beethoven-symphony-9.flac", type: "file", parentId: classical.id, mimeType: "audio/flac", sizeBytes: 310_000_000 },
        { name: "mozart-piano-sonata.flac", type: "file", parentId: classical.id, mimeType: "audio/flac", sizeBytes: 195_000_000 },
        { name: "lofi-study-beats.mp3", type: "file", parentId: lofi.id, mimeType: "audio/mpeg", sizeBytes: 120_000_000 },
        { name: "rainy-day-chill.mp3", type: "file", parentId: lofi.id, mimeType: "audio/mpeg", sizeBytes: 98_000_000 },
        { name: "workout-mix.m3u", type: "file", parentId: playlists.id, mimeType: "audio/x-mpegurl", sizeBytes: 2400 },
        { name: "study-playlist.m3u", type: "file", parentId: playlists.id, mimeType: "audio/x-mpegurl", sizeBytes: 1800 },
    ]);

    // ─────────────────────────────────────────
    // Videos
    // ─────────────────────────────────────────
    const [movies, tutorials, recordings] = await db.insert(folders).values([
        { name: "Movies", type: "folder", parentId: videos.id },
        { name: "Tutorials", type: "folder", parentId: videos.id },
        { name: "Recordings", type: "folder", parentId: videos.id },
    ]).returning();

    await db.insert(folders).values([
        { name: "interstellar.mp4", type: "file", parentId: movies.id, mimeType: "video/mp4", sizeBytes: 14_200_000_000 },
        { name: "dune-part-2.mkv", type: "file", parentId: movies.id, mimeType: "video/x-matroska", sizeBytes: 18_500_000_000 },
        { name: "oppenheimer.mp4", type: "file", parentId: movies.id, mimeType: "video/mp4", sizeBytes: 16_900_000_000 },
        { name: "docker-tutorial.mp4", type: "file", parentId: tutorials.id, mimeType: "video/mp4", sizeBytes: 890_000_000 },
        { name: "typescript-crash.mp4", type: "file", parentId: tutorials.id, mimeType: "video/mp4", sizeBytes: 1_200_000_000 },
        { name: "vue3-masterclass.mp4", type: "file", parentId: tutorials.id, mimeType: "video/mp4", sizeBytes: 2_400_000_000 },
        { name: "screen-record-2024-01.mp4", type: "file", parentId: recordings.id, mimeType: "video/mp4", sizeBytes: 210_000_000 },
        { name: "screen-record-2024-02.mp4", type: "file", parentId: recordings.id, mimeType: "video/mp4", sizeBytes: 185_000_000 },
    ]);

    // ─────────────────────────────────────────
    // Downloads
    // ─────────────────────────────────────────
    const [installers, archives] = await db.insert(folders).values([
        { name: "Installers", type: "folder", parentId: downloads.id },
        { name: "Archives", type: "folder", parentId: downloads.id },
    ]).returning();

    await db.insert(folders).values([
        { name: "vscode-1.85.dmg", type: "file", parentId: installers.id, mimeType: "application/x-apple-diskimage", sizeBytes: 98_000_000 },
        { name: "docker-desktop.dmg", type: "file", parentId: installers.id, mimeType: "application/x-apple-diskimage", sizeBytes: 750_000_000 },
        { name: "bun-installer.sh", type: "file", parentId: installers.id, mimeType: "text/x-shellscript", sizeBytes: 8200 },
        { name: "node_modules.zip", type: "file", parentId: archives.id, mimeType: "application/zip", sizeBytes: 230_000_000 },
        { name: "backup-2023.tar.gz", type: "file", parentId: archives.id, mimeType: "application/gzip", sizeBytes: 4_800_000_000 },
        { name: "project-export.zip", type: "file", parentId: archives.id, mimeType: "application/zip", sizeBytes: 45_000_000 },
    ]);

    // ─────────────────────────────────────────
    // Desktop
    // ─────────────────────────────────────────
    await db.insert(folders).values([
        { name: "TODO.txt", type: "file", parentId: desktop.id, mimeType: "text/plain", sizeBytes: 1200 },
        { name: "quick-notes.txt", type: "file", parentId: desktop.id, mimeType: "text/plain", sizeBytes: 870 },
        { name: "Shortcuts", type: "folder", parentId: desktop.id },
    ]);

    // ─────────────────────────────────────────
    // Dev
    // ─────────────────────────────────────────
    const [fileExplorer, apiServer, dotfiles] = await db.insert(folders).values([
        { name: "file-explorer", type: "folder", parentId: dev.id },
        { name: "api-server", type: "folder", parentId: dev.id },
        { name: "dotfiles", type: "folder", parentId: dev.id },
    ]).returning();

    // Dev/file-explorer
    const [fePackages] = await db.insert(folders).values([
        { name: "packages", type: "folder", parentId: fileExplorer.id },
    ]).returning();

    const [feBackend, feFrontend] = await db.insert(folders).values([
        { name: "backend", type: "folder", parentId: fePackages.id },
        { name: "frontend", type: "folder", parentId: fePackages.id },
    ]).returning();

    await db.insert(folders).values([
        { name: "src", type: "folder", parentId: feBackend.id },
        { name: "package.json", type: "file", parentId: feBackend.id, mimeType: "application/json", sizeBytes: 900 },
        { name: "README.md", type: "file", parentId: fileExplorer.id, mimeType: "text/markdown", sizeBytes: 2800 },
        { name: "docker-compose.yml", type: "file", parentId: fileExplorer.id, mimeType: "text/yaml", sizeBytes: 1200 },
        { name: "src", type: "folder", parentId: feFrontend.id },
        { name: "package.json", type: "file", parentId: feFrontend.id, mimeType: "application/json", sizeBytes: 695 },
        { name: "vite.config.ts", type: "file", parentId: feFrontend.id, mimeType: "text/typescript", sizeBytes: 480 },
    ]);

    // Dev/api-server
    await db.insert(folders).values([
        { name: "src", type: "folder", parentId: apiServer.id },
        { name: ".env", type: "file", parentId: apiServer.id, mimeType: "text/plain", sizeBytes: 320 },
        { name: "package.json", type: "file", parentId: apiServer.id, mimeType: "application/json", sizeBytes: 1100 },
        { name: "README.md", type: "file", parentId: apiServer.id, mimeType: "text/markdown", sizeBytes: 1800 },
    ]);

    // Dev/dotfiles
    await db.insert(folders).values([
        { name: ".zshrc", type: "file", parentId: dotfiles.id, mimeType: "text/plain", sizeBytes: 3400 },
        { name: ".vimrc", type: "file", parentId: dotfiles.id, mimeType: "text/plain", sizeBytes: 1800 },
        { name: ".gitconfig", type: "file", parentId: dotfiles.id, mimeType: "text/plain", sizeBytes: 640 },
        { name: ".tmux.conf", type: "file", parentId: dotfiles.id, mimeType: "text/plain", sizeBytes: 920 },
    ]);

    console.log("✅ Seeding complete!");
    process.exit(0);
}

seed().catch(err => {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
});
