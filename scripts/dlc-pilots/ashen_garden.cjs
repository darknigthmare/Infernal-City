'use strict';
// Envoie la sève vers une allée nettement plus chargée, avec le retard d’un joueur moyen.
module.exports = (engine, run) => {
  const map = run.pack.maps.find(entry => entry.id === engine.worldLayout.id);
  if (map.kind !== 'brambles' || engine.enemies.length % 3) return;
  const load = map.beds.map(bed => engine.enemies.filter(enemy => {
    const gap = Math.hypot(enemy.x - bed.x, enemy.y - bed.y);
    return !engine.isEnemyFlying(enemy) && gap < 330 && Math.hypot(enemy.x - 600, enemy.y - 400) > Math.hypot(bed.x - 600, bed.y - 400) - 60;
  }).length);
  const [oldest] = run.sapOrder;
  const wanted = load.map((count, index) => ({ count, index })).filter(({ index }) => !run.sapOrder.includes(index))
    .sort((left, right) => right.count - left.count)[0];
  if (wanted.count >= load[oldest] + 3) engine.buildSelectedTowerAt(map.beds[wanted.index].x, map.beds[wanted.index].y);
};
