import { mkdir, cp, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

try {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  await mkdir(outputDir, { recursive: true });

  await cp(join(__dirname, 'game'), join(outputDir, 'game'), { recursive: true });
  await cp(join(__dirname, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

  const dossierString = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648
  });

  await writeFile(join(outputDir, 'dossier.json'), dossierString, 'utf8');

  console.log('Dossier successfully written.');
} catch (error) {
  console.error(error);
  process.exit(1);
}
