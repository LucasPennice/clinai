import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies', 'optionalDependencies', 'overrides'];

const EXACT_VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/;

const manifests = execFileSync('git', ['ls-files', '--', 'package.json', '**/package.json'], {
  encoding: 'utf8'
})
  .split('\n')
  .filter(Boolean);

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));

const workspaceNames = new Set(manifests.map((file) => read(file).name));

const collectSpecs = (value, path) =>
  typeof value === 'string'
    ? [[path, value]]
    : Object.entries(value).flatMap(([key, nested]) =>
        key === '.' ? [] : collectSpecs(nested, [...path, key])
      );

const violations = manifests.flatMap((file) => {
  const manifest = read(file);

  return DEPENDENCY_FIELDS.flatMap((field) =>
    collectSpecs(manifest[field] ?? {}, [field])
      .filter(([path, spec]) => !workspaceNames.has(path.at(-1)) && !EXACT_VERSION.test(spec))
      .map(([path, spec]) => `${file}: ${path.join(' > ')} is "${spec}"`)
  );
});

if (violations.length > 0) {
  console.error('Dependencies must pin an exact version (no ^, ~, ranges, tags or "*"):');

  for (const violation of violations) {
    console.error(`  ${violation}`);
  }

  process.exit(1);
}
