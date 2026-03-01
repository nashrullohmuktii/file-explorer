import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { folderRoutes } from "./presentation/routes/v1/folders";

const app = new Elysia()
    .use(cors())
    .use(swagger())
    .use(new Elysia({ prefix: "/api/v1" }).use(folderRoutes))
    .listen(process.env.PORT || 3000);

console.log(
    `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
