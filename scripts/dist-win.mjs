import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

function timestampSlug() {
  // e.g. 2025-12-18T10-33-01-123Z
  return new Date().toISOString().replace(/[:.]/g, '-');
}

const cwd = process.cwd();
const outputDir = path.join(cwd, 'release', `win-${timestampSlug()}`);

// Windows: electron-builder is available as a .cmd shim.
const builderCmd = path.join(cwd, 'node_modules', '.bin', 'electron-builder.cmd');
const builderBin = existsSync(builderCmd) ? builderCmd : 'electron-builder';

const args = [
  '--win',
  `-c.directories.output=${outputDir}`,
];

console.log(`[dist-win] Output: ${outputDir}`);

const child = spawn(builderBin, args, {
  cwd,
  stdio: 'inherit',
  shell: true,
});

child.on('exit', (code) => {
  process.exit(code ?? 1);
});
