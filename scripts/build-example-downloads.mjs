import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';

const courseRoot = fileURLToPath(new URL('../', import.meta.url));
const downloadDir = join(courseRoot, 'public', 'downloads');
const taskApiFiles = {
  'API.md': join(courseRoot, 'examples', 'task-tracker', 'API.md'),
  'check-task-api.mjs': join(courseRoot, 'scripts', 'check-task-api.mjs'),
};
const projects = [
  {
    name: 'task-tracker',
    files: ['.env.example', '.gitignore', 'API.md', 'README.md', 'index.html',
      'package-lock.json', 'package.json', 'tsconfig.json', 'vite.config.ts'],
  },
  {
    name: 'inventory',
    files: ['.gitignore', 'API.md', 'README.md', 'index.html',
      'package-lock.json', 'package.json', 'tsconfig.json', 'vite.config.ts'],
  },
  {
    name: 'inventory-api',
    files: ['.gitignore', 'README.md', 'pom.xml', 'check-inventory.mjs'],
    extra: { 'API.md': join(courseRoot, 'examples', 'inventory', 'API.md') },
  },
  {
    name: 'inventory-api-spring',
    files: ['.gitignore', 'README.md', 'pom.xml'],
    extra: {
      'API.md': join(courseRoot, 'examples', 'inventory', 'API.md'),
      'check-inventory.mjs': join(courseRoot, 'examples', 'inventory-api', 'check-inventory.mjs'),
    },
  },
  {
    name: 'inventory-api-quarkus',
    files: ['.gitignore', 'README.md', 'pom.xml'],
    extra: {
      'API.md': join(courseRoot, 'examples', 'inventory', 'API.md'),
      'check-inventory.mjs': join(courseRoot, 'examples', 'inventory-api', 'check-inventory.mjs'),
    },
  },
  {
    name: 'task-api',
    files: ['.gitignore', 'README.md', 'pom.xml'],
    extra: taskApiFiles,
  },
  {
    name: 'task-api-spring',
    files: ['.gitignore', 'README.md', 'pom.xml'],
    extra: taskApiFiles,
  },
  {
    name: 'task-api-postgres',
    files: ['.dockerignore', '.env.example', '.gitignore', 'Dockerfile', 'README.md', 'compose.yaml', 'pom.xml'],
  },
  {
    name: 'booking-lab',
    files: ['.gitignore', 'README.md', 'compose.yaml', 'pom.xml', 'check-bookings.mjs', 'experiments/ThreadComparison.java'],
  },
  {
    name: 'task-read-quarkus',
    files: ['.gitignore', 'README.md', 'pom.xml', 'compare-task-read.mjs'],
  },
];

async function readSources(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await readSources(path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

await mkdir(downloadDir, { recursive: true });

for (const { name, files, extra = {} } of projects) {
  const root = join(courseRoot, 'examples', name);
  const sourceFiles = await readSources(join(root, 'src'));
  const paths = files.map((file) => join(root, file)).concat(sourceFiles);
  const entries = paths.map((path) => [relative(root, path).split(sep).join('/'), path]);
  entries.push(...Object.entries(extra));
  entries.sort(([a], [b]) => a.localeCompare(b));

  const contents = Object.fromEntries(await Promise.all(
    entries.map(async ([file, path]) => [`${name}/${file}`, await readFile(path)]),
  ));
  const archive = join(downloadDir, `${name}.zip`);
  await writeFile(archive, zipSync(contents, { mtime: new Date(2024, 0, 1) }));
  console.log(`Built ${basename(archive)}`);
}
