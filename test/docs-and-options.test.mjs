import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import {
  collectTemplateFiles,
  init,
  matchesStack,
  parseArguments,
  parseStackList,
  shouldIncludeTemplateFile
} from '../bin/cli.mjs';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let temporaryRoot;

before(async () => {
  temporaryRoot = await mkdtemp(path.join(os.tmpdir(), 'agent-knowledge-docs-test-'));
});

after(async () => {
  if (temporaryRoot) await rm(temporaryRoot, { recursive: true, force: true });
});

test('AGENTS.md and antislop router files stay within context size budgets', async () => {
  const agentsBytes = (await stat(path.join(repositoryRoot, 'AGENTS.md'))).size;
  const uiBytes = (await stat(path.join(repositoryRoot, '.agent-knowledge/static/rules/antislop/UI.md'))).size;
  const copyBytes = (await stat(path.join(repositoryRoot, '.agent-knowledge/static/rules/antislop/COPYWRITING.md'))).size;

  assert.ok(agentsBytes <= 6144, `AGENTS.md is ${agentsBytes} bytes (budget: 6144)`);
  assert.ok(uiBytes <= 4096, `antislop/UI.md is ${uiBytes} bytes (budget: 4096)`);
  assert.ok(copyBytes <= 4096, `antislop/COPYWRITING.md is ${copyBytes} bytes (budget: 4096)`);

  await assert.doesNotReject(
    stat(path.join(repositoryRoot, '.agent-knowledge/static/rules/antislop/details/UI-CATALOG.md'))
  );
  await assert.doesNotReject(
    stat(path.join(repositoryRoot, '.agent-knowledge/static/rules/antislop/details/COPYWRITING-CATALOG.md'))
  );
});

test('all internal Markdown links in AGENTS.md, README.md, and static docs resolve', async () => {
  const templateFiles = await collectTemplateFiles(repositoryRoot);
  const filesToCheck = [
    {
      relativePath: 'README.md',
      sourcePath: path.join(repositoryRoot, 'README.md')
    },
    ...templateFiles.filter(({ relativePath }) =>
      relativePath === 'AGENTS.md'
      || (relativePath.startsWith('.agent-knowledge/static/') && relativePath.endsWith('.md'))
    )
  ];

  for (const file of filesToCheck) {
    const rawContents = await readFile(file.sourcePath, 'utf8');
    // Skip fenced code blocks so illustrative documentation snippets are not treated as live links.
    const contents = rawContents.replace(/```[\s\S]*?```/g, '');
    for (const [, rawTarget] of contents.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = rawTarget.split('#')[0].trim();
      if (!target || /^(?:https?:|mailto:|file:)/.test(target)) continue;
      // DESIGN.md is intentionally created per target project by DESIGN-SETUP.
      if (target === 'DESIGN.md') continue;

      await assert.doesNotReject(
        stat(path.resolve(path.dirname(file.sourcePath), target)),
        `broken Markdown link "${rawTarget}" in ${file.relativePath}`
      );
    }
  }
});

test('GO-GRPC.md exists without the GO-GPRC typo', async () => {
  const codestyleDir = path.join(repositoryRoot, '.agent-knowledge/static/rules/codestyle');
  const entries = await readdir(codestyleDir);

  assert.ok(entries.includes('GO-GRPC.md'));
  assert.ok(!entries.includes('GO-GPRC.md'));
});

test('CLI parses and filters --stack and --profile minimal', async () => {
  assert.deepEqual(parseStackList('React, go ,go'), ['react', 'go']);
  assert.throws(() => parseStackList(' , '), /at least one stack name/);

  assert.deepEqual(parseArguments(['init', './app', '--stack', 'react,go', '--profile', 'minimal']), {
    command: 'init',
    targetDirectory: './app',
    force: false,
    stacks: ['react', 'go'],
    profile: 'minimal'
  });

  assert.deepEqual(parseArguments(['update', '--stack=nestjs', '--profile=minimal']), {
    command: 'update',
    targetDirectory: undefined,
    force: false,
    stacks: ['nestjs'],
    profile: 'minimal'
  });

  assert.throws(() => parseArguments(['init', '--profile', 'unknown']), /Unknown profile/);

  assert.equal(matchesStack('.agent-knowledge/static/rules/codestyle/GO-GRPC.md', ['go']), true);
  assert.equal(matchesStack('.agent-knowledge/static/rules/codestyle/TYPESCRIPT-NESTJS.md', ['nestjs']), true);
  assert.equal(matchesStack('.agent-knowledge/static/rules/codestyle/PHP-LARAVEL.md', ['go', 'react']), false);

  assert.equal(
    shouldIncludeTemplateFile('.agent-knowledge/static/rules/antislop/UI.md', { profile: 'minimal' }),
    false
  );
  assert.equal(
    shouldIncludeTemplateFile('.agent-knowledge/static/rules/SAFE-OPERATIONS.md', { profile: 'minimal' }),
    true
  );

  const target = path.join(temporaryRoot, 'filtered-project');
  await init({
    targetDirectory: target,
    force: true,
    stacks: ['go'],
    profile: 'minimal',
    sourceRoot: repositoryRoot,
    write: () => {}
  });

  await assert.doesNotReject(stat(path.join(target, 'AGENTS.md')));
  await assert.doesNotReject(stat(path.join(target, '.agent-knowledge/static/rules/codestyle/GO.md')));
  await assert.doesNotReject(stat(path.join(target, '.agent-knowledge/static/rules/codestyle/GO-GRPC.md')));
  await assert.rejects(stat(path.join(target, '.agent-knowledge/static/rules/codestyle/REACT.md')));
  await assert.rejects(stat(path.join(target, '.agent-knowledge/static/rules/antislop/UI.md')));
  await assert.rejects(stat(path.join(target, '.agent-knowledge/static/agents/tester.md')));
});

test('collectTemplateFiles excludes generated Nuclei JSON reports while keeping dashboard files', async () => {
  const source = path.join(temporaryRoot, 'nuclei-exclusion-source');
  const vulnerabilityDir = path.join(source, '.agent-knowledge/dynamic/reports/vulnerability');
  const nucleiDir = path.join(vulnerabilityDir, 'nuclei');

  await mkdir(nucleiDir, { recursive: true });
  await writeFile(path.join(source, 'AGENTS.md'), '# Agents\n');
  await writeFile(path.join(vulnerabilityDir, 'dashboard.html'), '<!doctype html>\n');
  await writeFile(path.join(vulnerabilityDir, 'data.js'), 'window.REPORT_DATA = { findings: [] };\n');
  await writeFile(path.join(nucleiDir, '.gitkeep'), '');
  await writeFile(path.join(nucleiDir, '2026-12-26-12-00.json'), '[]\n');

  const files = await collectTemplateFiles(source);
  const paths = files.map((entry) => entry.relativePath.split(path.sep).join('/'));

  assert.ok(paths.includes('.agent-knowledge/dynamic/reports/vulnerability/dashboard.html'));
  assert.ok(paths.includes('.agent-knowledge/dynamic/reports/vulnerability/data.js'));
  assert.ok(paths.includes('.agent-knowledge/dynamic/reports/vulnerability/nuclei/.gitkeep'));
  assert.ok(!paths.includes('.agent-knowledge/dynamic/reports/vulnerability/nuclei/2026-12-26-12-00.json'));
});
