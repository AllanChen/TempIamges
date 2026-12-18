// Keep the file as Markdown. HTML is disposable, including any search highlights.
(() => {
  // Token line ranges refer to the original source, even for nested lists,
  // fenced code and tables. Leave inter-block whitespace out of the edit.
  function renderBlocks(md, source) {
    const starts = [0];
    for (const m of source.matchAll(/\r\n?|\n/g)) starts.push(m.index + m[0].length);
    const env = {};
    const tokens = md.parse(source, env);
    for (const token of tokens) {
      if (token.level || !token.map || token.nesting < 0) continue;
      const [first, last] = token.map;
      const start = starts[first];
      const end = starts[last] ?? source.length;
      const length = source.slice(start, end).replace(/(?:\r\n?|\n)(?:[ \t]*(?:\r\n?|\n))*$/, '').length;
      token.attrSet('data-start', String(start));
      token.attrSet('data-end', String(start + length));
    }
    return md.renderer.render(tokens, md.options, env);
  }

  function replaceBlock(source, start, end, value, newline) {
    return source.slice(0, start) + value.replace(/\n/g, newline) + source.slice(end);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { renderBlocks, replaceBlock };
    return;
  }

  const root = document.getElementById('rendered');
  const md = window.markdownit({ html: false });
  const session = root.dataset.session;
  const decoder = new TextDecoder('utf-8', { ignoreBOM: true });
  let source = decoder.decode(Uint8Array.from(atob(root.dataset.source), c => c.charCodeAt(0)));
  delete root.dataset.source;
  const bom = source.startsWith('\uFEFF') ? '\uFEFF' : '';
  source = source.slice(bom.length);
  const newline = source.match(/\r\n?|\n/)?.[0] || '\n';
  let revision = 0;
  let active = null;

  function render() {
    root.innerHTML = renderBlocks(md, source);
    // The fence renderer can place the attributes on <code> inside <pre>.
    for (const code of root.querySelectorAll('pre > code[data-start]')) {
      Object.assign(code.parentElement.dataset, code.dataset);
      code.removeAttribute('data-start');
      code.removeAttribute('data-end');
    }
    // Match the read-only viewer’s task lists. The box is presentation only:
    // the editable value remains the original [ ] or [x] in the Markdown.
    for (const item of root.querySelectorAll('li')) {
      const text = (item.querySelector(':scope > p:first-child') || item).firstChild;
      if (text?.nodeType !== Node.TEXT_NODE || !/^\[[ xX]\] /.test(text.data)) continue;
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.disabled = true;
      box.checked = text.data[1] !== ' ';
      box.style.pointerEvents = 'none';
      text.deleteData(0, 3);
      text.before(box);
    }
    if (!root.childElementCount) {
      const blank = document.createElement('p');
      blank.dataset.start = '0';
      blank.dataset.end = String(source.length);
      blank.append(document.createElement('br'));
      root.append(blank);
    }
  }

  function snapshot() {
    if (!active?.changed) return source;
    const { field, start, end } = active;
    return replaceBlock(source, start, end, field.value, newline);
  }

  function finish() {
    if (!active) return;
    const { field, block, changed } = active;
    source = snapshot();
    active = null;
    if (changed) render();
    else field.replaceWith(block);
  }

  function fit(field) {
    field.style.height = 'auto';
    field.style.height = field.scrollHeight + 'px';
  }

  // A click on styled text should land near the same character in the source.
  function caret(event, block, raw) {
    const point = document.caretRangeFromPoint?.(event.clientX, event.clientY);
    if (!point || !block.contains(point.startContainer)) return raw.length;
    const node = point.startContainer;
    if (node.nodeType !== Node.TEXT_NODE) return raw.length;
    const range = document.createRange();
    range.selectNodeContents(block);
    range.setEnd(node, 0);
    const index = raw.indexOf(node.data, range.toString().length);
    return index < 0 ? raw.length : index + point.startOffset;
  }

  function edit(block, offset) {
    const start = Number(block.dataset.start);
    const end = Number(block.dataset.end);
    const field = document.createElement('textarea');
    field.setAttribute('aria-label', 'Markdown');
    field.spellcheck = false;
    field.autocapitalize = 'off';
    field.setAttribute('autocorrect', 'off');
    field.value = source.slice(start, end);
    const style = getComputedStyle(block);
    for (const key of ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'color',
                       'marginTop', 'marginBottom', 'backgroundColor', 'borderRadius']) {
      field.style[key] = style[key];
    }
    if (block.tagName === 'PRE') field.style.padding = style.padding;
    const top = block.getBoundingClientRect().top;
    block.replaceWith(field);
    active = { start, end, field, block, changed: false };
    fit(field);
    window.scrollBy(0, field.getBoundingClientRect().top - top);
    field.focus({ preventScroll: true });
    field.setSelectionRange(offset, offset);
    field.addEventListener('input', () => {
      active.changed = true;
      fit(field);
      window.webkit.messageHandlers.markdownChanged.postMessage({ session, revision: ++revision });
    });
    field.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Enter' && event.metaKey) {
        event.preventDefault();
        finish();
        return;
      }
      const back = event.key === 'ArrowUp' && field.selectionStart === 0;
      const forward = event.key === 'ArrowDown' && field.selectionEnd === field.value.length;
      if ((!back && !forward) || event.shiftKey || field.selectionStart !== field.selectionEnd) return;
      const next = back ? field.previousElementSibling : field.nextElementSibling;
      if (!next?.hasAttribute('data-start')) return;
      event.preventDefault();
      activate(next, back ? Infinity : 0);
    });
  }

  function activate(block, offset) {
    let start = Number(block.dataset.start);
    if (active) {
      if (start >= active.end && active.changed) start += snapshot().length - source.length;
      finish();
      block = root.querySelector('[data-start="' + start + '"]');
      if (!block) return;
    }
    edit(block, Math.min(offset, Number(block.dataset.end) - start));
  }

  render();
  window.glanceMarkdown = () => ({ session, revision, source: bom + snapshot() });
  window.glanceMarkdownSaved = version => {
    if (version === revision && active?.changed) finish();
  };
  root.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link) {
      event.preventDefault();
      if (event.metaKey) {
        window.webkit.messageHandlers.markdownChanged.postMessage({ session, link: link.href });
        return;
      }
    }
    if (event.target === active?.field || !window.getSelection().isCollapsed) return;
    const block = event.target.closest('[data-start]');
    if (!block) return;
    const raw = source.slice(Number(block.dataset.start), Number(block.dataset.end)).replace(/\r\n?/g, '\n');
    activate(block, caret(event, block, raw));
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('#rendered [data-start], textarea')) finish();
  }, true);
  // A dropped URL must never navigate away from an unsaved draft.
  document.addEventListener('drop', event => {
    if (event.target !== active?.field) event.preventDefault();
  });
  window.addEventListener('resize', () => { if (active) fit(active.field); });
})();
