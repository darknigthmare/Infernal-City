'use strict';
// Suit le vent avec le retard d’un joueur moyen : rouvre la vanne d’un quartier menacé, une à la fois.
module.exports = (engine, run) => {
  const map = run.pack.maps.find(entry => entry.id === engine.worldLayout.id);
  if (map.kind !== 'heat' || engine.enemies.length % 3) return;
  const step = Math.floor(run.clock / map.period);
  if (run.clock % map.period < map.period - map.blow - map.warning) return;
  const cold = map.fronts[step % map.fronts.length].hits.find(index => !run.heat.includes(index) && !(run.cut[index] > 0));
  if (cold !== undefined) engine.buildSelectedTowerAt(...map.conduits[cold].pipe[1]);
};
