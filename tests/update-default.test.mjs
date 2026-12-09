import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

test("Renovate tracks the exact CLI default and both README references", () => {
  const action = read("action.yml");
  const version = action.match(/^    default: "([0-9]+\.[0-9]+\.[0-9]+)"$/m)?.[1];
  assert.ok(version, "The action must default to an exact stable CLI version");

  const config = JSON.parse(read(".github/renovate.json"));
  const manager = config.customManagers.find(({ datasourceTemplate }) =>
    datasourceTemplate === "custom.diplodocus"
  );
  const trackedVersions = (source) => manager.matchStrings.flatMap((pattern) =>
    Array.from(source.matchAll(new RegExp(pattern, "g")), (match) => match.groups.currentValue)
  );

  assert.deepEqual(trackedVersions(action), [version]);
  assert.deepEqual(trackedVersions(read("README.md")), [version, version]);
});
