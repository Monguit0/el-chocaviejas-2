// Una oferta por racha, independiente del multiplicador y del reloj de 4 s.
// El jugador conserva los puntos de la carrera incluso si pierde el extra.
const COMBO_RULES = { threshold: 6, seconds: 3, prize: 1500, maxPrize: 6000 };

function combo(r, n = 1) {
  const before = r.mult;
  r.combo += n;
  r.cT = 4;
  r.maxC = Math.max(r.maxC, r.combo);
  if (r.human < 0 || r.done) return;
  const v = view(r);
  if (v) v.impact = v.t;
  comboSfx(r, 'hit');
  if (r.mult > before) {
    if (v) v.tier = v.t;
    comboSfx(r, 'tier');
    if (r.mult === 3) vo('combo', r);
    if (r.mult === 5) vo('brutal', r);
    if (r.mult === 8) vo('leyenda', r);
  }
  if (r.combo < COMBO_RULES.threshold || r.wagerUsed || r.inv > 0 || r.ext > 0 ||
      r.st === 'crash' || G.mode === 'tut' || G.demo || G.auto || G.state !== 'run') return;
  r.wagerUsed = true;
  // Si el combo se armó en el aire, el reloj arranca al aterrizar.
  r.wager = { phase: 'waiting', amount: COMBO_RULES.prize, jump: null };
}

function breakCombo(r) {
  r.combo = 0;
  r.wagerUsed = false;
  if (r.wager && r.wager.phase !== 'pay' && r.wager.phase !== 'loss') {
    setWagerPhase(r, 'loss');
  }
}

function setWagerPhase(r, phase) {
  const w = r.wager;
  w.phase = phase;
  w.changed = view(r)?.t ?? G.t;
  w.jump = null;
  if (phase === 'decision') {
    w.timer = COMBO_RULES.seconds;
    w.ticks = Math.round(w.timer / DT);
    w.beep = 4;
    if (w.amount > COMBO_RULES.prize) comboSfx(r, 'tier');
  } else if (phase === 'risk') {
    w.jump = r.stunts;
    comboSfx(r, 'risk');
  } else if (phase === 'pay') {
    // Es un monto fijo. score() volvería a multiplicarlo por la racha.
    r.score += w.amount;
    comboSfx(r, 'pay');
  } else if (phase === 'loss') {
    comboSfx(r, 'loss');
  }
}

// Se llama después de resolver todos los choques del paso de física. La pausa,
// el hitstop y los cuadros de dibujo adicionales no consumen la oferta.
function stepWager(r) {
  const w = r.wager;
  if (!w) return;
  if (w.phase === 'pay' || w.phase === 'loss') {
    if ((view(r)?.t ?? G.t) - w.changed > 1.94) r.wager = null;
    return;
  }
  const finish = r.done || (G.mode === 'inf' && r.z > G.tr.len);
  if (w.phase === 'risk') {
    // Un rebote sigue siendo el mismo vuelo. Ni el casco ni activar Éxtasis
    // rescatan una apuesta fallida. La caída se resuelve antes que la meta.
    if (w.jump.ground && w.jump.perfect) {
      w.amount *= 2;
      setWagerPhase(r, finish || r.ext > 0 || w.amount >= COMBO_RULES.maxPrize ? 'pay' : 'decision');
    } else if (!r.y || w.jump !== r.stunts || w.jump.ground) {
      setWagerPhase(r, 'loss');
    } else if (finish) setWagerPhase(r, 'pay');
    return;
  }
  if (finish || r.ext > 0) {
    setWagerPhase(r, 'pay');
    return;
  }
  if (w.phase === 'waiting') {
    if (!r.y) setWagerPhase(r, 'decision');
    return;
  }
  w.timer = --w.ticks * DT;
  if (!w.ticks) setWagerPhase(r, 'pay');
  else if (w.timer <= w.beep * .245) {
    w.beep--;
    comboSfx(r, 'tick');
  }
}
