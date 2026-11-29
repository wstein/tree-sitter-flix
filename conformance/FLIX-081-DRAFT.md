# Flix 0.81 report validation draft

The 0.80 published gate remains mandatory and unchanged. The local 0.81
runner and data are development artifacts, not a published release. After
projecting all 172 fixtures and producing a schema-9 report, run:

```sh
node scripts/flix-spec-081-gate.mjs REPORT conformance/accepted-080.json
```

This validates the report pin, fixture revision, coverage, source invariants,
depth floors, and divergence identities. It allows the existing 0.80
identities and exactly one additional recovery identity: in
`declarations__enum-shorthand-with-body`, the reference expects `CaseBody`
at `Root[0].Decl.Enum[1]`, while the native parser emits `ErrorTree` around
that case body. The owner approved that identity. The native error preserves
rejection for Tree-sitter consumers.

The current report fails this draft validator with four structural and six
recovery identities not yet approved. The validator does not run or verify the
runner, data artifact, fixture projection, or the 0.80 gate; it is not yet an
integrated conformance gate. Diagnostic comparison is partial. Token accounting
and token positions are not applicable to the current projection, so source
losslessness has not been measured.
