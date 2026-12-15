import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const firefoxDir = path.resolve('dist-firefox');

fs.rmSync(firefoxDir, { recursive: true, force: true });
fs.cpSync(distDir, firefoxDir, { recursive: true });
fs.copyFileSync(
  path.resolve('public/manifest.firefox.json'),
  path.join(firefoxDir, 'manifest.json')
);
fs.rmSync(path.join(firefoxDir, 'manifest.firefox.json'), { force: true });

console.log('Built Firefox MV3 package in dist-firefox/');
