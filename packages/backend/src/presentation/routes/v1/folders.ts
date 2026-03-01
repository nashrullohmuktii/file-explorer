import { Elysia, t } from "elysia";
import { FolderService } from "../../../application/services/FolderService";
import { DrizzleFolderRepository } from "../../../infrastructure/repositories/DrizzleFolderRepository";

const folderService = new FolderService(new DrizzleFolderRepository());

export const folderRoutes = new Elysia({ prefix: "/folders" })
    .get("/tree", () => folderService.getFullTree())
    .get("/:id/children", ({ params }) => folderService.getChildren(params.id), {
        params: t.Object({
            id: t.String()
        })
    })
    .get("/root/children", () => folderService.getChildren(null))
    .get("/search", ({ query }) => folderService.search(query.q as string), {
        query: t.Object({
            q: t.String()
        })
    })
    .post("/", async ({ body, set }) => {
        const folder = await folderService.createFolder(body.name, body.parentId);
        set.status = 201;
        return folder;
    }, {
        body: t.Object({
            name: t.String({ minLength: 1 }),
            parentId: t.Union([t.String(), t.Null()]),
        })
    })
    .patch("/:id", async ({ params, body }) => {
        return await folderService.renameFolder(params.id, body.name);
    }, {
        params: t.Object({
            id: t.String()
        }),
        body: t.Object({
            name: t.String({ minLength: 1 })
        })
    })
    .delete("/:id", async ({ params, set }) => {
        await folderService.deleteFolder(params.id);
        set.status = 204;
    }, {
        params: t.Object({
            id: t.String()
        })
    });
