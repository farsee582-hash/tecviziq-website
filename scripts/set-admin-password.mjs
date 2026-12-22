// Sets the /admin password. Only a scrambled (hashed) version is ever saved.
//   npm run admin:password        this computer (saved in .env.local, never pushed)
//   npm run admin:password:live   the live site (saved in Vercel, then republished)
import { spawnSync } from "node:child_process";
import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";

const NAME = "ADMIN_PASSWORD_HASH";
const root = path.join(import.meta.dirname, "..");
const live = process.argv.includes("--live");

const rl = createInterface({ input: process.stdin, output: process.stdout });
const password = await rl.question(`Choose a password for the ${live ? "LIVE" : "local"} admin page (12 characters or more): `);
rl.close();
if (password.length < 12) {
  console.log("Too short. Please use at least 12 characters. Nothing was changed.");
  process.exit(1);
}
const salt = randomBytes(16).toString("hex");
const value = `${salt}.${scryptSync(password, salt, 64).toString("hex")}`;

if (live) {
  const vercel = (args, input) =>
    spawnSync(`npx --yes vercel ${args}`, { cwd: root, shell: true, input, stdio: [input ? "pipe" : "inherit", "inherit", "inherit"] }).status === 0;
  if (!vercel(`env add ${NAME} --environment production --sensitive --force --yes`, value)) {
    console.log("\nThe password was not saved. Check the message above and try again.");
    process.exit(1);
  }
  console.log("\nPassword saved. Republishing the site so it takes effect (about a minute)...");
  if (!vercel("redeploy www.tecviziq.com --environment production")) {
    console.log("\nThe password is saved, but the site was not republished. Redeploy it from the Vercel dashboard.");
    process.exit(1);
  }
  console.log("\nDone. Sign in at https://www.tecviziq.com/admin");
} else {
  const file = path.join(root, ".env.local");
  const rest = existsSync(file) ? readFileSync(file, "utf8").split(/\r?\n/).filter((l) => !l.startsWith(`${NAME}=`)) : [];
  while (rest.length && !rest.at(-1)) rest.pop();
  writeFileSync(file, [...rest, `${NAME}=${value}`, ""].join("\n"));
  console.log("\nPassword saved on this computer. Sign in at http://localhost:3123/admin");
}
