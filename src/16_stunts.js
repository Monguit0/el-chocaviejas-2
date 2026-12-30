// La ventana dura diez pasos de física. La barra anticipa la caída con el
// mismo integrador que stepAir, incluso en rampas y rebotes de distinta altura.
const LAND_STEPS = 10;
function landingSteps(r) {
  const v = r.vy + GRAV * DT / 2;
  return Math.ceil((v + Math.sqrt(v * v + 2 * GRAV * Math.max(0,r.y))) / (GRAV * DT));
}

function resetStunts(r) {
  r.stunts = null;
  r.jumpAudio = null;
  r.js = null;
  r.tn = 0;
}

function beginStunt(r) {
  if (r.human < 0 || G.demo) {
    sfx('nearmiss', r, .8, .8);
    return;
  }
  const v = view(r);
  if (v && v.co && ['¡SÚPER SALTO!', '¡SÚPER RAMPA!', '¡VOLÁ!'].includes(v.co.s)) v.co = null;
  if (r.jumpAudio) {
    // El despegue conserva el ataque original. Sólo se atenúa su cola al iniciar el truco.
    r.jumpAudio.setTargetAtTime(.24, SND.ac.currentTime, .032);
    r.jumpAudio = null;
  }
  const st = r.stunts || (r.stunts = {points:0, count:0, tap:null, ras:false});
  st.start = G.t;
  // Saltar solo no arriesga el extra. Hace falta iniciar un truco.
  if (r.wager?.phase === 'decision' && r.inv <= 0) setWagerPhase(r, 'risk');
  trickTakeSound(r);
}

function completeStunt(r, points, ras) {
  const st = r.stunts;
  if (!st) return;
  st.count = r.tn;
  st.key = r.trK;
  st.points += points;
  st.ras ||= ras;
  st.catchT = G.t;
  trickCatchSound(r);
}

function tryLanding(r) {
  const st = r.stunts;
  if (!st || st.ground || r.slam || r.done || r.y <= 0 || r.vy >= 0) return false;
  // Una oportunidad por descenso. No convertir el toque de precisión en otro salto.
  if (st.tap == null) st.tap = landingSteps(r);
  r.jb = 0;
  return true;
}

function landStunt(r, finished) {
  const st = r.stunts;
  if (!st || r.done) return;
  st.ground = G.t;
  st.perfect = finished && st.tap > 0 && st.tap <= LAND_STEPS;
  if (st.perfect) {
    r.stat.perfects = (r.stat.perfects || 0) + 1;
    st.points += score(r, 500 * Math.min(3, st.count));
    r.turbo = Math.max(r.turbo, 1.15 + .15 * Math.min(3, st.count));
    adren(r, 6);
    shake(r, .18);
  }
  trickLandSound(r, st.perfect);
}
