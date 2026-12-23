# Password Generator

A small browser tool that generates strong passwords **locally** — nothing is
stored, logged, or sent anywhere.

**Live demo:** https://sohaib3294.github.io/password-generator/

## Why this version exists

The first version used `Math.random()`. That is fine for games, but
`Math.random()` is predictable, so it must never be used for passwords.
This version uses the Web Crypto API (`crypto.getRandomValues`), the same
cryptographically secure random source browsers use for keys and tokens.

## Features

- **Secure randomness** — `crypto.getRandomValues` with rejection sampling,
  so every character in the pool is equally likely (no modulo bias)
- **Guaranteed character mix** — at least one character from every selected
  set (lowercase, uppercase, digits, symbols), shuffled so the guaranteed
  characters are not stuck at the front
- **Length 8–64** with a slider and number input kept in sync
- **Exclude look-alikes** — optionally remove `l 1 I O 0` and similar
  characters that are easy to misread when typing a password by hand
- **Strength meter** — entropy estimate in bits (`length × log2(pool size)`)
  with a Weak / Fair / Strong / Very strong label
- **Copy to clipboard** with feedback, and a clear message if the clipboard
  is blocked
- **Validation** — friendly errors instead of silently generating a weak
  password (for example when no character type is selected)
- Accessible labels, keyboard focus states, and reduced-motion support

## Tech stack

- Vanilla HTML, CSS, and JavaScript — no frameworks, no build step
- Web Crypto API and Clipboard API
- Pure logic split into `logic.js` so it can be unit tested in Node

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page markup |
| `styles.css` | Styling |
| `logic.js` | Pure password logic (generation, validation, entropy) |
| `app.js` | UI wiring only |
| `logic.test.js` | Node unit tests for `logic.js` |

## How to run

Open `index.html` in any modern browser, or serve the folder:

```bash
npx serve .
```

Run the tests (Node 18+):

```bash
node logic.test.js
```

## Concepts learned

- Why `Math.random()` is unsafe for security and what a CSPRNG is
- Rejection sampling to avoid modulo bias when mapping random bytes to a range
- Fisher–Yates shuffle
- Password entropy: how length and pool size combine, and why length usually
  matters more than adding one more symbol
- Separating pure logic from DOM code so the important part is testable

## Honest limitations

- Entropy is an estimate that assumes uniform random selection — it describes
  this generator's output, not how safe a password is after you reuse it
  on ten sites. Use a password manager and a unique password per site.
- Generated passwords are intentionally **not** saved in history or
  localStorage.
