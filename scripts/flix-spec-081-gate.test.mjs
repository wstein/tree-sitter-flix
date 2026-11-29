import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {validate081} from './flix-spec-081-gate.mjs';

const approved = 'declarations__enum-shorthand-with-body.json|fixtures/negative/declarations__enum-shorthand-with-body.flix.Root[0].Decl.Enum[1]|kind';
const makeLane = (expected, divergences = [], depth = 95) => ({fixturesExpected: expected, fixturesCompared: expected,
  fixturesMissing: [], divergences, divergenceCount: divergences.length, divergencesListed: divergences.length,
  nodesExpected: 100, nodesCompared: depth, depthPercent: depth});
const divergence = (fixture, path, reason) => ({fixture, path, reason});
const permitted = divergence(...approved.split('|'));
const historical = {lanes: {oracle_conformance: [], recovery_conformance: [], diagnostic_conformance: []}};
const report = () => ({schemaVersion: 9, provenance: {pinCommit: 'f204e53fb337d3e2266eab7fefdcfd50e1eebe21',
  fixtureRevision: 'f2bbe194d7c2a09e2f6d16cba3a66040ef6d2b081deb5a8b3bdac2d72396411f'}, lanes: {
  oracle_conformance: makeLane(172), recovery_conformance: makeLane(34, [permitted], 78),
  diagnostic_conformance: makeLane(172), source_invariants: {verdict: 'pass'},
}});

test('only historic identities and the approved enum recovery identity pass', () => {
  assert.deepEqual(validate081(report(), historical), []);
  const changed = report();
  changed.lanes.recovery_conformance.divergences.push(divergence('other.json', 'Root[0]', 'kind'));
  changed.lanes.recovery_conformance.divergenceCount++; changed.lanes.recovery_conformance.divergencesListed++;
  assert.deepEqual(validate081(changed, historical), ['recovery_conformance: unexpected other.json|Root[0]|kind']);
});

test('missing coverage, provenance, invariant and depth fail closed', () => {
  for (const mutate of [r => r.lanes.oracle_conformance.fixturesCompared--,
    r => r.provenance.fixtureRevision = 'wrong', r => r.lanes.source_invariants.verdict = 'fail',
    r => {
      r.lanes.recovery_conformance.depthPercent = 77;
      r.lanes.recovery_conformance.nodesCompared = 77;
    }, r => r.lanes.oracle_conformance.divergenceCount++]) {
    const r = report(); mutate(r); assert.ok(validate081(r, historical).length);
  }
});

test('the approved 0.81 identities pass, but an equal-count replacement fails', () => {
  const r = report();
  const effect = 'fixtures/negative/declarations__effectful-operation.flix.Root[0]';
  const binary = 'fixtures/negative/expressions__missing-binary-operator.flix.Root[0].Decl.Def[3]';
  const newStructure = [
    divergence('declarations__effectful-operation.json', effect, 'arity'),
    divergence('declarations__effectful-operation.json', `${effect}.Decl.Effect[1]`, 'arity'),
    divergence('expressions__missing-binary-operator.json', binary, 'arity'),
    divergence('expressions__missing-binary-operator.json', `${binary}.Expr.Block[0]`, 'kind'),
  ];
  const enumPath = 'fixtures/negative/declarations__enum-shorthand-with-body.flix.Root[0]';
  const recovery = [...newStructure,
    divergence('declarations__enum-shorthand-with-body.json', enumPath, 'arity'),
    divergence('declarations__enum-shorthand-with-body.json', `${enumPath}.Decl.Enum[2]`, 'kind')];
  for (const [name, extra] of [['oracle_conformance', newStructure], ['recovery_conformance', recovery]]) {
    const lane = r.lanes[name]; lane.divergences.push(...extra);
    lane.divergenceCount = lane.divergencesListed = lane.divergences.length;
  }
  assert.deepEqual(validate081(r, historical), []);
  const stored = JSON.parse(readFileSync(new URL('../conformance/accepted-081-added.json', import.meta.url), 'utf8'));
  const identities = ds => ds.map(d => `${d.fixture}|${d.path}|${d.reason}`).sort();
  assert.deepEqual(stored.lanes.oracle_conformance.slice().sort(), identities(newStructure));
  assert.deepEqual(stored.lanes.recovery_conformance.slice().sort(), identities([...recovery, permitted]));
  assert.deepEqual(stored.lanes.diagnostic_conformance, []);
  r.lanes.oracle_conformance.divergences[0] = divergence('replacement.json', 'Root[0]', 'kind');
  assert.deepEqual(validate081(r, historical), ['oracle_conformance: unexpected replacement.json|Root[0]|kind']);
});

test('draft execution stops when either historic or candidate work fails', async () => {
  const {executeDraft} = await import('./flix-spec-081-gate.mjs');
  const calls = [];
  assert.throws(() => executeDraft({historic: () => {
    calls.push('historic');
    throw Error('failed');
  },
  candidate: () => calls.push('candidate')}));
  assert.deepEqual(calls, ['historic']);
  assert.throws(() => executeDraft({historic: () => calls.push('historic'), candidate: () => {
    throw Error('failed');
  }}));
});

test('candidate runner bytes must match the pinned digest', async () => {
  const {verifyRunner} = await import('./flix-spec-081-gate.mjs');
  const digest = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
  assert.doesNotThrow(() => verifyRunner(Buffer.from('abc'), digest));
  assert.throws(() => verifyRunner(Buffer.from('abd'), digest), /runner SHA-256 mismatch/);
});

test('retired 0.80 diagnostic and impossible depth are rejected', () => {
  const r = report();
  const retired = 'operator-error.json|fixtures/negative/operator-error.flix|accept-reject';
  const old = structuredClone(historical); old.lanes.diagnostic_conformance.push(retired);
  r.lanes.diagnostic_conformance.divergences.push(divergence(...retired.split('|')));
  r.lanes.diagnostic_conformance.divergenceCount++;
  r.lanes.diagnostic_conformance.divergencesListed++;
  assert.ok(validate081(r, old).some(x => x.includes(`unexpected ${retired}`)));
  const impossible = report(); impossible.lanes.oracle_conformance.nodesCompared = 104;
  impossible.lanes.oracle_conformance.depthPercent = 104;
  assert.ok(validate081(impossible, old).includes('oracle_conformance: depth'));
});
