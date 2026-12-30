import { fileURLToPath } from "node:url"

// Production mode: one server on one port serves the API and the built React app.
process.env.NODE_ENV = "production"

// "--local" lets you try the production build on your own machine over plain http.
if (process.argv.includes("--local")) {
    process.env.COOKIE_SECURE = "false"
}

process.chdir(fileURLToPath(new URL("../server", import.meta.url)))
await import("../server/index.js")
