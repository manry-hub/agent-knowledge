#!/usr/bin/env node

import { realpathSync } from 'node:fs';
import {
  chmod,
  lstat,
  mkdir,
  readFile,
  readdir,
  realpath,
  rm,
  stat,
  writeFile
} from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pathSeparator = path.sep;

// Git for Windows may check plugin reference symlinks out as ordinary files.
const pluginReferencesPath =
  /^\.agent-knowledge\/skills\/[^/]+\/upstream\/plugins\/[^/]+\/skills\/[^/]+\/references$/;
const pluginReferencesTarget = '../../../../data';
const dynamicTaskReportPath = /^\.agent-knowledge\/dynamic\/reports\/tasks\/.+\.md$/;
const dynamicNucleiReportPath = /^\.agent-knowledge\/dynamic\/reports\/vulnerability\/nuclei\/.+\.json$/i;

export function printHelp(write = (message) => process.stdout.write(message)) {
  write([
    'Usage: agent-knowledge init [target-dir] [--force] [--stack <list>] [--profile minimal]',
    '       agent-knowledge update [target-dir] [--stack <list>] [--profile minimal]',
    '',
    'Commands:',
    '  init    Install AGENTS.md and .agent-knowledge/ into a project directory.',
    '  update  Update AGENTS.md and .agent-knowledge/static/ preserving dynamic files.',
    '',
    'Options:',
    '  -f, --force             Replace every conflicting file without prompting (init only)',
    '      --stack <list>      Comma-separated codestyle stacks (e.g. react,go)',
    '      --profile <name>    Install profile: full (default) or minimal',
    '  -h, --help              Show this help',
    ''
  ].join('\n'));
}

export function parseStackList(value) {
  const stacks = String(value ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (stacks.length === 0) {
    throw new Error('--stack requires at least one stack name (e.g. --stack react,go)');
  }

  return [...new Set(stacks)];
}

export function matchesStack(portableRelativePath, stacks) {
  if (!stacks || stacks.length === 0) return true;

  const prefix = '.agent-knowledge/static/rules/codestyle/';
  if (!portableRelativePath.startsWith(prefix) || !portableRelativePath.endsWith('.md')) {
    return true;
  }

  const stem = path.posix.basename(portableRelativePath, '.md').toLowerCase();
  const tokens = stem.split('-');

  return stacks.some((stack) => stack === stem || tokens.includes(stack));
}

export function shouldIncludeTemplateFile(portableRelativePath, { stacks, profile } = {}) {
  if (profile === 'minimal') {
    if (
      portableRelativePath.startsWith('.agent-knowledge/static/rules/antislop/')
      || portableRelativePath.startsWith('.agent-knowledge/static/agents/')
      || portableRelativePath.startsWith('.agent-knowledge/static/commands/')
    ) {
      return false;
    }
  }

  return matchesStack(portableRelativePath, stacks);
}

export function parseArguments(args) {
  let command;
  let targetDirectory;
  let force = false;
  let stacks;
  let profile;

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];

    if (argument === '--help' || argument === '-h') {
      return { help: true };
    }

    if (argument === '--force' || argument === '-f') {
      force = true;
      continue;
    }

    if (argument === '--stack') {
      const value = args[index + 1];
      if (!value || value.startsWith('-')) {
        throw new Error('--stack requires a value (e.g. --stack react,go)');
      }
      stacks = parseStackList(value);
      index += 1;
      continue;
    }

    if (argument.startsWith('--stack=')) {
      stacks = parseStackList(argument.slice('--stack='.length));
      continue;
    }

    if (argument === '--profile') {
      const value = args[index + 1];
      if (!value || value.startsWith('-')) {
        throw new Error('--profile requires a value: full or minimal');
      }
      profile = value.trim().toLowerCase();
      index += 1;
      continue;
    }

    if (argument.startsWith('--profile=')) {
      profile = argument.slice('--profile='.length).trim().toLowerCase();
      continue;
    }

    if (argument.startsWith('-')) {
      throw new Error('Unknown option: ' + argument);
    }

    if (!command) {
      command = argument;
    } else if (!targetDirectory) {
      targetDirectory = argument;
    } else {
      throw new Error('Unexpected argument: ' + argument);
    }
  }

  if (profile !== undefined && profile !== 'full' && profile !== 'minimal') {
    throw new Error('Unknown profile: ' + profile + ' (expected full or minimal)');
  }

  if (!command) {
    return { help: true };
  }

  if (command !== 'init' && command !== 'update') {
    throw new Error('Unknown command: ' + command);
  }

  const parsed = { command, targetDirectory, force };
  if (stacks !== undefined) parsed.stacks = stacks;
  if (profile !== undefined) parsed.profile = profile;
  return parsed;
}

