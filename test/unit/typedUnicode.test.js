suite('typed mathematical characters', function () {
  const $ = window.test_only_jquery;
  var mq;

  setup(function () {
    mq = MQ.MathField($('<span></span>').appendTo('#mock')[0]);
  });

  function typed(text) {
    mq.typedText(text);
    return mq.latex();
  }

  test('the middle dot and the dot operator are \\cdot', function () {
    assert.equal(typed('1+3·x'), '1+3\\cdot x');
    mq.latex('');
    assert.equal(typed('a⋅b'), 'a\\cdot b');
  });

  test('superscript digits, signs and letters join one exponent', function () {
    assert.equal(typed('x¹²'), 'x^{12}');
    mq.latex('');
    assert.equal(typed('x⁻¹'), 'x^{-1}');
    mq.latex('');
    assert.equal(typed('x⁽ⁿ⁺¹⁾'), 'x^{(n+1)}');
  });

  test('subscript digits and letters join one index', function () {
    assert.equal(typed('x₁₂'), 'x_{12}');
    mq.latex('');
    assert.equal(typed('aₙ'), 'a_{n}');
    mq.latex('');
    assert.equal(typed('aᵢⱼ'), 'a_{ij}');
  });

  test('vulgar fractions are fractions', function () {
    assert.equal(typed('⅓'), '\\frac{1}{3}');
    mq.latex('');
    assert.equal(typed('⅞'), '\\frac{7}{8}');
  });

  test('the fraction slash is the slash key', function () {
    var withSlash = typed('1/2');
    mq.latex('');
    assert.equal(typed('1⁄2'), withSlash);
  });

  test('cube and fourth root take the radicand typed after them', function () {
    assert.equal(typed('∛x'), '\\sqrt[3]{x}');
    mq.latex('');
    assert.equal(typed('∜x'), '\\sqrt[4]{x}');
  });

  test('the proper subset and superset are \\subset and \\supset', function () {
    assert.equal(typed('A⊊B'), 'A\\subset B');
    mq.latex('');
    assert.equal(typed('A⊋B'), 'A\\supset B');
  });

  test('the double arrow is the equivalence command', function () {
    var cmd = MQ.MathField($('<span></span>').appendTo('#mock')[0]);
    cmd.latex('a\\iff b');
    assert.equal(typed('a⇔b'), cmd.latex());
  });

  test('fullwidth forms of an IME commit are their ASCII characters', function () {
    var ascii = typed('(a+1)*2');
    mq.latex('');
    assert.equal(typed('（ａ＋１）＊２'), ascii);
    mq.latex('');
    assert.equal(typed('３＋ｘ'), '3+x');
  });

  test('the ideographic space is a space', function () {
    var ascii = typed('a b');
    mq.latex('');
    assert.equal(typed('a　b'), ascii);
  });

  test('characters without a mapping are unchanged', function () {
    assert.equal(typed('x★'), 'x★');
  });
});
