// Non-UI regression tests. Run with node clients/macos/scripts/test-markdown-editor.cjs.
const assert = require('node:assert/strict');
const markdownIt = require('../Glance/Resources/Markdown/markdown-it.min.js');
const { renderBlocks, replaceBlock } = require('../Glance/Resources/Markdown/editor.js');
const parser = markdownIt({ html: false });

for (const eol of ['\n', '\r\n', '\r']) {
  const blocks = [
    '# 苍龙 · 龙头特写', '文字 **粗体** 😊 [链接](https://example.org)',
    '- [ ] A\n- B', '~~~js\nlet n = 4;\n~~~', '> 引用',
    '| A | B |\n| --- | --- |\n| x | y |', '<script>alert(1)</script>'
  ].map(block => block.replaceAll('\n', eol));
  const source = eol + blocks.join(eol + eol) + eol;
  const html = renderBlocks(parser, source);
  assert(!html.includes('<script>'));
  const ranges = Array.from(html.matchAll(/data-start="(\d+)" data-end="(\d+)"/g));
  assert.equal(ranges.length, blocks.length);
  for (const [i, [, start, end]] of ranges.entries()) {
    assert.equal(source.slice(+start, +end), blocks[i]);
    assert.equal(replaceBlock(source, +start, +end, '新内容\nnext', eol),
      source.replace(blocks[i], '新内容' + eol + 'next'));
  }
}
assert.equal(replaceBlock('', 0, 0, '第一段', '\n'), '第一段');
assert.equal(replaceBlock('aaa\n\nbbb', 0, 3, '', '\n'), '\n\nbbb');
console.log('Markdown block round trips passed');
