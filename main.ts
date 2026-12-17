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

function validateEntry(text: string): void {
  if (text.trim().length === 0) {
    throw new Error('entry must not be blank');
  }
  if (text.length > 1000) {
    throw new Error('entry exceeds the 1000 character gate: ' + text.length);
  }
  if (!text.includes('new Set')) {
    throw new Error('dedupe program must use a Set for exact-line lookup');
  }
  if (!text.includes("endsWith('.in')")) {
    throw new Error('dedupe program must find the .in input file');
  }
  const lines = text.split('\n');
  if (lines.length < 5) {
    throw new Error('dedupe program looks truncated');
  }
}

function describeEntry(text: string): string {
  const programLines = text.split('\n').length;
  const usesExactLines = text.includes('seen.has(line)');
  const keepsFirst = text.includes('out.push(line)');
  return programLines + ' program lines, exact=' + usesExactLines + ', first=' + keepsFirst;
}

validateEntry(entry);
console.log('entry check: ' + describeEntry(entry));
const written = writeEntry(outDir);
const readBack = readFileSync(written, 'utf8');
if (readBack !== entry + '\n') {
  throw new Error('entry read-back mismatch');
}
console.log('wrote ' + written + ' (' + entry.length + ' chars, gate 1000)');
