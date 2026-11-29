# Flix 0.81 report validation draft

The published 0.80 gate remains mandatory and unchanged. The local 0.81
runner and data are development artifacts, not a published release. After
projecting all 172 fixtures and producing a schema-9 report, run:

```sh
node scripts/flix-spec-081-gate.mjs REPORT conformance/accepted-080.json
```

The validator checks the report pin, fixture revision, coverage, source
invariants, depth floors and divergence identities. It allows the existing
0.80 identities and the eleven identities in `accepted-081-added.json`,
which the owner approved for three invalid 0.81 fixtures. The enum shorthand
with a body produces a native `ERROR` around `case_body`: this retains rejection
for Tree-sitter consumers, at the cost of a recovery difference.

The validator does not run or verify the runner, data artifact, fixture
projection, or the 0.80 gate; it is not yet an integrated conformance gate.
Diagnostic comparison is partial. Token accounting and token positions are not
applicable to the current projection, so source losslessness has not been measured.