function isWithinDirectory(directory, candidate) {
  const relativePath = path.relative(directory, candidate);
  return relativePath === ''
    || (relativePath !== '..'
      && !relativePath.startsWith('..' + pathSeparator)
      && !path.isAbsolute(relativePath));
}

async function resolveSourceEntry(sourcePath, relativePath, sourceBoundary) {
  const entryStats = await lstat(sourcePath);
  let resolvedPath = sourcePath;
  const portableRelativePath = relativePath.split(pathSeparator).join('/');

  if (entryStats.isSymbolicLink()) {
    resolvedPath = await realpath(sourcePath);
  } else if (entryStats.isFile() && pluginReferencesPath.test(portableRelativePath)) {
    const contents = (await readFile(sourcePath, 'utf8')).trim();

    if (contents === pluginReferencesTarget) {
      resolvedPath = await realpath(
        path.resolve(path.dirname(sourcePath), pluginReferencesTarget)
      );
    }
  }

  if (!isWithinDirectory(sourceBoundary, resolvedPath)) {
    throw new Error('Template entry resolves outside the AgentKnowledge directory: ' + relativePath);
  }

  const resolvedStats = await stat(resolvedPath);
  return { resolvedPath, resolvedStats };
}

async function collectEntry(sourcePath, relativePath, sourceBoundary, entries, ancestorDirectories) {
  const { resolvedPath, resolvedStats } = await resolveSourceEntry(
    sourcePath,
    relativePath,
    sourceBoundary
  );

  if (resolvedStats.isDirectory()) {
    const directoryPath = await realpath(resolvedPath);
    if (ancestorDirectories.includes(directoryPath)) {
      throw new Error('The template contains a directory link cycle: ' + relativePath);
    }

    const children = await readdir(directoryPath);
    for (const child of children) {
      await collectEntry(
        path.join(directoryPath, child),
        path.join(relativePath, child),
        sourceBoundary,
        entries,
        [...ancestorDirectories, directoryPath]
      );
    }
    return;
  }

  if (!resolvedStats.isFile()) {
    throw new Error('The template contains an unsupported filesystem entry: ' + relativePath);
  }

  const portableRelativePath = relativePath.split(pathSeparator).join('/');
  if (dynamicTaskReportPath.test(portableRelativePath)) return;
  if (dynamicNucleiReportPath.test(portableRelativePath)) return;

  entries.push({ relativePath, sourcePath: resolvedPath });
}

export async function collectTemplateFiles(sourceRoot = packageRoot, options = {}) {
  const sourceBoundary = await realpath(sourceRoot);
  const entries = [];

  for (const relativePath of ['AGENTS.md', '.agent-knowledge']) {
    await collectEntry(
      path.join(sourceBoundary, relativePath),
      relativePath,
      sourceBoundary,
      entries,
      []
    );
  }

  return entries
    .filter((entry) =>
      shouldIncludeTemplateFile(entry.relativePath.split(pathSeparator).join('/'), options)
    )
    .sort((left, right) => left.relativePath.localeCompare(right.relativePath));
}

export async function materializeTemplate(sourceRoot, destinationRoot) {
  const files = await collectTemplateFiles(sourceRoot);

  for (const file of files) {
    const destinationPath = path.join(destinationRoot, file.relativePath);
    await mkdir(path.dirname(destinationPath), { recursive: true });
    await writeFile(destinationPath, await readFile(file.sourcePath));
    const sourceStats = await stat(file.sourcePath);
    await chmod(destinationPath, sourceStats.mode & 0o777);
  }

  return files.length;
}

async function existingEntry(targetPath) {
  try {
    return await lstat(targetPath);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }
}

function addConflict(conflicts, relativePath, targetPath) {
  if (!conflicts.has(relativePath)) {
    conflicts.set(relativePath, { relativePath, targetPath });
  }
}

