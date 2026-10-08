suite('text entry without a keypress', function () {
  const $ = window.test_only_jquery;
  var mq;

  setup(function () {
    mq = MQ.MathField($('<span></span>').appendTo('#mock')[0]);
  });

  function textarea() {
    return $(mq.el()).find('textarea')[0];
  }

  function fireInput(character, inputType) {
    const el = textarea();
    el.value = character;
    el.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType: inputType || 'insertText',
        data: character
      })
    );
  }

  function tick(done, assertion) {
    // The shim inserts on the next tick, as it always has.
    setTimeout(function () {
      assertion();
      done();
    }, 10);
  }

  test('a character arrives without keydown or keypress', function (done) {
    // Blink on Android: the soft keyboard produces input events only. Before this was
    // handled, the character was dropped until some other key registered the poller.
    mq.focus();
    fireInput('a');

    tick(done, function () {
      assert.equal(mq.latex(), 'a');
    });
  });

  test('digits and operators arrive the same way', function (done) {
    mq.focus();
    fireInput('1');

    setTimeout(function () {
      fireInput('+');
      tick(done, function () {
        assert.equal(mq.latex(), '1+');
      });
    }, 10);
  });

  test('no Enter is needed first', function (done) {
    // The workaround this replaces: press Enter once, then typing works.
    mq.focus();
    assert.equal(mq.latex(), '');
    fireInput('x');

    tick(done, function () {
      assert.equal(
        mq.latex(),
        'x',
        'a fresh field must accept the first character'
      );
    });
  });

  test('a deletion is left to the keystroke path', function (done) {
    mq.latex('ab');
    mq.focus();

    const el = textarea();
    el.value = '';
    el.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType: 'deleteContentBackward'
      })
    );

    tick(done, function () {
      assert.equal(
        mq.latex(),
        'ab',
        'the input handler must not delete anything itself'
      );
    });
  });

  test('the classic path still types exactly one character', function (done) {
    // Desktop: keydown, keypress, input, keyup for the same character. The character must
    // not arrive twice.
    mq.focus();
    const el = textarea();

    el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'q' }));
    el.dispatchEvent(
      new KeyboardEvent('keypress', { bubbles: true, key: 'q' })
    );
    el.value = 'q';
    el.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType: 'insertText',
        data: 'q'
      })
    );
    el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'q' }));

    tick(done, function () {
      assert.equal(mq.latex(), 'q');
    });
  });

  test('an IME commits a word once', function (done) {
    mq.focus();
    const el = textarea();

    el.dispatchEvent(
      new CompositionEvent('compositionstart', { bubbles: true })
    );
    el.value = 'ab';
    el.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType: 'insertCompositionText',
        data: 'ab',
        isComposing: true
      })
    );
    el.dispatchEvent(
      new CompositionEvent('compositionend', { bubbles: true, data: 'ab' })
    );

    tick(done, function () {
      assert.equal(mq.latex(), 'ab');
    });
  });

  function keyEvent(type, key, keyCode, modifiers) {
    const event = new KeyboardEvent(
      type,
      Object.assign({ bubbles: true, key: key }, modifiers || {})
    );
    // keyCode is not part of the standard KeyboardEventInit everywhere; set it directly.
    Object.defineProperty(event, 'keyCode', { value: keyCode });
    Object.defineProperty(event, 'which', { value: keyCode });
    return event;
  }

  function softKey(character, keyCode, modifiers) {
    // keydown "Unidentified", the browser's own text insertion, keyup.
    const el = textarea();
    el.dispatchEvent(keyEvent('keydown', 'Unidentified', keyCode, modifiers));
    el.value = el.value + character;
    el.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType: 'insertText',
        data: character
      })
    );
    el.dispatchEvent(keyEvent('keyup', 'Unidentified', keyCode, modifiers));
  }

  test('a 229 "Unidentified" keydown before the text does not drop it', function (done) {
    // Android soft keyboards announce every character with keydown key="Unidentified",
    // keyCode 229. The ChromeOS guard used to swallow the character after it.
    mq.focus();
    softKey('x', 229);

    tick(done, function () {
      assert.equal(mq.latex(), 'x');
      assert.equal(textarea().value, '', 'nothing may be left in the textarea');
    });
  });

  test('several 229 characters arrive once each, in order', function (done) {
    mq.focus();
    softKey('y', 229);
    setTimeout(function () {
      softKey('=', 229);
      setTimeout(function () {
        softKey('2', 229);
        tick(done, function () {
          assert.equal(mq.latex(), 'y=2');
        });
      }, 10);
    }, 10);
  });

  test('Ctrl-Shift-U Unicode entry is still ignored', function (done) {
    mq.focus();
    softKey('u', 85, { ctrlKey: true, shiftKey: true });

    tick(done, function () {
      assert.equal(mq.latex(), '', 'the spurious "u" of the Unicode entry');
    });
  });

  test('a bare "Unidentified" keydown without 229 is still ignored', function (done) {
    // The ChromeOS variant without modifiers.
    mq.focus();
    softKey('u', 0);

    tick(done, function () {
      assert.equal(mq.latex(), '');
    });
  });
});
