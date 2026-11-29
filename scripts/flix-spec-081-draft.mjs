#!/usr/bin/env node
// Timestamped snapshot only; this does not qualify or publish a stable release.
import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {runWithData} from './flix-spec-conformance.mjs';
import {withVerifiedData} from './flix-spec-data.mjs';
import {executeDraft, validate081, verifyRunner} from './flix-spec-081-gate.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const candidate = read(join(root, 'conformance/candidate-081.json'));
const baseline = read(join(root, 'conformance/baseline-080.json'));
const accepted = read(join(root, 'conformance/accepted-080.json'));
const data = process.env.FLIX_SPEC_081_DATA;
const spec = process.env.FLIX_SPEC_081;
const runner = process.env.FLIX_SPEC_081_RUNNER;

try {
  if (!data || !spec || !runner) throw Error('set FLIX_SPEC_081, FLIX_SPEC_081_DATA and FLIX_SPEC_081_RUNNER');
  const runnerBytes = readFileSync(runner);
  verifyRunner(runnerBytes, candidate.runnerSha256);
  const temp = mkdtempSync(join(tmpdir(), 'tree-sitter-081-draft-'));
  try {
    const verifiedRunner = join(temp, 'runner.jar');
    writeFileSync(verifiedRunner, runnerBytes, {mode: 0o600});
    executeDraft({
      historic: () => execFileSync(process.execPath, [join(root, 'scripts/flix-spec-conformance.mjs')], {cwd: root, stdio: 'inherit'}),
      candidate: () => withVerifiedData(spec, data, candidate.dataSha256, verified => {
        const actual = join(temp, 'actual');
        if (runWithData({specDir: verified, outDir: actual, compare: false, remeasure: true, baseline}) !== 0) throw Error('candidate projection failed');
        const report = join(temp, 'report.json');
        execFileSync('java', ['-jar', verifiedRunner, '--spec-root', verified, '--source-root', verified,
          '--actual', actual, '--map', join(root, 'conformance/projection-map.json'), '--report', report,
          '--baseline', '46', '--recovery-baseline', '39', '--diagnostic-baseline', '0',
          '--depth-floor', '95', '--recovery-depth-floor', '78'], {cwd: root, stdio: 'inherit'});
        const errors = validate081(read(report), accepted);
        if (errors.length) throw Error(errors.join('\n'));
      }),
    });
    console.log('0.80 published gate and 0.81 snapshot candidate passed');
  } finally {
    rmSync(temp, {recursive: true, force: true});
  }
} catch (error) {
  console.error(`0.81 draft: ${error.message}`); process.exitCode = 1;
}
