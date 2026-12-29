const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../js/editor.js'), 'utf8');
const start = source.indexOf("$('#file-audio').addEventListener");
const handler = source.slice(start, source.indexOf('\n    });', start) + 8);
for (const lib of ['music', 'sound']) {
  const calls = [];
  let change;
  const context = {
    $: () => ({ addEventListener(_, fn) { change = fn; } }),
    importFiles(files, target, kind) { calls.push([[...files], target, kind]); }
  };
  vm.runInNewContext(handler, context);
  for (const names of [[], ['a.wav'], ['a.wav'], ['a.wav', 'b.wav']]) {
    context.pendingAudioLib = lib;
    const files = names.slice();
    change({ target: { files, set value(_) { files.length = 0; } } });
    assert.equal(context.pendingAudioLib, null);
    assert.equal(files.length, 0);
    assert.deepEqual(calls.splice(0), names.length ? [[names, lib, 'audio']] : []);
  }
}