async function findConflicts(targetRoot, files) {
  const conflicts = new Map();
  const unsupported = [];

  for (const file of files) {
    const segments = file.relativePath.split(pathSeparator);
    let relativeParent = '';
    let blocked = false;

    for (const segment of segments.slice(0, -1)) {
      relativeParent = path.join(relativeParent, segment);
      const parentPath = path.join(targetRoot, relativeParent);
      const parentStats = await existingEntry(parentPath);

      if (!parentStats) break;
      if (parentStats.isDirectory() && !parentStats.isSymbolicLink()) continue;

      addConflict(conflicts, relativeParent, parentPath);
      blocked = true;
      break;
    }

    if (blocked) continue;

    const targetPath = path.join(targetRoot, file.relativePath);
    const targetStats = await existingEntry(targetPath);
    if (!targetStats) continue;

    if (path.basename(file.relativePath) === '.gitkeep') continue;

    if (targetStats.isDirectory() && !targetStats.isSymbolicLink()) {
      unsupported.push(file.relativePath);
      continue;
    }

    addConflict(conflicts, file.relativePath, targetPath);
  }

  if (unsupported.length > 0) {
    throw new Error(
      'A directory already occupies a bundled file path and cannot be replaced safely: '
      + unsupported.join(', ')
    );
  }

  return [...conflicts.values()].sort((left, right) =>
    left.relativePath.localeCompare(right.relativePath)
  );
}

async function promptForConflicts(conflicts) {
  const choices = new Map();
  const prompt = createInterface({ input: process.stdin, output: process.stdout });

  try {
    for (const conflict of conflicts) {
      const answer = await prompt.question('Replace ' + conflict.relativePath + '? [y/N] ');
      choices.set(conflict.relativePath, /^y(es)?$/i.test(answer.trim()));
    }
  } finally {
    prompt.close();
  }

  return choices;
}

function isApproved(filePath, conflicts, choices) {
  const parts = filePath.split(pathSeparator);

  for (let index = 1; index <= parts.length; index += 1) {
    const relativePath = parts.slice(0, index).join(pathSeparator);
    const conflict = conflicts.get(relativePath);
    if (conflict && !choices.get(relativePath)) return false;
  }

  return true;
}

async function removeApprovedConflicts(conflicts, choices) {
  for (const conflict of conflicts) {
    if (!choices.get(conflict.relativePath)) continue;
    await rm(conflict.targetPath, { force: true, recursive: false });
  }
}

async function writeSelectedFiles(targetRoot, files, conflicts, choices) {
  const installed = [];
  const skipped = [];

  await removeApprovedConflicts(conflicts, choices);

  for (const file of files) {
    if (!isApproved(file.relativePath, conflicts, choices)) {
      skipped.push(file.relativePath);
      continue;
    }

    const destinationPath = path.join(targetRoot, file.relativePath);
    await mkdir(path.dirname(destinationPath), { recursive: true });
    await writeFile(destinationPath, await readFile(file.sourcePath));
    const sourceStats = await stat(file.sourcePath);
    await chmod(destinationPath, sourceStats.mode & 0o777);
    installed.push(file.relativePath);
  }

  return { installed, skipped };
}

export async function init({
  targetDirectory,
  force,
  stacks,
  profile,
  sourceRoot = packageRoot,
  write = (message) => process.stdout.write(message)
}) {
  const files = await collectTemplateFiles(sourceRoot, { stacks, profile });
  const targetRoot = path.resolve(process.cwd(), targetDirectory ?? '.');
  const rootStats = await existingEntry(targetRoot);

  if (rootStats && !rootStats.isDirectory()) {
    throw new Error('Target is not a directory: ' + targetRoot);
  }

  const conflicts = await findConflicts(targetRoot, files);
  const conflictMap = new Map(conflicts.map((conflict) => [conflict.relativePath, conflict]));
  let choices = new Map();

  if (conflicts.length > 0) {
    if (force) {
      choices = new Map(conflicts.map((conflict) => [conflict.relativePath, true]));
    } else if (!process.stdin.isTTY || !process.stdout.isTTY) {
      const paths = conflicts.map((conflict) => '  ' + conflict.relativePath).join('\n');
      throw new Error(
        'Conflicting paths found. No files were written. Rerun interactively to choose per file, '
        + 'or pass --force to replace all conflicts:\n' + paths
      );
    } else {
      choices = await promptForConflicts(conflicts);
    }
  }

  const selectedFiles = files.filter((file) =>
    isApproved(file.relativePath, conflictMap, choices)
  );
  if (selectedFiles.length === 0) {
    write('No files installed. Existing files were kept.\n');
    return;
  }

  await mkdir(targetRoot, { recursive: true });
  const result = await writeSelectedFiles(targetRoot, files, conflictMap, choices);
  write('Installed ' + result.installed.length + ' files into ' + targetRoot + '.\n');
  if (result.skipped.length > 0) {
    write('Kept ' + result.skipped.length + ' conflicting file(s).\n');
  }
}

