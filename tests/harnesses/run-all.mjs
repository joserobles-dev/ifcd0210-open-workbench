/**
 * Ejecutor único del arnés de pruebas (`pnpm test`).
 * Lanza cada harness en un proceso hijo y devuelve código de salida 1 si alguno falla.
 */

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HARNESSES = ['audit-frontend.mjs', 'test-core.mjs', 'test-academia.mjs'];

let failed = 0;

for (const name of HARNESSES) {
  console.log(`\n=== Harness: ${name} ===\n`);
  const result = spawnSync(process.execPath, [path.join(__dirname, name)], {
    stdio: 'inherit',
  });
  if (result.status !== 0) {
    failed++;
    console.error(`\n❌ Harness fallido: ${name} (código ${result.status})\n`);
  }
}

if (failed > 0) {
  console.error(`\nResultado global: ${failed} de ${HARNESSES.length} harness(es) con errores.\n`);
  process.exit(1);
}

console.log(`\n✅ Resultado global: ${HARNESSES.length} harness(es) en verde.\n`);
