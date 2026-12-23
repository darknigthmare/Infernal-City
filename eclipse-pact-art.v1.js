// L’Architecture Zéro, dessinée au canvas : ivoire, or et antimatière, comme la planche de l’Architecte.
// Chaque silhouette dit le rôle. Cellules de 128 px, centre (0, 0), regard à droite.
(function installEclipseArt(root) {
  'use strict';

  const CELL = 128;
  const COLUMNS = 4;
  const POSES = ['move', 'attack'];
  const TAU = Math.PI * 2;
  const C = Object.freeze({
    ivory: '#fbf7ea', shade: '#cfc4a6', line: '#241b12', gold: '#eab33a', deep: '#8f5f12', void: '#0a0713', glow: '#c4b5fd', light: '#fff7c2'
  });

  function brush(ctx) {
    const finish = (fill, stroke = C.line, width = 3) => {
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
    };
    return {
      poly(points, fill, stroke, width) {
        ctx.beginPath();
        points.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.closePath();
        finish(fill, stroke, width);
      },
      disc(x, y, radius, fill, stroke, width) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        finish(fill, stroke, width);
      },
      arc(x, y, radius, from, to, color, width) {
        ctx.beginPath();
        ctx.arc(x, y, radius, from, to);
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
      },
      line(points, color, width) {
        ctx.beginPath();
        points.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
      },
      // Une barre d’or cernée : assez épaisse pour rester lisible à 32 px.
      rod(points, width = 5, color = C.gold) {
        this.line(points, C.line, width + 4);
        this.line(points, color, width);
      },
      shard(x, y, size, fill = C.gold) {
        this.poly([[x, y - size], [x + (size * 0.6), y], [x, y + size], [x - (size * 0.6), y]], fill, C.line, 2);
      },
      orb(x, y, radius) {
        const fill = ctx.createRadialGradient(x - (radius * 0.3), y - (radius * 0.3), radius * 0.1, x, y, radius);
        fill.addColorStop(0, '#4c3a80'); fill.addColorStop(0.55, C.void); fill.addColorStop(1, C.void);
        this.disc(x, y, radius, fill, C.glow, 3);
      }
    };
  }

  // swing : va-et-vient de marche ; hit : la pose d’attaque.
  const PAINTERS = {
    // Essaim : un prisme et son œil.
    zenith_drone(b, swing, hit) {
      b.poly([[34, 0], [0, -34], [-34, 0], [0, 34]], C.ivory);
      b.poly([[0, -34], [0, 34], [-34, 0]], C.shade, null);
      b.poly([[34, 0], [0, -34], [-34, 0], [0, 34]], null);
      b.disc(6, 0, hit ? 16 : 13, C.void, C.gold, 5);
      b.shard(-26, -30 + (swing * 4), 9); b.shard(-26, 30 - (swing * 4), 9);
    },
    // Charge : tout le corps est une lance.
    zenith_lancer(b, swing, hit) {
      const reach = hit ? 10 : 0;
      b.rod([[-20, 14], [-34 + (swing * 10), 42]], 5, C.deep); b.rod([[-6, 14], [6 - (swing * 10), 42]], 5, C.deep);
      b.poly([[-46, -14], [-16, -26], [14, -12], [22, 4], [0, 20], [-30, 16]], C.ivory);
      b.poly([[-46, -14], [-16, -26], [-22, 16], [-30, 16]], C.shade, C.line, 2);
      b.rod([[-34, 6], [40 + reach, -4]], 6);
      b.poly([[34 + reach, -16], [60, -6], [36 + reach, 8]], C.light);
      b.disc(6, -20, 11, C.void, C.gold, 4);
    },
    // Protection : le bouclier est plus grand que la porteuse.
    zenith_bastion(b, swing, hit) {
      b.rod([[-20, 26], [-22 + (swing * 6), 50]], 9, C.deep); b.rod([[6, 26], [8 - (swing * 6), 50]], 9, C.deep);
      b.poly([[-38, -22], [-12, -38], [12, -28], [12, 34], [-34, 34]], C.shade);
      b.disc(-10, -40, 13, C.void, C.gold, 5);
      const x = hit ? 8 : 0;
      b.poly([[2 + x, -46], [36 + x, -34], [46 + x, 0], [36 + x, 36], [2 + x, 50], [-8 + x, 0]], C.ivory, C.line, 4);
      b.line([[14 + x, -34], [14 + x, 38]], C.gold, 6); b.line([[0 + x, 0], [40 + x, 0]], C.gold, 6);
    },
    // Soin : une robe en cloche, des fils de lumière.
    zenith_weaver(b, swing, hit) {
      b.arc(0, -30, 26, Math.PI, TAU, C.gold, 6);
      b.poly([[-10, -20], [10, -20], [32, 46], [0 + (swing * 4), 40], [-32, 46]], C.ivory);
      b.poly([[-10, -20], [0, -20], [-4, 42], [-32, 46]], C.shade, null);
      b.line([[-20, 22], [20, 22]], C.gold, 5);
      b.disc(0, -28, 13, C.void, C.ivory, 5);
      const lift = hit ? -26 : -4;
      b.rod([[-12, -6], [-40, lift]], 4, C.light); b.rod([[12, -6], [40, lift]], 4, C.light);
      b.disc(-42, lift, 7, C.light, C.gold, 3); b.disc(42, lift, 7, C.light, C.gold, 3);
    },
    // Silence : haute, étroite, une sphère noire à bout de bras.
    zenith_eraser(b, swing, hit) {
      b.poly([[-18, -14], [2, -20], [10, 50], [-26 - (swing * 3), 50]], C.ivory);
      b.poly([[-18, -14], [-8, -17], [-12, 50], [-26 - (swing * 3), 50]], C.shade, null);
      b.poly([[-22, -26], [-8, -56], [8, -26], [-8, -16]], C.ivory);
      b.disc(-5, -28, 7, C.void, C.gold, 3);
      b.rod([[-2, -4], [26, -8]], 5);
      b.orb(36, -10, hit ? 22 : 17);
    },
    // Division : un triangle fait de triangles.
    zenith_fractal(b, swing) {
      const tri = (x, y, size, fill) => b.poly([[x, y - size], [x + (size * 0.95), y + (size * 0.7)], [x - (size * 0.95), y + (size * 0.7)]], fill);
      const gap = 3 + (Math.abs(swing) * 3);
      tri(0, -20 - gap, 26, C.ivory); tri(-25 - gap, 22, 26, C.shade); tri(25 + gap, 22, 26, C.ivory);
      b.poly([[0, 28], [16, 2], [-16, 2]], C.void, C.gold, 4);
    },
    // Déphasage : un manteau qui se dissout derrière elle.
    zenith_phaser(b, swing, hit) {
      b.poly([[22, -18], [2, -46], [-20, -28], [-52, -24 + (swing * 5)], [-30, -6], [-54, 12 - (swing * 5)], [-28, 20], [-40, 46], [8, 40], [20, 10]], C.ivory);
      b.poly([[-20, -28], [-52, -24 + (swing * 5)], [-30, -6], [-54, 12 - (swing * 5)], [-28, 20], [-40, 46], [-14, 30]], C.shade, null);
      b.disc(6, -22, 13, C.void, C.gold, 4);
      b.poly([[10, 4], [hit ? 56 : 44, -10], [18, 14]], C.glow);
    },
    // Siège : trois pieds et un fût.
    zenith_mortar(b, swing, hit) {
      b.rod([[-6, 8], [-40, 46]], 6); b.rod([[2, 8], [0, 50]], 6); b.rod([[8, 8], [38, 46]], 6);
      const back = hit ? -8 : 0;
      b.poly([[-34 + back, 6], [-20 + back, -20], [34 + back, -52], [50 + back, -26], [2 + back, 18]], C.ivory, C.line, 4);
      b.poly([[34 + back, -52], [50 + back, -26], [42 + back, -20], [24 + back, -46]], C.gold);
      b.disc(43 + back, -40, 10, C.void, C.glow, 3);
      b.disc(-10, 4, 15, C.shade, C.line, 3); b.disc(-10, 4, 6, C.gold, null);
    },
    // Vol : deux ailes de lames.
    zenith_vigil(b, swing) {
      const flap = swing * 12;
      [[-1, C.shade], [1, C.ivory]].forEach(([side, fill]) => {
        b.poly([[0, side * 6], [-14, side * (50 + flap)], [-26, side * (34 + flap)], [-34, side * (44 + flap)], [-38, side * 20], [-20, side * 4]], fill);
        b.line([[-6, side * 10], [-18, side * (40 + flap)]], C.gold, 4);
      });
      b.poly([[48, 0], [12, -14], [-26, -8], [-36, 0], [-26, 8], [12, 14]], C.ivory);
      b.disc(16, 0, 9, C.void, C.gold, 4);
    },
    // Hâte : un sablier dans un anneau.
    zenith_anchor(b, swing, hit) {
      b.arc(0, 0, 46, 0, TAU, C.line, 11); b.arc(0, 0, 46, 0, TAU, C.gold, 6);
      const lean = swing * 0.35;
      [0, 1, 2].forEach(index => b.shard(Math.cos(lean + (index * TAU / 3)) * 46, Math.sin(lean + (index * TAU / 3)) * 46, 11, C.light));
      b.poly([[-24, -34], [24, -34], [4, 0], [24, 34], [-24, 34], [-4, 0]], C.ivory);
      b.poly([[-12, -24], [12, -24], [0, -4]], C.void, null);
      b.poly([[-18, 30], [18, 30], [0, hit ? 4 : 12]], C.void, null);
    },
    // Bombe : une sphère noire mal contenue.
    zenith_charge(b, swing, hit) {
      b.rod([[-14, 30], [-20 + (swing * 10), 48]], 5, C.deep); b.rod([[14, 30], [20 - (swing * 10), 48]], 5, C.deep);
      b.orb(0, 0, 36);
      b.arc(0, 0, 36, 3.5, 5.6, C.ivory, 13); b.arc(0, 0, 36, 0.35, 2.5, C.shade, 13);
      b.arc(0, 0, 44, 3.5, 5.6, C.line, 3); b.arc(0, 0, 44, 0.35, 2.5, C.line, 3);
      b.shard(0, 0, hit ? 20 : 14);
    },
    // Renvoi : un miroir en pied.
    zenith_mirror(b, swing, hit) {
      b.rod([[-12, 38], [-18 + (swing * 6), 54]], 5, C.deep); b.rod([[12, 38], [18 - (swing * 6), 54]], 5, C.deep);
      b.poly([[-26, -40], [0, -56], [26, -40], [26, 40], [-26, 40]], C.gold, C.line, 4);
      b.poly([[-17, -34], [0, -45], [17, -34], [17, 31], [-17, 31]], hit ? C.light : '#dbeafe', C.line, 2);
      b.poly([[-17, 6], [17, -26], [17, -10], [-17, 22]], '#ffffff', null);
      b.disc(0, 2, 7, C.void, null);
    },
    // Première Générale : deux jambes de compas, une équerre.
    general_equerre(b, swing, hit) {
      b.rod([[0, -6], [-26 - (swing * 3), 54]], 8, C.ivory); b.rod([[0, -6], [26 + (swing * 3), 54]], 8, C.ivory);
      b.rod([[-18, 28], [18, 28]], 4);
      b.poly([[-22, -30], [0, -40], [22, -30], [14, 6], [-14, 6]], C.ivory); b.poly([[-22, -30], [0, -40], [-2, 6], [-14, 6]], C.shade, null);
      b.disc(0, -44, 12, C.void, C.gold, 4);
      b.poly([[-12, -52], [0, -62], [12, -52], [0, -56]], C.gold);
      const y = hit ? -40 : -18;
      b.rod([[16, -22], [40, y]], 5, C.ivory); b.rod([[34, y - 18], [34, y + 20], [58, y + 20]], 5);
      b.rod([[-16, -22], [-36, 2]], 5, C.ivory);
    },
    // Deuxième Générale : la robe-sablier et le cadran.
    general_solstice(b, swing, hit) {
      b.arc(0, -22, 36, 0, TAU, C.line, 9); b.arc(0, -22, 36, 0, TAU, C.gold, 5);
      const hand = hit ? -0.4 : (swing * 0.5) - 1.6;
      b.line([[0, -22], [Math.cos(hand) * 34, -22 + (Math.sin(hand) * 34)]], C.light, 4);
      b.poly([[-20, -28], [20, -28], [6, 4], [36, 56], [-36, 56], [-6, 4]], C.ivory);
      b.poly([[-20, -28], [0, -28], [-2, 56], [-36, 56], [-6, 4]], C.shade, null);
      b.line([[-20, 34], [20, 34]], C.gold, 5); b.disc(0, 4, 8, C.gold, C.line, 3);
      b.disc(0, -38, 13, C.void, C.ivory, 5);
      b.rod([[18, -20], [42, hit ? -34 : -4]], 5, C.ivory); b.rod([[-18, -20], [-42, hit ? -34 : -4]], 5, C.ivory);
    },
    // Troisième Générale : l’éclipse, un croissant noir plus grand qu’elle.
    general_nadir(b, swing, hit) {
      b.disc(-6, -8, 48, C.void, C.gold, 4);
      b.arc(-6, -8, 40, 0.6 + (swing * 0.2), 3.4 + (swing * 0.2), C.glow, 3);
      b.poly([[-16, -20], [16, -20], [26, 56], [4, 48], [-26, 56]], C.ivory); b.poly([[-16, -20], [-2, -20], [-2, 50], [-26, 56]], C.shade, null);
      b.poly([[-26, -24], [0, -34], [26, -24], [16, -8], [-16, -8]], C.gold);
      b.disc(0, -40, 13, C.void, C.ivory, 5);
      b.rod([[18, -14], [hit ? 46 : 38, hit ? -30 : 6]], 6, C.ivory); b.orb(hit ? 46 : 40, hit ? -32 : 8, 12);
      b.poly([[-12, -52], [-4, -64], [0, -54], [4, -64], [12, -52]], C.gold);
    }
  };

  function paint(ctx, id, frame, pose) {
    const painter = PAINTERS[id];
    if (!painter) return false;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    painter(brush(ctx), Math.sin((frame / COLUMNS) * TAU), pose === 'attack');
    ctx.restore();
    return true;
  }

  const atlases = new Map();
  // Une planche dessinée une fois : rangées 1 (marche) et 2 (attaque), comme les planches « state_rows ».
  function atlas(id) {
    if (atlases.has(id)) return atlases.get(id);
    if (!PAINTERS[id] || typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
    const canvas = document.createElement('canvas');
    canvas.width = CELL * COLUMNS;
    canvas.height = CELL * 4;
    const ctx = canvas.getContext?.('2d');
    if (!ctx) return null;
    POSES.forEach((pose, row) => {
      for (let frame = 0; frame < COLUMNS; frame++) {
        ctx.setTransform(1, 0, 0, 1, (frame + 0.5) * CELL, (row + 1.5) * CELL);
        paint(ctx, id, frame, pose);
        // La rangée 3 sert au moteur pour la dernière phase d’un boss.
        if (pose === 'attack') { ctx.setTransform(1, 0, 0, 1, (frame + 0.5) * CELL, 3.5 * CELL); paint(ctx, id, frame, pose); }
      }
    });
    canvas.complete = true;
    atlases.set(id, canvas);
    return canvas;
  }

  root.INFERNAL_CITY_ECLIPSE_ART = Object.freeze({ CELL, COLUMNS, ids: Object.freeze(Object.keys(PAINTERS)), paint, atlas, palette: C });
})(typeof window !== 'undefined' ? window : globalThis);
