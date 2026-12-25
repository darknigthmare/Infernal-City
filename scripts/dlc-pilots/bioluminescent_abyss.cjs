'use strict';
// Ferme un sas prêt quand au moins quatre unités arrivent dessus, avec le retard d’un joueur moyen.
module.exports = (engine, run) => {
  const map = run.pack.maps.find(entry => entry.id === engine.worldLayout.id);
  if (map.kind !== 'locks' || engine.enemies.length % 3) return;
  map.locks.forEach((lock, index) => {
    if (run.locks[index].recharge > 0) return;
    const coming = engine.enemies.filter(enemy => {
      const gap = Math.hypot(enemy.x - lock.x, enemy.y - lock.y);
      return !enemy.isBoss && gap < 150 && Math.hypot(enemy.x - 600, enemy.y - 400) > Math.hypot(lock.x - 600, lock.y - 400);
    });
    if (coming.length >= 4) engine.buildSelectedTowerAt(lock.x, lock.y);
  });
};
