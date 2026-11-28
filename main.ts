// Feathered Fugitive — the hand-in program for turkey-run-game-01 (Node 22,
// standard library only). The game is plain static files under game/ plus the
// screenshots/ renders, and this program hands them in: it copies both folders
// beside this file into /output and writes /output/dossier.json, the summary the
// judge reads, using the kit's vendored library. It runs twice in the grader and
// must write the same bytes both times, so it does nothing time- or
// order-dependent: a straight copy, then the dossier.
//
// Serve the game locally with any static server rooted at game/, for example
// `python3 -m http.server 8080 --directory game`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The gate's caps, as the kit states them: the dossier text is capped at 160 KiB,
// screenshots at 4 files of 256 KiB, game/ at 993 files and 48 MiB in all.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