export function mergeLessonContent(existingContent, templateContent) {
  const existingLines = (existingContent || '').split('\n');
  const templateLines = (templateContent || '').split('\n');

  const existingLessons = existingLines.filter((line) => line.trim().startsWith('- '));
  const templateLessons = templateLines.filter((line) => line.trim().startsWith('- '));

  const existingSet = new Set(existingLessons.map((line) => line.trim()));
  const mergedLessons = [...existingLessons];

  for (const lesson of templateLessons) {
    if (!existingSet.has(lesson.trim())) {
      mergedLessons.push(lesson);
      existingSet.add(lesson.trim());
    }
  }

  return '# Lessons\n\n' + mergedLessons.join('\n\n') + '\n';
}

export async function update({
  targetDirectory,
  stacks,
  profile,
  sourceRoot = packageRoot,
  write = (message) => process.stdout.write(message)
}) {
  const files = await collectTemplateFiles(sourceRoot, { stacks, profile });
  const targetRoot = path.resolve(process.cwd(), targetDirectory ?? '.');
  const rootStats = await existingEntry(targetRoot);

  if (rootStats && !rootStats.isDirectory()) {
    throw new Error('Target is not a directory: ' + targetRoot);
  }

  const updated = [];
  const preserved = [];

  for (const file of files) {
    const portableRelativePath = file.relativePath.split(pathSeparator).join('/');
    const isAgentsGuidance = portableRelativePath === 'AGENTS.md';
    const isStatic = portableRelativePath.startsWith('.agent-knowledge/static/');
    const isDocsReadme = portableRelativePath === '.agent-knowledge/dynamic/docs/README.md';
    const isLesson = portableRelativePath === '.agent-knowledge/dynamic/reports/LESSON.md';
    const isGitKeep = path.basename(portableRelativePath) === '.gitkeep';

    const destinationPath = path.join(targetRoot, file.relativePath);
    const destinationStats = await existingEntry(destinationPath);

    if (destinationStats && destinationStats.isDirectory() && !destinationStats.isSymbolicLink()) {
      throw new Error(
        'A directory already occupies a bundled file path and cannot be replaced safely: '
        + file.relativePath
      );
    }

    if (isAgentsGuidance || isStatic || isDocsReadme) {
      await mkdir(path.dirname(destinationPath), { recursive: true });
      await writeFile(destinationPath, await readFile(file.sourcePath));
      const sourceStats = await stat(file.sourcePath);
      await chmod(destinationPath, sourceStats.mode & 0o777);
      updated.push(file.relativePath);
    } else if (isLesson) {
      await mkdir(path.dirname(destinationPath), { recursive: true });
      if (destinationStats) {
        const existingContent = await readFile(destinationPath, 'utf8');
        const templateContent = await readFile(file.sourcePath, 'utf8');
        const mergedContent = mergeLessonContent(existingContent, templateContent);
        await writeFile(destinationPath, mergedContent);
      } else {
        await writeFile(destinationPath, await readFile(file.sourcePath));
      }
      const sourceStats = await stat(file.sourcePath);
      await chmod(destinationPath, sourceStats.mode & 0o777);
      updated.push(file.relativePath);
    } else if (isGitKeep) {
      if (destinationStats) {
        preserved.push(file.relativePath);
      } else {
        await mkdir(path.dirname(destinationPath), { recursive: true });
        await writeFile(destinationPath, await readFile(file.sourcePath));
        updated.push(file.relativePath);
      }
    } else {
      if (destinationStats) {
        preserved.push(file.relativePath);
      } else {
        await mkdir(path.dirname(destinationPath), { recursive: true });
        await writeFile(destinationPath, await readFile(file.sourcePath));
        const sourceStats = await stat(file.sourcePath);
        await chmod(destinationPath, sourceStats.mode & 0o777);
        updated.push(file.relativePath);
      }
    }
  }

  await mkdir(targetRoot, { recursive: true });
  write('Updated ' + updated.length + ' file(s) into ' + targetRoot + '.\n');
  if (preserved.length > 0) {
    write('Preserved ' + preserved.length + ' existing dynamic file(s).\n');
  }

  return { updated, preserved };
}

async function main() {
  try {
    const parsed = parseArguments(process.argv.slice(2));
    if (parsed.help) {
      printHelp();
      return;
    }

    if (parsed.command === 'init') {
      await init(parsed);
    } else if (parsed.command === 'update') {
      await update(parsed);
    }
  } catch (error) {
    process.stderr.write('agent-knowledge: ' + error.message + '\n');
    process.exitCode = 1;
  }
}

export function isMainEntrypoint(candidatePath, modulePath) {
  if (!candidatePath) return false;

  try {
    return realpathSync(candidatePath) === realpathSync(modulePath);
  } catch {
    return false;
  }
}

if (isMainEntrypoint(process.argv[1], fileURLToPath(import.meta.url))) {
  await main();
}
