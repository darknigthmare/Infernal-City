'use strict';
// Tourne un miroir vers sa route la plus chargée, sans hâte ; renvoie un reflet brûlant sur deux environ.
module.exports = (engine, run) => {
  const map = run.pack.maps.find(entry => entry.id === engine.worldLayout.id);
  if (map.kind !== 'oasis') return;
  const turn = mirror => engine.buildSelectedTowerAt(mirror.x, mirror.y);
  if (run.burning) {
    if (run.burning.left < 1.2 && Math.floor(run.clock) % 2) turn(map.mirrors[run.burning.index]);
    return;
  }
  // Un regard toutes les quatre secondes environ.
  if (run.clock % 4 > 0.5) return;
  map.mirrors.forEach((mirror, index) => {
    const [first, second] = mirror.angles.map(facing => engine.enemies.filter(enemy => {
      const off = Math.atan2(enemy.y - mirror.y, enemy.x - mirror.x) - facing;
      return Math.hypot(enemy.x - mirror.x, enemy.y - mirror.y) <= map.reach && Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) <= map.spread;
    }).length);
    if ((run.aims[index] ? first - second : second - first) >= 2) turn(mirror);
  });
};
