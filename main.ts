// main.ts — salin game/ + screenshots/ ke direktori output lalu tulis dossier.json.
// Dijalankan: MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const src = join(process.cwd(), name);
  const dst = join(outDir, name);
  if (!existsSync(src)) {
    console.error(`missing ${name}/ next to main.ts`);
    process.exit(1);
  }
  cpSync(src, dst, { recursive: true });
}

try {
  mkdirSync(outDir, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`dossier written to ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
} catch (err) {
  const name = err && typeof err === 'object' && 'name' in err ? String(err.name) : 'Error';
  const message = err instanceof Error ? err.message : String(err);
  const limit = err && typeof err === 'object' && 'limit' in err ? ` limit=${String(err.limit)}` : '';
  console.error(`DossierError (${name}): ${message}${limit}`);
  process.exit(1);
}
