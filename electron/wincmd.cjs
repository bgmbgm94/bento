// Windows: what differs there when Bento helps you set up an AI. The catalog's "win" entries replace the Mac's commands
// (PowerShell, winget and npm instead of curl | bash and Homebrew), and a command opens in a new PowerShell window,
// where you see exactly what runs, the way the Mac opens Terminal. Only commands from ai-catalog.json ever get here.
'use strict';
const forPlatform = (c, platform = process.platform) =>
  c && platform === 'win32' && c.win ? { ...c, ...c.win } : c;
// a PowerShell string in single quotes: a quote inside is doubled, nothing else is special
const psQuote = (s) => `'${String(s).replace(/'/g, "''")}'`;
// powershell.exe -Command "Start-Process powershell.exe -ArgumentList '-NoExit -Command <cmd>'": a new window that stays open
/**
 * @param {string} cmd
 * @returns {[string, string[]]} the program and its arguments
 */
function powershellWindow(cmd) {
  if (typeof cmd !== 'string' || !cmd.trim() || /[\r\n]/.test(cmd))
    throw new Error('No command to run.');
  return [
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      `Start-Process powershell.exe -ArgumentList ${psQuote(`-NoExit -Command ${cmd}`)}`,
    ],
  ];
}
// Where a program lives, found the way Windows looks for it: each folder on PATH in turn, trying each PATHEXT ending.
// Not `where.exe`: it prints in the console's code page (CP949 on a Korean PC, say), so a folder named in another
// alphabet (C:\Users\홍길동\.local\bin) came back garbled, and the AI looked installed but couldn't be started. It also
// looks in the current folder first, which the Mac's `which` doesn't.
/**
 * @param {string} cmd a program's name, like "claude"
 * @param {{ pathVar?: string, pathext?: string, isFile?: (p: string) => Promise<boolean> }} [o]
 * @returns {Promise<string | null>} its full path, or null when it isn't on PATH
 */
async function findOnPath(cmd, o = {}) {
  const winPath = require('node:path').win32;
  const isFile =
    o.isFile ||
    ((p) =>
      require('node:fs')
        .promises.stat(p)
        .then(
          (s) => s.isFile(),
          () => false,
        ));
  const exts = String(o.pathext || '.COM;.EXE;.BAT;.CMD')
    .split(';')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const named = exts.includes(winPath.extname(cmd).toLowerCase()); // "claude.exe" is tried as it is
  const names = named ? [cmd] : exts.map((e) => cmd + e);
  const dirs = String(o.pathVar || '')
    .split(';')
    .map((d) => d.trim().replace(/^"(.*)"$/, '$1'))
    .filter(Boolean);
  for (const dir of dirs)
    for (const name of names) {
      const at = winPath.join(dir, name);
      if (await isFile(at)) return at;
    }
  return null;
}
module.exports = { forPlatform, psQuote, powershellWindow, findOnPath };
