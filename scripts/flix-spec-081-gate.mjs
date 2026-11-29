#!/usr/bin/env node
// Draft validator for a snapshot 0.81 measurement. The published 0.80 gate remains mandatory.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const lanes = ['oracle_conformance', 'recovery_conformance', 'diagnostic_conformance'];
const approved = JSON.parse(readFileSync(new URL('../conformance/accepted-081-added.json', import.meta.url), 'utf8'));

/**
 * Validate a snapshot 0.81 report without accepting newly observed identities.
 *
 * @param {*} report - Runner report.
 * @param {*} historical - The owner-approved 0.80 identity set.
 * @returns {string[]} Failures, including each unexpected divergence.
 */
export function validate081(report, historical) {
  const errors = [];
  if (report?.schemaVersion !== 9 || report.provenance?.pinCommit !== 'f204e53fb337d3e2266eab7fefdcfd50e1eebe21' ||
      report.provenance?.fixtureRevision !== 'f2bbe194d7c2a09e2f6d16cba3a66040ef6d2b081deb5a8b3bdac2d72396411f') errors.push('report provenance');
  if (report?.lanes?.source_invariants?.verdict !== 'pass') errors.push('source invariants');
  for (const name of lanes) {
    const lane = report?.lanes?.[name];
    const expected = name === 'recovery_conformance' ? 34 : 172;
    if (!lane || lane.fixturesExpected !== expected || lane.fixturesCompared !== expected ||
        !Array.isArray(lane.fixturesMissing) || lane.fixturesMissing.length || !Array.isArray(lane.divergences) ||
        lane.divergenceCount !== lane.divergences.length || lane.divergencesListed !== lane.divergences.length ||
        !Array.isArray(historical?.lanes?.[name])) {
      errors.push(`${name}: coverage or identities`); continue;
    }
    if (name !== 'diagnostic_conformance') {
      const floor = name === 'oracle_conformance' ? 95 : 78;
      if (!Number.isInteger(lane.nodesExpected) || lane.nodesExpected <= 0 || !Number.isInteger(lane.nodesCompared) ||
          lane.nodesCompared < 0 || lane.nodesCompared > lane.nodesExpected ||
          Math.round(100 * lane.nodesCompared / lane.nodesExpected) !== lane.depthPercent || lane.depthPercent < floor) errors.push(`${name}: depth`);
    }
    const accepted = new Set(historical.lanes[name]);
    for (const id of approved.lanes[name]) accepted.add(id);
    if (name === 'diagnostic_conformance') accepted.delete('operator-error.json|fixtures/negative/operator-error.flix|accept-reject');
    const seen = new Set();
    for (const d of lane.divergences) {
      const id = `${d.fixture}|${d.path}|${d.reason}`;
      if (seen.has(id)) errors.push(`${name}: duplicate ${id}`);
      seen.add(id);
      if (!accepted.has(id)) errors.push(`${name}: unexpected ${id}`);
    }
  }
  return errors;
}

/**
 * Require the historic gate before the candidate measurement.
 *
 * @param {*} steps - Historic and candidate callbacks.
 * @returns {void}
 */
export function executeDraft({historic, candidate}) {
  historic();
  candidate();
}

/**
 * Check candidate runner bytes against their timestamped snapshot pin.
 *
 * @param {Buffer} bytes - Runner bytes.
 * @param {string} digest - Expected SHA-256.
 * @returns {void}
 */
export function verifyRunner(bytes, digest) {
  if (createHash('sha256').update(bytes).digest('hex') !== digest) throw Error('candidate runner SHA-256 mismatch');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [reportPath, historicalPath] = process.argv.slice(2);
  try {
    if (!reportPath || !historicalPath) throw Error('usage: flix-spec-081-gate.mjs REPORT ACCEPTED-080');
    const errors = validate081(JSON.parse(readFileSync(reportPath, 'utf8')), JSON.parse(readFileSync(historicalPath, 'utf8')));
    for (const error of errors) console.error(error);
    if (errors.length) process.exitCode = 1;
    else console.log('0.81 report identities accepted; published 0.80 gate is still required');
  } catch (error) {
    console.error(`0.81 gate: ${error.message}`); process.exitCode = 2;
  }
}
