import assert from 'node:assert/strict';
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
