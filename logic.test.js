import test from "node:test";
import assert from "node:assert/strict";

import { diagnose } from "./logic.js";

test("高機密な業務は人間専用と判定する", () => {
  const result = diagnose({
    frequency: "daily",
    minutes: "over60",
    reversibility: "easy",
    confidentiality: "high",
  });

  assert.equal(result.label, "人間専用");
  assert.match(result.reason, /機密/);
  assert.ok(result.stopConditions.length >= 2);
  assert.equal(result.plan.length, 7);
});

test("戻せない業務は頻度や時間に関係なく人間専用と判定する", () => {
  const result = diagnose({
    frequency: "daily",
    minutes: "over60",
    reversibility: "impossible",
    confidentiality: "low",
  });

  assert.equal(result.label, "人間専用");
  assert.match(result.reason, /元に戻せない/);
  assert.equal(result.plan.length, 7);
});

test("低頻度で短時間の業務は今は手作業と判定する", () => {
  const result = diagnose({
    frequency: "monthly",
    minutes: "under10",
    reversibility: "easy",
    confidentiality: "low",
  });

  assert.equal(result.label, "今は手作業");
  assert.match(result.reason, /効果/);
  assert.ok(result.stopConditions.length >= 2);
  assert.equal(result.plan.length, 7);
});

test("安全で繰り返しがある業務は7日実験と判定する", () => {
  const result = diagnose({
    frequency: "weekly",
    minutes: "30to60",
    reversibility: "easy",
    confidentiality: "low",
  });

  assert.equal(result.label, "7日実験");
  assert.match(result.reason, /小さく試せ/);
  assert.ok(result.humanDecision.length > 0);
  assert.ok(result.stopConditions.length >= 3);
  assert.equal(result.plan.length, 7);
});

test("未知の入力値を受け付けない", () => {
  assert.throws(
    () =>
      diagnose({
        frequency: "always",
        minutes: "under10",
        reversibility: "easy",
        confidentiality: "low",
      }),
    /frequency/,
  );
});
