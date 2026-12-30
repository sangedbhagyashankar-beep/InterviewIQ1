// Runs the API and the React app together. Ctrl+C stops both.
import { spawn } from "node:child_process"

for (const app of ["server", "client"]) {
    spawn("npm run dev", { cwd: new URL(`../${app}`, import.meta.url), shell: true, stdio: "inherit" })
        .on("exit", (code) => { if (code) process.exit(code) })
}
