const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '..', 'js', name), 'utf8');

const editor = read('editor.js');
const selection = ['a.png', 'b.png'];
let imported;
vm.runInNewContext(editor.slice(editor.indexOf("$('#file-bg').addEventListener"), editor.indexOf("$('#file-overlay').addEventListener")), {
  $: () => ({ addEventListener(_, change) {
    change({ target: { files: selection, set value(_) { selection.length = 0; } } });
  }}),
  importFiles(files, lib, kind) { imported = [...files, lib, kind]; }
});
assert.deepEqual(imported, ['a.png', 'b.png', 'background', 'image']);

const runtime = read('exporter.js');
const fit = runtime.slice(runtime.indexOf('function fitGalgameFont(){'), runtime.indexOf('function fitGalgameContent(){'));
for (const fontSize of [14, 29, null]) {
  let size;
  vm.runInNewContext(fit, {
    GALGAME: true, APPEAR: fontSize ? {fontSize} : null,
    msgList: {clientHeight: 164, style: { setProperty(key, value) { if (key === '--gal-font-size') size = value; } }},
    getComputedStyle: () => ({})
  });
  assert.equal(size, (fontSize || 21) + 'px');
}
