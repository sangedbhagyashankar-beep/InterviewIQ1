// Installs both apps and creates server/.env with a random secret. Safe to run again.
import { execSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"

const root = new URL("../", import.meta.url)

for (const app of ["server", "client"]) {
    console.log(`Installing ${app}...`)
    execSync("npm ci --include=dev", { cwd: new URL(app, root), stdio: "inherit" })
}

const envFile = new URL("server/.env", root)
if (existsSync(envFile)) {
    console.log("Kept your existing server/.env")
} else {
    const example = readFileSync(new URL("server/.env.example", root), "utf8")
    writeFileSync(envFile, example.replace("replace_with_a_long_random_string", randomBytes(32).toString("hex")))
    console.log("Created server/.env")
}
console.log("Done. Start MongoDB, then run: npm run dev\nFor AI mode add your free Groq key as GROQ_API_KEY in server/.env (https://console.groq.com/keys)")
