import { cp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const docsDirectory = join(process.cwd(), 'docs');
const browserDirectory = join(process.cwd(), 'dist', 'pages', 'browser');

await rm(docsDirectory, { recursive: true, force: true });
await cp(browserDirectory, docsDirectory, { recursive: true, force: true });
await rm(browserDirectory, { recursive: true, force: true });
await writeFile(join(docsDirectory, '.nojekyll'), '');

console.log('GitHub Pages files created in docs/');
