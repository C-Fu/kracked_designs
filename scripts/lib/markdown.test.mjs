/**
 * Per-construct fixtures for the house-subset markdown renderer.
 * Structural assertions only - no golden snapshots.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { renderMarkdown, slugify, RULE_MAP, MARKDOWN_CSS } from './markdown.mjs';

test('ATX heading renders with a GitHub id', () => {
  assert.equal(renderMarkdown('# Title'), '<h1 id="title">Title</h1>');
});

test('paragraph with an inline code span renders <code>', () => {
  const html = renderMarkdown('Run `node --test` now.');
  assert.equal(html, '<p>Run <code>node --test</code> now.</p>');
});

test('raw HTML in text is escaped, never passed through', () => {
  const html = renderMarkdown('a <script>alert(1)</script> b');
  assert.ok(!html.includes('<script>'), html);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), html);
});

test('slugify matches the GitHub shape for ampersands', () => {
  assert.equal(slugify('Design Language & System'), 'design-language--system');
});

test('duplicate headings get -1 suffixes in document order', () => {
  const html = renderMarkdown('## Original Prompt\n\na\n\n## Original Prompt\n\nb');
  assert.ok(html.includes('id="original-prompt"'), html);
  assert.ok(html.includes('id="original-prompt-1"'), html);
});

test('CRLF and BOM input render identically to LF input', () => {
  const lf = '# Title\n\nA paragraph with `code`.\n';
  const crlf = lf.replace(/\n/g, '\r\n');
  const bom = `\uFEFF${lf}`;
  assert.equal(renderMarkdown(crlf), renderMarkdown(lf));
  assert.equal(renderMarkdown(bom), renderMarkdown(lf));
});

test('a fence is opaque: # inside it is never a heading', () => {
  const html = renderMarkdown('```\n# check the tree\n```');
  assert.equal(html, '<pre><code># check the tree</code></pre>');
  assert.ok(!html.includes('<h1'), html);
});

test('an unclosed fence renders to end of input as code', () => {
  const html = renderMarkdown('```\n# not a heading\nstill code');
  assert.equal(html, '<pre><code># not a heading\nstill code</code></pre>');
});

test('a 3-column table keeps all text from a row with bare pipes', () => {
  const html = renderMarkdown('| A | B | C |\n| --- | --- | --- |\n| one | two ||| three |');
  assert.ok(html.includes('<table>'), html);
  const text = html.replace(/<[^>]*>/g, '');
  assert.ok(text.includes('two') && text.includes('three'), text);
  assert.ok(text.includes('||'), 'bare pipes survive inside the merged last cell');
});

test('a delimiter row with alignment colons is accepted and ignored', () => {
  const html = renderMarkdown('| A | B |\n| :--- | ---: |\n| 1 | 2 |');
  assert.ok(html.includes('<th>A</th>'), html);
  assert.ok(!html.includes('align='), html);
});

test('a heading containing a pipe is a heading, not a table', () => {
  const html = renderMarkdown('# HomeLAB.my | Industrial Appliance V8.2');
  assert.equal(html, '<h1 id="homelabmy--industrial-appliance-v82">HomeLAB.my | Industrial Appliance V8.2</h1>');
});

test('a multi-line blockquote with a bare > line keeps both paragraphs', () => {
  const html = renderMarkdown('> first line\n>\n> second line');
  assert.equal(html, '<blockquote><p>first line</p>\n<p>second line</p></blockquote>');
});

test('a two-level nested list renders a list inside the li', () => {
  const html = renderMarkdown('1. parent\n\n   * child\n   * child two');
  assert.ok(/<ol><li>parent<ul><li>child<\/li><li>child two<\/li><\/ul><\/li><\/ol>/.test(html), html);
});

test('--- is an hr, never a setext heading', () => {
  assert.equal(renderMarkdown('---'), '<hr>');
  assert.equal(renderMarkdown('text\n---').startsWith('<p>'), true);
});

test('an ordered list honours its start number', () => {
  const html = renderMarkdown('3. three\n4. four');
  assert.ok(html.startsWith('<ol start="3">'), html);
});

test('multi-line bold is one strong because blocks join their lines', () => {
  const html = renderMarkdown('**A curated\ncatalogue of mockups**');
  assert.equal(html, '<p><strong>A curated\ncatalogue of mockups</strong></p>');
});

test('code inside link text renders code inside the anchor', () => {
  assert.equal(
    renderMarkdown('[run `node` now](x.html)'),
    '<p><a href="x.html">run <code>node</code> now</a></p>',
  );
});

test('underscores in identifiers never become emphasis', () => {
  const html = renderMarkdown('CYBER_SYS // LIGHT_HUD and ISOLATION_PROTOCOL');
  assert.ok(!html.includes('<em>'), html);
});

test('bracketed text without a destination is not a link', () => {
  const html = renderMarkdown('[SCALE 1:1] and input[type=range]');
  assert.ok(!html.includes('<a '), html);
  assert.ok(html.includes('[SCALE 1:1]'), html);
});

test('javascript: links render their label as text, no anchor', () => {
  const html = renderMarkdown('[x](javascript:alert(1))');
  assert.ok(!html.includes('<a'), html);
  assert.ok(!html.includes('javascript:'), html);
  assert.ok(html.includes('x'), html);
});

test('data: links render their label as text, no anchor', () => {
  const html = renderMarkdown('[x](data:text/html,1)');
  assert.ok(!html.includes('<a'), html);
  assert.ok(!html.includes('data:'), html);
});

test('relative hrefs join linkBase and keep no leading slash', () => {
  const html = renderMarkdown('[x](evil.html)', { linkBase: '../' });
  assert.ok(html.includes('href="../evil.html"'), html);
  assert.ok(!html.includes('href="/'), html);
});

test('same-document fragments become readme-prefixed when key is set', () => {
  const html = renderMarkdown('[go](#original-prompt)', { key: 'gundam_ui' });
  assert.ok(html.includes('href="#readme/gundam_ui/original-prompt"'), html);
});

test('angle autolinks become anchors', () => {
  const html = renderMarkdown('<https://example.test/>');
  assert.equal(html, '<p><a href="https://example.test/">https://example.test/</a></p>');
});

test('images render as links only, with an escaped alt', () => {
  const html = renderMarkdown('![alt "q"](img.png)');
  assert.ok(!html.includes('<img'), html);
  assert.ok(html.includes('<a class="md-img" href="img.png">alt &quot;q&quot;</a>'), html);
});

test('backslash escapes render literally', () => {
  const html = renderMarkdown('\\<subject\\>');
  assert.ok(html.includes('&lt;subject&gt;'), html);
});

test('a quote-breaking link label cannot break out of an attribute', () => {
  const html = renderMarkdown('[" onmouseover="x](y)');
  assert.ok(!html.includes('onmouseover="x"'), html);
  assert.ok(html.includes('&quot; onmouseover=&quot;x'), html);
});

test('unmatched emphasis openers stay literal text', () => {
  assert.equal(renderMarkdown('**unclosed'), '<p>**unclosed</p>');
  assert.equal(renderMarkdown('a * b'), '<p>a * b</p>');
});

/* --- Nested emphasis: delimiter-run stack (D-01) --------------------------- */

