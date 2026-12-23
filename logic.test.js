// Run with: node logic.test.js
const assert = require("node:assert");
const {
  generatePassword,
  validateOptions,
  entropyBits,
  strengthLabel,
  AMBIGUOUS,
} = require("./logic.js");

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log("ok -", name);
}

const all = { length: 16, lowercase: true, uppercase: true, digits: true, symbols: true };

test("generates the requested length", () => {
  assert.strictEqual(generatePassword(all).length, 16);
  assert.strictEqual(generatePassword({ ...all, length: 8 }).length, 8);
  assert.strictEqual(generatePassword({ ...all, length: 64 }).length, 64);
});

test("includes at least one character from every selected set", () => {
  for (let i = 0; i < 200; i++) {
    const pw = generatePassword({ ...all, length: 8 });
    assert.match(pw, /[a-z]/);
    assert.match(pw, /[A-Z]/);
    assert.match(pw, /[0-9]/);
    assert.match(pw, /[^a-zA-Z0-9]/);
  }
});

test("only uses selected sets", () => {
  const pw = generatePassword({ length: 32, lowercase: true, digits: true });
  assert.match(pw, /^[a-z0-9]+$/);
});

test("excludeAmbiguous removes look-alike characters", () => {
  for (let i = 0; i < 100; i++) {
    const pw = generatePassword({ ...all, length: 40, excludeAmbiguous: true });
    for (const c of pw) assert.ok(!AMBIGUOUS.includes(c), `ambiguous char ${c} in ${pw}`);
  }
});

test("rejects invalid options", () => {
  assert.match(validateOptions({ length: 16 }), /at least one/);
  assert.match(validateOptions({ ...all, length: 4 }), /between 8 and 64/);
  assert.match(validateOptions({ ...all, length: 100 }), /between 8 and 64/);
  assert.strictEqual(validateOptions(all), null);
  assert.throws(() => generatePassword({ length: 16 }), /at least one/);
});

test("entropy grows with length and pool size", () => {
  const short = entropyBits({ ...all, length: 8 });
  const long = entropyBits({ ...all, length: 20 });
  const digitsOnly = entropyBits({ length: 20, digits: true });
  assert.ok(long > short);
  assert.ok(long > digitsOnly);
  // 16 chars from an 88-char pool is about 103 bits.
  assert.ok(Math.abs(entropyBits(all) - 103) <= 2);
});

test("strength labels follow entropy thresholds", () => {
  assert.strictEqual(strengthLabel(30), "Weak");
  assert.strictEqual(strengthLabel(50), "Fair");
  assert.strictEqual(strengthLabel(70), "Strong");
  assert.strictEqual(strengthLabel(100), "Very strong");
});

test("is deterministic with an injected random source", () => {
  const zero = () => 0;
  const a = generatePassword(all, zero);
  const b = generatePassword(all, zero);
  assert.strictEqual(a, b);
  assert.strictEqual(a.length, 16);
});

test("two real passwords are almost never identical", () => {
  const seen = new Set();
  for (let i = 0; i < 100; i++) seen.add(generatePassword(all));
  assert.strictEqual(seen.size, 100);
});

console.log(`\n${passed} tests passed`);
