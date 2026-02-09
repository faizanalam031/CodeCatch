const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const code = `import java.util.Scanner;

public class SumTwoNumbers {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        int a = sc.nextInt();
        int b = sc.nextInt();

        int sum = a + b;

        System.out.println(sum)

        sc.close();
    }
}
`;

const m = code.match(/public\s+class\s+([A-Za-z_]\w*)/);
const className = m ? m[1] : `Main${Date.now()}`;
const tmpDir = os.tmpdir();
const tmpFile = path.join(tmpDir, `${className}.java`);
fs.writeFileSync(tmpFile, code, 'utf8');

const res = spawnSync('javac', [tmpFile], { encoding: 'utf8' });
const stderr = res.stderr || res.stdout || '';

console.log('=== Java Snippet ===');
console.log(code);
console.log('\n=== javac output ===');
if (!stderr) {
  console.log('No errors (javac exited with code', res.status, ')');
} else {
  const lines = stderr.split('\n').filter(Boolean);
  lines.forEach(l => console.log(l));

  // Try to extract line number and message
  const matches = lines.map(line => {
    // javac messages: /path/File.java:line: error: message
    const m = line.match(/:(\d+):\s*(error|warning):?\s*(.*)/i);
    if (m) return { raw: line, line: Number(m[1]), msg: m[3] };
    return { raw: line };
  }).filter(Boolean);

  if (matches.length > 0) {
    console.log('\nDetected issues:');
    matches.forEach(x => {
      if (x.line) console.log(`- Line ${x.line}: ${x.msg}`);
      else console.log(`- ${x.raw}`);
    });
  }

  // Auto-fix missing semicolons
  let fixedCode = code;
  const lineErrorMap = new Map();
  lines.forEach(line => {
    const match = line.match(/:(\d+):\s*(error|warning):\s*(.*)/i);
    if (match) {
      const lineNum = Number(match[1]);
      const msg = match[3];
      lineErrorMap.set(lineNum, msg);
    }
  });

  if (lineErrorMap.size > 0) {
    const codeLines = fixedCode.split(/\r?\n/);
    lineErrorMap.forEach((msg, lineNum) => {
      if (msg.includes("';' expected") && lineNum > 0 && lineNum <= codeLines.length) {
        const lineIdx = lineNum - 1;
        const line = codeLines[lineIdx];
        if (line && !line.trim().endsWith(';') && !line.trim().endsWith('{') && !line.trim().endsWith('}')) {
          codeLines[lineIdx] = line + ';';
        }
      }
    });
    fixedCode = codeLines.join('\n');
  }

  console.log('\n=== Fixed Code ===');
  console.log(fixedCode);
}

// cleanup
try { fs.unlinkSync(tmpFile); } catch (e) {}
try { fs.unlinkSync(path.join(tmpDir, `${className}.class`)); } catch (e) {}

console.log('\nDemo complete.');