test('nested emphasis renders through the delimiter stack, exact output', () => {
  const cases = [
    ['***x***', '<p><em><strong>x</strong></em></p>'],
    ['**a *b* c**', '<p><strong>a <em>b</em> c</strong></p>'],
    ['*a **b** c*', '<p><em>a <strong>b</strong> c</em></p>'],
    ['**bold *italic***', '<p><strong>bold <em>italic</em></strong></p>'],
    ['*em **strong***', '<p><em>em <strong>strong</strong></em></p>'],
    ['**bold**', '<p><strong>bold</strong></p>'],
    ['*italic*', '<p><em>italic</em></p>'],
    ['foo *bar* baz', '<p>foo <em>bar</em> baz</p>'],
    ['**a** and *b*', '<p><strong>a</strong> and <em>b</em></p>'],
  ];
  for (const [input, expected] of cases) assert.equal(renderMarkdown(input), expected, input);
});

test('simple emphasis forms are byte-identical to the pre-stack output', () => {
  assert.equal(renderMarkdown('**unclosed'), '<p>**unclosed</p>');
  assert.equal(renderMarkdown('a * b'), '<p>a * b</p>');
  assert.equal(renderMarkdown('**A curated\ncatalogue of mockups**'), '<p><strong>A curated\ncatalogue of mockups</strong></p>');
  assert.equal(renderMarkdown('CYBER_SYS // LIGHT_HUD'), '<p>CYBER_SYS // LIGHT_HUD</p>');
  assert.ok(!renderMarkdown('CYBER_SYS // LIGHT_HUD').includes('<em>'));
});

test('prompt rule wraps the blockquote after ## Original Prompt', () => {
  const html = renderMarkdown('## Original Prompt\n\n> The exact words');
  assert.ok(html.includes('<blockquote class="md-prompt">'), html);
});

