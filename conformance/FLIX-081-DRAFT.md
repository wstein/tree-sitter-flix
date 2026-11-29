# Flix 0.81 snapshot candidate gate

The published 0.80 gate remains mandatory and unchanged. The 0.81 data and runner are the published timestamped snapshot
`0.81.0-20261129.204855-1`, not a stable release. Exact SHA-256 digests and the
source commit are recorded in `candidate-081.json`; changing them requires a
new measurement and review. Download from `https://wstein.github.io/flix-spec/maven/io/github/wstein/`:

- `flix-spec/0.81.0-SNAPSHOT/flix-spec-0.81.0-20261129.204855-1.jar`
- `flix-spec-runner/0.81.0-SNAPSHOT/flix-spec-runner-0.81.0-20261129.204855-1.jar`

Set `FLIX_SPEC`, `FLIX_SPEC_DATA`, `FLIX_SPEC_RUNNER`, and `FLIX_SPEC_VERSION`
to the published 0.80 artifacts as described in `FLIX-080.md`. Set
`FLIX_SPEC_081`, `FLIX_SPEC_081_DATA`, and `FLIX_SPEC_081_RUNNER` to the snapshot
0.81 extraction, data JAR, and runner JAR. Extract the verified data JAR into
a separate directory with `jar xf /absolute/path/to/data.jar`. Then run:

```sh
FLIX_SPEC=/absolute/080-data \
FLIX_SPEC_DATA=/absolute/flix-spec-0.80.0-20261115.222714-1.jar \
FLIX_SPEC_RUNNER=/absolute/flix-spec-runner-0.80.0-20261115.222714-1.jar \
FLIX_SPEC_VERSION=0.80.0-20261115.222714-1 \
FLIX_SPEC_081=/absolute/081-data \
FLIX_SPEC_081_DATA=/absolute/flix-spec-0.81.0-20261129.204855-1.jar \
FLIX_SPEC_081_RUNNER=/absolute/flix-spec-runner-0.81.0-20261129.204855-1.jar \
node scripts/flix-spec-081-draft.mjs
```

This runs the 0.80 full and historical gates first. It verifies the snapshot
candidate digests and the extraction bytes, projects all 172 fixtures, runs the
candidate runner, and checks its report pin, fixture revision, coverage, source
invariants, depth floors and divergence identities. The existing 0.80 identities
and exactly the eleven additions in `accepted-081-added.json` were approved by
the owner for three invalid fixtures. The enum shorthand with a body produces a
native `ERROR` around `case_body`, retaining rejection for Tree-sitter consumers.
Unexpected or replaced identities fail the gate.

Diagnostic comparison is partial. Token accounting and token positions are not
applicable to the projection, so source losslessness has not been measured.
This snapshot gate is not a stable release qualification.
