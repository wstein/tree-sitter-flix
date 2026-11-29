# Flix 0.81 local candidate gate

The published 0.80 gate remains mandatory and unchanged. The 0.81 data and
runner are local development artifacts, not a published release. Their exact
SHA-256 digests and source commit are recorded in `candidate-081.json`; changing
them requires a new measurement and review.

Set `FLIX_SPEC`, `FLIX_SPEC_DATA`, `FLIX_SPEC_RUNNER`, and `FLIX_SPEC_VERSION`
to the published 0.80 artifacts as described in `FLIX-080.md`. Set
`FLIX_SPEC_081`, `FLIX_SPEC_081_DATA`, and `FLIX_SPEC_081_RUNNER` to the local
0.81 extraction, data JAR, and runner JAR. Then run:

```sh
npm run conformance:081-draft
```

This runs the 0.80 full and historical gates first. It verifies the local
candidate digests and the extraction bytes, projects all 172 fixtures, runs the
candidate runner, and checks its report pin, fixture revision, coverage, source
invariants, depth floors and divergence identities. The existing 0.80 identities
and exactly the eleven additions in `accepted-081-added.json` were approved by
the owner for three invalid fixtures. The enum shorthand with a body produces a
native `ERROR` around `case_body`, retaining rejection for Tree-sitter consumers.
Unexpected or replaced identities fail the gate.

Diagnostic comparison is partial. Token accounting and token positions are not
applicable to the projection, so source losslessness has not been measured.
This local candidate gate is not a published artifact or a release qualification.