test('prompt rule also wraps the blockquote after #### Prompt', () => {
  const html = renderMarkdown('#### Prompt\n\n> words');
  assert.ok(html.includes('<blockquote class="md-prompt">'), html);
});

test('prompt rule never fires after a non-prompt heading', () => {
  const html = renderMarkdown('## Design Language\n\n> words');
  assert.ok(!html.includes('md-prompt'), html);
});

test('hex chip fires in text and in a code span', () => {
  assert.ok(renderMarkdown('A #ffee00 chip').includes('<span class="md-hex" style="--c:#ffee00">#ffee00</span>'));
  const coded = renderMarkdown('`#ffee00`');
  assert.ok(coded.includes('<code><span class="md-hex" style="--c:#ffee00">#ffee00</span></code>'), coded);
});

test('hex needs exactly six digits: #FF12 and #FF122BFF do not match', () => {
  const html = renderMarkdown('#FF12 and #FF122BFF');
  assert.ok(!html.includes('md-hex'), html);
});

test('hex inside a fence produces no chip', () => {
  const html = renderMarkdown('```\n#ffee00\n```');
  assert.ok(!html.includes('md-hex'), html);
});

test('a hex-bearing table cell gets the chip plus a validated cell tint', () => {
  const html = renderMarkdown('| Color |\n| --- |\n| #ffee00 |');
  assert.ok(html.includes('<td class="hex-cell" style="--cell-color:#ffee00">'), html);
  assert.ok(html.includes('<span class="md-hex"'), html);
});

test('MARKDOWN_CSS carries a selector for every rule class defined so far', () => {
  for (const cls of ['md-prompt', 'md-hex', 'hex-cell']) {
    assert.ok(MARKDOWN_CSS.includes(`.${cls}`), cls);
  }
});

test('CMP chip fires in code (corpus form) and in text', () => {
  assert.ok(renderMarkdown('`CMP-01`').includes('<code><span class="md-cmp">CMP-01</span></code>'));
  assert.ok(renderMarkdown('the CMP-01 pill').includes('<span class="md-cmp">CMP-01</span>'));
});

test('CMP needs two digits: CMP-1 does not match', () => {
  assert.ok(!renderMarkdown('CMP-1').includes('md-cmp'));
});

test('status fires only under a Status table header', () => {
  const html = renderMarkdown('| Status |\n| --- |\n| matched |');
  assert.ok(html.includes('<span class="md-status" data-status="matched">matched</span>'), html);
});

test('status does not fire under a different header', () => {
  const html = renderMarkdown('| Name |\n| --- |\n| matched |');
  assert.ok(!html.includes('md-status'), html);
});

test('status does not fire in plain text or in a code span', () => {
  assert.ok(!renderMarkdown('matched in prose').includes('md-status'));
  assert.ok(!renderMarkdown('`matched`').includes('md-status'));
});

test('page hook fires only for a repo-relative path in code', () => {
  const html = renderMarkdown('`gundam_ui/index.html`');
  assert.ok(html.includes('<span class="md-page">gundam_ui/index.html</span>'), html);
});

test('page hook ignores a bare filename and plain text', () => {
  assert.ok(!renderMarkdown('`index.html`').includes('md-page'));
  assert.ok(!renderMarkdown('gundam_ui/index.html').includes('md-page'));
});

test('every RULE_MAP className appears in MARKDOWN_CSS', () => {
  for (const rule of RULE_MAP) {
    assert.ok(MARKDOWN_CSS.includes(`.${rule.className}`), rule.className);
  }
});

/* --- Reference links: consumed definitions, token-level resolution (D-02/D-03) */

test('full, collapsed and shortcut references resolve; definitions never render', () => {
  assert.equal(renderMarkdown('[x][ref]\n\n[ref]: https://e.test/u'), '<p><a href="https://e.test/u">x</a></p>');
  assert.equal(renderMarkdown('[ref][]\n\n[ref]: https://e.test/u'), '<p><a href="https://e.test/u">ref</a></p>');
  assert.equal(renderMarkdown('[ref]\n\n[ref]: https://e.test/u'), '<p><a href="https://e.test/u">ref</a></p>');
});

test('reference labels are case-insensitive and whitespace-collapsed', () => {
  assert.equal(renderMarkdown('[X][My Ref]\n\n[my   REF]: /a.html'), '<p><a href="a.html">X</a></p>');
});

