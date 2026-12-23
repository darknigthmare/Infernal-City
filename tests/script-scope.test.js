'use strict';

const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

// Dans la page, tous les scripts partagent la même portée : deux `const` du même nom empêchent le second de démarrer.
test('aucun script de la page ne redéclare un nom global d’un autre', () => {
  const page = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => read(match[1]));
  new vm.Script(page.join('\n;\n'), { filename: 'page.js' });
});
