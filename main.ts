// Twin Postcards — make.fun entry builder (Node 22, standard library only).
// Copies game/ and screenshots/ into the output directory in sorted order,
// then writes dossier.json with the kit's buildDossier. Idempotent: the
// same input tree always produces byte-identical output, with no timestamps.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function listFiles(root: string): string[] {
  const found: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir).sort()) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else found.push(relative(root, full));
    }
  };
  walk(root);
  return found.sort();
}

function copyTree(name: string): number {
  const src = join(here, name);
  const dst = join(outDir, name);
  if (existsSync(dst)) rmSync(dst, { recursive: true, force: true });
  const files = listFiles(src);
  for (const rel of files) {
    const target = join(dst, rel);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(src, rel), target);
  }
  return files.length;
}

mkdirSync(outDir, { recursive: true });
const gameFiles = copyTree('game');
const shotFiles = copyTree('screenshots');

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`twin-postcards: copied ${gameFiles} game files, ${shotFiles} screenshots, dossier ${dossier.length} bytes -> ${outDir}`);