test('unresolved references stay literal text', () => {
  assert.equal(renderMarkdown('[x][nope]'), '<p>[x][nope]</p>');
  assert.equal(renderMarkdown('[SCALE 1:1]'), '<p>[SCALE 1:1]</p>');
});

test('definition titles are discarded, never serialized', () => {
  const sameLine = renderMarkdown('[t][r]\n\n[r]: https://e.test "Title"');
  assert.equal(sameLine, '<p><a href="https://e.test">t</a></p>');
  assert.ok(!sameLine.includes('title='), sameLine);
  assert.equal(renderMarkdown('[t][r]\n\n[r]: https://e.test\n"Title"'), '<p><a href="https://e.test">t</a></p>');
});

test('reference destinations pass the same link policy as inline links', () => {
  for (const scheme of ['javascript:alert(1)', 'data:text/html,1']) {
    const html = renderMarkdown(`[x][r]\n\n[r]: ${scheme}`);
    assert.equal(html, '<p>x</p>', scheme);
    assert.ok(!html.includes('<a'), html);
    assert.ok(!html.includes('javascript:') && !html.includes('data:'), html);
  }
  assert.equal(
    renderMarkdown('[x][r]\n\n[r]: evil.html', { linkBase: '../' }),
    '<p><a href="../evil.html">x</a></p>',
  );
  assert.equal(
    renderMarkdown('[x][r]\n\n[r]: #original-prompt', { key: 'gundam_ui' }),
    '<p><a href="#readme/gundam_ui/original-prompt">x</a></p>',
  );
});

test('the first definition wins and angle destinations are accepted', () => {
  assert.equal(renderMarkdown('[x][r]\n\n[r]: first.html\n[r]: second.html'), '<p><a href="first.html">x</a></p>');
  assert.equal(renderMarkdown('[x][r]\n\n[r]: <https://e.test/u>'), '<p><a href="https://e.test/u">x</a></p>');
});

test('fences stay opaque: a definition inside one is code', () => {
  assert.equal(renderMarkdown('```\n[r]: https://e.test\n```'), '<pre><code>[r]: https://e.test</code></pre>');
});

test('a definition never interrupts a running paragraph', () => {
  assert.equal(renderMarkdown('text\n[r]: not-a-def'), '<p>text\n[r]: not-a-def</p>');
});

test('definitions inside a blockquote are collected before serialization', () => {
  assert.equal(
    renderMarkdown('> text\n>\n> [r]: https://e.test\n\n[r]'),
    '<blockquote><p>text</p></blockquote>\n<p><a href="https://e.test">r</a></p>',
  );
});

test('the rule map runs after reference resolution on token children', () => {
  const html = renderMarkdown('[#ffee00][c]\n\n[c]: x.html');
  assert.ok(html.includes('<a href="x.html">'), html);
  assert.ok(html.includes('<span class="md-hex" style="--c:#ffee00">#ffee00</span>'), html);
});

test('image references stay link-only with an escaped alt', () => {
  assert.equal(renderMarkdown('![alt][i]\n\n[i]: img.png'), '<p><a class="md-img" href="img.png">alt</a></p>');
});

test('a hostile reference destination stays escaped in the href', () => {
  const html = renderMarkdown('[x][r]\n\n[r]: "><script>alert(1)</script>');
  assert.ok(!html.includes('<script'), html);
  assert.ok(html.includes('&lt;script&gt;'), html);
});

/* --- HTML blocks: escaped literal text, never raw passthrough (D-04) ------ */

test('block-level HTML groups into one escaped pre', () => {
  assert.equal(
    renderMarkdown('<div>\nhello\n</div>'),
    '<pre class="md-html-block">&lt;div&gt;\nhello\n&lt;/div&gt;</pre>',
  );
});

test('script and style blocks are inert escaped text', () => {
  for (const source of ['<script>alert(1)</script>', '<style>body{color:red}</style>']) {
    const html = renderMarkdown(source);
    assert.ok(!html.includes('<script'), html);
    assert.ok(!html.includes('<style'), html);
    assert.ok(html.includes('<pre class="md-html-block">'), html);
  }
  assert.ok(renderMarkdown('<script>alert(1)</script>').includes('&lt;script&gt;'));
});

test('a multi-line script block ends at its closing tag', () => {
  assert.equal(
    renderMarkdown('<script>\nalert(1)\n</script>\n\ntext'),
    '<pre class="md-html-block">&lt;script&gt;\nalert(1)\n&lt;/script&gt;</pre>\n<p>text</p>',
  );
});

