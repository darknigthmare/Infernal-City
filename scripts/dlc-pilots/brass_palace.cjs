'use strict';
// Vide une chaudière quand la troupe est dans son couloir, ou quand elle passe au rouge, avec un retard de joueur moyen.
module.exports = (engine, run) => {
  const map = run.pack.maps.find(entry => entry.id === engine.worldLayout.id);
  if (map.kind !== 'boilers' || engine.enemies.length % 3) return;
  map.boilers.forEach((boiler, index) => {
    const state = run.boilers[index];
    if (state.broken > 0) return;
    const inside = engine.enemies.filter(enemy => engine.distToSegment(enemy, boiler.from, boiler.to) <= map.width).length;
    if (state.hot > 0 || (state.pressure >= 0.6 && inside >= 4)) engine.buildSelectedTowerAt(boiler.x, boiler.y);
  });
};
