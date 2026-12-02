import { readFileSync } from "node:fs";

const pages = readFileSync("public/_headers", "utf8");
const config = JSON.parse(readFileSync("vercel.json", "utf8"));
const vercel = config.headers.find((rule) => rule.source === "/(.*)")
  ?.headers.find((header) => header.key === "Content-Security-Policy")?.value;
const csp = pages.match(/^\s*Content-Security-Policy:\s*(.+)$/m)?.[1].trim();
if (!csp || csp !== vercel) {
  throw new Error("A CSP em public/_headers deve coincidir com a de vercel.json.");
}

if (process.env.VERCEL === "1") {
  const api = new URL(process.env.VITE_API_URL || "");
  if (api.protocol !== "https:" || api.href !== api.origin + "/") {
    throw new Error("VITE_API_URL precisa ser a origem HTTPS da API.");
  }
  const connect = csp.split(";").map((value) => value.trim().split(/\s+/))
    .find(([key]) => key === "connect-src");
  if (!connect?.includes(api.origin)) {
    throw new Error("Inclua a origem da API em connect-src nos dois arquivos antes do deploy.");
  }
}

