// Pure password logic — no DOM access, so it can be unit tested in Node.
//
// Security notes:
// - Randomness comes from crypto.getRandomValues (CSPRNG), never Math.random,
//   which is predictable and must not be used for passwords.
// - Index selection uses rejection sampling so every character in the pool
//   is equally likely (no modulo bias).

(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.PasswordLogic = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const SETS = {
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    digits: "0123456789",
    symbols: "!@#$%^&*()-_=+[]{};:,.<>?",
  };

  // Characters that look alike in many fonts (l/1/I, O/0, etc.).
  const AMBIGUOUS = "Il1O0o|`'\"";

  const MIN_LENGTH = 8;
  const MAX_LENGTH = 64;

  function selectedSets(options) {
    const names = Object.keys(SETS).filter((name) => options[name]);
    return names.map((name) => {
      let chars = SETS[name];
      if (options.excludeAmbiguous) {
        chars = [...chars].filter((c) => !AMBIGUOUS.includes(c)).join("");
      }
      return chars;
    });
  }

  function validateOptions(options) {
    const sets = selectedSets(options);
    if (sets.length === 0) {
      return "Select at least one character type.";
    }
    if (!Number.isInteger(options.length)) {
      return "Length must be a whole number.";
    }
    if (options.length < MIN_LENGTH || options.length > MAX_LENGTH) {
      return `Length must be between ${MIN_LENGTH} and ${MAX_LENGTH}.`;
    }
    if (options.length < sets.length) {
      return "Length is too short to include every selected character type.";
    }
    return null;
  }

  // Default random source: returns an integer in [0, max) using the
  // platform CSPRNG with rejection sampling to avoid modulo bias.
  function secureRandomInt(max) {
    if (max <= 0) throw new Error("max must be positive");
    const limit = Math.floor(256 / max) * max; // largest multiple of max <= 256
    const byte = new Uint8Array(1);
    let value;
    do {
      crypto.getRandomValues(byte);
      value = byte[0];
    } while (value >= limit);
    return value % max;
  }

  /**
   * Generate a password.
   * Guarantees at least one character from every selected set, then fills
   * the rest from the combined pool and shuffles so the guaranteed
   * characters are not stuck at the front.
   * `randomInt(max)` is injectable for deterministic tests.
   */
  function generatePassword(options, randomInt = secureRandomInt) {
    const error = validateOptions(options);
    if (error) throw new Error(error);

    const sets = selectedSets(options);
    const pool = sets.join("");
    const chars = sets.map((set) => set[randomInt(set.length)]);
    while (chars.length < options.length) {
      chars.push(pool[randomInt(pool.length)]);
    }
    // Fisher-Yates shuffle with the same random source.
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join("");
  }

  // Entropy estimate: length * log2(pool size). This assumes uniform
  // random selection, which generatePassword provides.
  function entropyBits(options) {
    const poolSize = selectedSets(options).join("").length;
    if (poolSize === 0) return 0;
    return Math.round(options.length * Math.log2(poolSize));
  }

  function strengthLabel(bits) {
    if (bits < 40) return "Weak";
    if (bits < 60) return "Fair";
    if (bits < 80) return "Strong";
    return "Very strong";
  }

  return {
    SETS,
    AMBIGUOUS,
    MIN_LENGTH,
    MAX_LENGTH,
    selectedSets,
    validateOptions,
    generatePassword,
    entropyBits,
    strengthLabel,
  };
});
