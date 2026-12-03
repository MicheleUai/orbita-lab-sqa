import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

const git = (...args) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  }).trim();
const patterns = {
  corporate: /proteus|fhwxxeuxaaeqbwwrqlrc|58\.692\.095\/0001-31/i,
  publicIdentifier: /sb_publishable_[\w-]+|0x4AAAA[\w-]+/,
  secretCandidate:
    /sb_secret_[\w-]+|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}|(?:ghp|github_pat)_[\w]{20,}/,
};
// Report only category, path and line; never reproduce matching values.
function inspect(text, file, revision) {
  if (/\.(png|webp|jpg|jpeg)$/i.test(file)) return [];
  if (file === 'scripts/security-audit.js') return [];
  return text.split(/\r?\n/).flatMap((line, index) =>
    Object.entries(patterns)
      .filter(([, pattern]) => pattern.test(line))
      .map(([category]) => ({ revision, file, line: index + 1, category })),
  );
}
const history = process.argv.includes('--history');
const findings = [];
if (history) {
  for (const revision of git('rev-list', '--all').split('\n').filter(Boolean)) {
    for (const file of git('ls-tree', '-r', '--name-only', revision)
      .split('\n')
      .filter(Boolean)) {
      findings.push(
        ...inspect(git('show', `${revision}:${file}`), file, revision),
      );
    }
  }
} else {
  for (const file of git(
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
  )
    .split('\n')
    .filter(Boolean)) {
    if (existsSync(file))
      findings.push(
        ...inspect(readFileSync(file, 'utf8'), file, 'working-tree'),
      );
  }
}
const counts = Object.fromEntries(
  Object.keys(patterns).map((key) => [
    key,
    findings.filter((f) => f.category === key).length,
  ]),
);
console.log(
  JSON.stringify(
    {
      scope: history ? 'all-reachable-history' : 'working-tree',
      counts,
      findings,
    },
    null,
    2,
  ),
);
if (!history && findings.length) process.exitCode = 1;
