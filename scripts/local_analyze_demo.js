const ts = require('typescript');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

function analyzeJsTs(code) {
  // Simple bracket check first
  const bracketErrors = genericBracketCheck(code);
  if (bracketErrors.length > 0) return { status: 'fixed', errors: bracketErrors, fixed_code: code };

  const sourceFile = ts.createSourceFile('file.js', code, ts.ScriptTarget.ESNext, true);
  const syntactic = ts.getSyntacticDiagnostics ? ts.getSyntacticDiagnostics(sourceFile) : [];
  if (!syntactic || syntactic.length === 0) {
    return { status: 'correct', errors: [], fixed_code: code };
  }
  const errors = syntactic.map(d => {
    const msg = ts.flattenDiagnosticMessageText(d.messageText, '\n');
    const { line, character } = d.file ? d.file.getLineAndCharacterOfPosition(d.start || 0) : { line: 0, character: 0 };
    return `Line ${line + 1}, Col ${character + 1}: ${msg}`;
  });
  return { status: 'fixed', errors, fixed_code: code };
}

function genericBracketCheck(code) {
  const stack = [];
  const pairs = { '(': ')', '{': '}', '[': ']' };
  const opening = Object.keys(pairs);
  const closing = Object.values(pairs);
  const errors = [];
  const lines = code.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (opening.includes(ch)) stack.push({ ch, line: i + 1, col: j + 1 });
      else if (closing.includes(ch)) {
        if (stack.length === 0) errors.push(`Unmatched closing '${ch}' at line ${i + 1}, col ${j + 1}`);
        else {
          const last = stack.pop();
          if (pairs[last.ch] !== ch) errors.push(`Mismatched '${last.ch}' (line ${last.line}) and '${ch}' (line ${i + 1})`);
        }
      }
    }
  }
  while (stack.length > 0) {
    const last = stack.pop();
    errors.push(`Unclosed '${last.ch}' from line ${last.line}, col ${last.col}`);
  }
  return errors;
}

function analyzePython(code) {
  try {
    const tmpFile = path.join(os.tmpdir(), `demo_py_${Date.now()}.py`);
    fs.writeFileSync(tmpFile, code, 'utf8');
    const res = spawnSync('python', ['-m', 'py_compile', tmpFile], { encoding: 'utf8' });
    fs.unlinkSync(tmpFile);
    if (res.status === 0) return { status: 'correct', errors: [], fixed_code: code };
    const stderr = res.stderr || res.stdout || '';
    return { status: 'fixed', errors: stderr.split('\n').filter(Boolean), fixed_code: code };
  } catch (err) {
    return { status: 'unknown', errors: ['python not available or error running python'], fixed_code: code };
  }
}

// Example JS with syntax error
const jsBad = `function foo() { console.log('hi') // missing closing brace`;
const jsGood = `function foo() { console.log('hi'); }`;

console.log('=== JS Bad ===');
console.log(JSON.stringify(analyzeJsTs(jsBad), null, 2));
console.log('\n=== JS Good ===');
console.log(JSON.stringify(analyzeJsTs(jsGood), null, 2));

// Example Python with syntax error (if python available)
const pyBad = `def foo():\n    print('hi'\n`;
const pyGood = `def foo():\n    print('hi')\n`;

console.log('\n=== PY Bad ===');
console.log(JSON.stringify(analyzePython(pyBad), null, 2));
console.log('\n=== PY Good ===');
console.log(JSON.stringify(analyzePython(pyGood), null, 2));

console.log('\nDemo complete.');
