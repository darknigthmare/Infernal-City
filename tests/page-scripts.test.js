const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');

// La page charge tous les scripts dans une seule portée globale : deux fichiers
// qui déclarent la même constante empêchent le jeu de démarrer.
test('no two page scripts declare the same global name', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sources = [...html.matchAll(/<script src="([^"]+)"/g)].map(match => match[1]);
  const owners = new Map();
  sources.forEach(source => {
    const code = fs.readFileSync(path.join(ROOT, source), 'utf8');
    for (const [, name] of code.matchAll(/^(?:const|let|class|var|function|async function)\s+([\w$]+)/gm)) {
      assert.ok(!owners.has(name) || owners.get(name) === source, `${name} : ${owners.get(name)} et ${source}`);
      owners.set(name, source);
    }
  });
  assert.ok(owners.has('GameEngine'));
  // Même contrôle par le moteur JS, pour les formes que l’expression ne voit pas.
  assert.doesNotThrow(() => new vm.Script(sources.map(source => fs.readFileSync(path.join(ROOT, source), 'utf8')).join('\n;\n')));
});

// Une accolade en trop fait ignorer la règle suivante sans aucune erreur visible.
test('every page stylesheet has balanced braces', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  [...html.matchAll(/<link[^>]+href="([^"]+\.css)"/g)].forEach(([, source]) => {
    const css = fs.readFileSync(path.join(ROOT, source), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    let depth = 0;
    for (const char of css) {
      if (char === '{') depth += 1;
      if (char === '}') depth -= 1;
      assert.ok(depth >= 0, `${source} : accolade fermante en trop`);
    }
    assert.equal(depth, 0, `${source} : accolade non fermée`);
  });
});