test('a comment block groups and escapes', () => {
  assert.equal(renderMarkdown('<!-- hidden -->'), '<pre class="md-html-block">&lt;!-- hidden --&gt;</pre>');
});

test('an html block ends at a blank line', () => {
  assert.equal(
    renderMarkdown('<div>\nx\n</div>\n\n**bold**'),
    '<pre class="md-html-block">&lt;div&gt;\nx\n&lt;/div&gt;</pre>\n<p><strong>bold</strong></p>',
  );
});

test('inline HTML mid-line stays escaped paragraph text', () => {
  assert.equal(renderMarkdown('a <span>b</span> c'), '<p>a &lt;span&gt;b&lt;/span&gt; c</p>');
});

test('fences stay opaque: a fenced <div> is code', () => {
  assert.equal(renderMarkdown('```\n<div>\n```'), '<pre><code>&lt;div&gt;</code></pre>');
});

test('an autolink line is a paragraph, not an html block', () => {
  assert.equal(renderMarkdown('<https://e.test/>'), '<p><a href="https://e.test/">https://e.test/</a></p>');
});

test('an html block inside a blockquote serializes inside it', () => {
  assert.equal(
    renderMarkdown('> <div>x</div>'),
    '<blockquote><pre class="md-html-block">&lt;div&gt;x&lt;/div&gt;</pre></blockquote>',
  );
});

test('the rule map never sees html-block content', () => {
  const html = renderMarkdown('<div>#ffee00</div>');
  assert.ok(html.includes('<pre class="md-html-block">'), html);
  assert.ok(!html.includes('md-hex'), html);
});

test('a definition-like line inside an html block is not collected', () => {
  const html = renderMarkdown('<div>\n[r]: https://e.test\n</div>\n\n[r]');
  assert.ok(html.includes('&lt;div&gt;\n[r]: https://e.test\n&lt;/div&gt;'), html);
  assert.ok(!html.includes('<a '), html);
});

test('a 4-space indented tag is not an html block', () => {
  const html = renderMarkdown('    <div>');
  assert.ok(!html.includes('md-html-block'), html);
});

test('a complete tag alone on its line starts a type-7 block', () => {
  const html = renderMarkdown('<span>');
  assert.ok(html.includes('<pre class="md-html-block">&lt;span&gt;</pre>'), html);
});

/* --- Generated per-rule collateral (D-10) ---------------------------------- */

function textOf(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

const RULE_FIXTURES = {
  prompt: { positive: '## Original Prompt\n\n> the words', negative: '## Other\n\n> the words', className: 'md-prompt' },
  hex: { positive: 'tint #ffee00 here', negative: 'tint #FF12 here', className: 'md-hex' },
  cmp: { positive: '`CMP-01`', negative: '`CMP-1`', className: 'md-cmp' },
  status: { positive: '| Status |\n| --- |\n| matched |', negative: '| Name |\n| --- |\n| matched |', className: 'md-status' },
  page: { positive: '`gundam_ui/index.html`', negative: '`index.html`', className: 'md-page' },
};

for (const rule of RULE_MAP) {
  const fixture = RULE_FIXTURES[rule.id];

  test(`rule ${rule.id}: a fixture exists`, () => {
    assert.ok(fixture, `no RULE_FIXTURES entry for ${rule.id}`);
  });

  test(`rule ${rule.id}: positive fixture renders class ${rule.className}`, () => {
    assert.ok(renderMarkdown(fixture.positive).includes(`class="${rule.className}"`), fixture.positive);
  });

  test(`rule ${rule.id}: negative fixture renders no ${rule.className}`, () => {
    assert.ok(!renderMarkdown(fixture.negative).includes(`class="${rule.className}"`), fixture.negative);
  });

  test(`rule ${rule.id}: never changes textContent`, () => {
    for (const input of [fixture.positive, fixture.negative]) {
      assert.equal(textOf(renderMarkdown(input)), textOf(renderMarkdown(input, { rules: [] })));
    }
  });

  test(`rule ${rule.id}: inert inside a fenced block`, () => {
    const fenced = `\`\`\`\n${fixture.positive}\n\`\`\``;
    assert.ok(!renderMarkdown(fenced).includes(`class="${rule.className}"`));
  });
}

test('every fixture key belongs to a rule in RULE_MAP', () => {
  const ids = new Set(RULE_MAP.map((rule) => rule.id));
  for (const key of Object.keys(RULE_FIXTURES)) assert.ok(ids.has(key), key);
});
