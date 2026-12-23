// UI wiring only — all password logic lives in logic.js.
(function () {
  "use strict";
  const { generatePassword, validateOptions, entropyBits, strengthLabel } =
    window.PasswordLogic;

  const $ = (id) => document.getElementById(id);
  const output = $("output");
  const copyBtn = $("copy");
  const errorBox = $("error");
  const lengthRange = $("length");
  const lengthNumber = $("length-number");
  let currentPassword = "";

  function readOptions() {
    return {
      length: Number(lengthNumber.value),
      lowercase: $("lowercase").checked,
      uppercase: $("uppercase").checked,
      digits: $("digits").checked,
      symbols: $("symbols").checked,
      excludeAmbiguous: $("excludeAmbiguous").checked,
    };
  }

  function showStrength(options) {
    const bits = entropyBits(options);
    $("strength-label").textContent = strengthLabel(bits);
    $("entropy").textContent = `· ~${bits} bits of entropy`;
    // 128 bits fills the bar; beyond that it stays full.
    $("strength-bar").style.width = Math.min(100, (bits / 128) * 100) + "%";
  }

  function generate() {
    const options = readOptions();
    const error = validateOptions(options);
    if (error) {
      errorBox.textContent = error;
      errorBox.hidden = false;
      return;
    }
    errorBox.hidden = true;
    currentPassword = generatePassword(options);
    output.textContent = currentPassword;
    copyBtn.disabled = false;
    copyBtn.textContent = "Copy";
    showStrength(options);
  }

  // Keep the slider and number box in sync, then regenerate so the
  // strength meter always matches what is on screen.
  lengthRange.addEventListener("input", () => {
    lengthNumber.value = lengthRange.value;
    generate();
  });
  lengthNumber.addEventListener("change", () => {
    lengthRange.value = lengthNumber.value;
    generate();
  });
  for (const id of ["lowercase", "uppercase", "digits", "symbols", "excludeAmbiguous"]) {
    $(id).addEventListener("change", generate);
  }
  $("generate").addEventListener("click", generate);

  copyBtn.addEventListener("click", async () => {
    if (!currentPassword) return;
    try {
      await navigator.clipboard.writeText(currentPassword);
      copyBtn.textContent = "Copied";
    } catch {
      // Clipboard can be blocked (permissions / insecure context).
      copyBtn.textContent = "Copy failed";
    }
    setTimeout(() => (copyBtn.textContent = "Copy"), 2000);
  });

  generate();
})();
