import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const entry = "import{readFileSync,writeFileSync,readdirSync}from'node:fs';\nconst f=readdirSync('/input').find(x=>x.endsWith('.in'));\nconst lines=readFileSync('/input/'+f,'utf8').split('\\n');\nif(lines.at(-1)==='')lines.pop();\nconst seen=new Set(),out=[];\nfor(const line of lines)if(!seen.has(line)){seen.add(line);out.push(line)}\nwriteFileSync('/output/'+f.replace(/\\.in$/,'.out'),out.length?out.join('\\n')+'\\n':'');";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || process.env.ENTRY_OUT || '/output';

function writeEntry(dir: string): string {
  mkdirSync(dir, { recursive: true });
  const target = join(dir, 'entry.txt');
  writeFileSync(target, entry + '\n', { encoding: 'utf8', mode: 0o644 });
  return target;
}

const written = writeEntry(outDir);
const readBack = readFileSync(written, 'utf8');
if (readBack !== entry + '\n') {
  throw new Error('entry read-back mismatch');
}
if (entry.trim().length === 0) {
  throw new Error('entry must not be blank');
}
console.log('wrote ' + written + ' (' + entry.length + ' chars)');
