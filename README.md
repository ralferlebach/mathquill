# MathQuill fork: Android 229 "Unidentified" fix (0.10.1-sme.6)

One commit on top of `ralferlebach/mathquill` @ `9a6ebaf4eb522cc49d2886a33531ec4142beca5b`.

Android soft keyboards send `keydown` with `key="Unidentified"`, `keyCode` 229 before every
character. The ChromeOS Ctrl-Shift-U guard in `typedText()` dropped those characters. The guard
now matches the Unicode entry only: Ctrl-Shift with U/Process/Unidentified, or a bare
"Unidentified" without keyCode 229.

## Contents

- `mathquill-0001-android-229-unidentified.patch` - the commit (git format-patch)
- `src/services/saneKeyboardEvents.util.ts`, `test/unit/androidInput.test.js` - changed files
- `build/` - build output (`npm ci && make`), as vendored in local_stackmatheditor 0.10.1-sme.6
- `SHA256SUMS`

## Apply

    git clone https://github.com/ralferlebach/mathquill
    cd mathquill
    git checkout 9a6ebaf4eb522cc49d2886a33531ec4142beca5b
    git am /path/to/mathquill-0001-android-229-unidentified.patch
    npm ci && make test && make

## Verified

`make lint` clean; Mocha suite (`test/unit.html`) in Chromium: 835 passing, 0 failing. Four new
cases; two of them fail without the change. Firefox/WebKit not run.
