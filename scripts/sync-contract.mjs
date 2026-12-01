// Copia o contrato do server (repositório irmão) e regenera os tipos. Nunca edite contracts/openapi.yaml à mão.
import { execSync } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const origem = resolve(raiz, "../compliance-ptbr-server/contracts/openapi.yaml");
const destino = resolve(raiz, "contracts/openapi.yaml");

if (!existsSync(origem)) {
  console.error(`contrato do server não encontrado em ${origem} (clone compliance-ptbr-server ao lado de compliance-ptbr-web, dentro da pasta compliance-ptbr)`);
  process.exit(1);
}
copyFileSync(origem, destino);
console.log(`contrato copiado: ${origem} -> ${destino}`);
execSync("npm run gen:api", { cwd: raiz, stdio: "inherit" });
