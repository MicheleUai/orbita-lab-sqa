import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

// Verifica as regras reais do Git sem criar segredos ou fazer staging.
test('Git exclui segredos, arquivos gerados e previews', () => {
  const paths = [
    '.env',
    '.env.local',
    '.env.production',
    'private.key',
    'certificate.pem',
    'debug.log',
    'node_modules/example/index.js',
    'coverage/report.html',
    'dist/index.html',
    'previews/desktop.jpg',
    'previews/mobile.jpg',
    'docs/assets/example.png',
  ];
  const ignored = execFileSync(
    'git',
    ['check-ignore', '--no-index', '--stdin'],
    {
      cwd: projectRoot,
      input: paths.join('\n') + '\n',
      encoding: 'utf8',
    },
  )
    .trim()
    .split(/\r?\n/);
  assert.deepEqual(ignored, paths);
});

test('Git permite versionar configuracoes e codigo', () => {
  for (const path of [
    '.env.example',
    'package-lock.json',
    'public/script.js',
  ]) {
    assert.throws(
      () =>
        execFileSync('git', ['check-ignore', '--no-index', path], {
          cwd: projectRoot,
          encoding: 'utf8',
          stdio: 'pipe',
        }),
      (error) => error.status === 1,
    );
  }
});
