// Starts the Studio (docs/studio.md) and opens it in the browser: `pnpm studio`, or the desktop shortcut.
// Only this computer can reach it.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = 4321;
const url = `http://localhost:${PORT}/studio`;
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Whether the Studio answers at its address. */
async function isUp() {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
    return response.ok && (await response.text()).includes('<title>Studio</title>');
  } catch {
    return false;
  }
}

function openBrowser() {
  if (process.argv.includes('--no-open')) return;
  const [command, ...args] =
    process.platform === 'win32'
      ? ['cmd', '/c', 'start', '', url]
      : [process.platform === 'darwin' ? 'open' : 'xdg-open', url];
  spawn(command, args, { stdio: 'ignore', detached: true }).unref();
}

if (await isUp()) {
  console.log('The Studio is already running. Opening it.');
  openBrowser();
} else {
  console.log('Starting the Studio. Keep this window open while you use it; close it to stop.\n');
  const next = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
  const server = spawn(process.execPath, [next, 'dev', '-H', 'localhost', '-p', String(PORT)], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, STUDIO: '1' },
  });
  let stopped = false;
  server.on('exit', (code) => {
    stopped = true;
    process.exitCode = code ?? 0;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.kill());
  while (!stopped && !(await isUp())) await new Promise((wait) => setTimeout(wait, 500));
  if (!stopped) openBrowser();
}
