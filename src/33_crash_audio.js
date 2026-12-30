// Choques de barrio. Las tres capas siguen los contactos de la física.
// El choque, la explosión y la voz originales se reproducen por separado.
const crashAudio = (() => {
  const rate = 48000;
  const sounds = new Map();
  const timbres = {
    pana: [962, .127, 110], rappi: [1721, .064, 196], james: [1221, .074, 143],
    norma: [651, .123, 95], yesi: [2049, .108, 130], multa: [1408, .145, 103]
  };

  // Síntesis estéreo con semilla propia. No consume azar de la carrera.
  function render(seconds, paint) {
    const buffer = SND.ac.createBuffer(2, Math.ceil(seconds * rate), rate);
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    function layer(delay, duration, amp, pan, shape) {
      const from = Math.round(rate * delay), end = Math.min(buffer.length, Math.ceil(from + duration * rate));
      const l = amp * Math.sqrt(1 - pan), r = amp * Math.sqrt(1 + pan);
      for (let i = from; i < end; i++) {
        const t = (i - from) / rate, u = t / duration;
        const sample = shape(t, u) * Math.min(1, t * 1900, (1 - u) * 32);
        left[i] += l * sample;
        right[i] += r * sample;
      }
    }
    paint(layer);
    return buffer;
  }

  function metal(layer, rand, volume) {
    return (delay, amp, hz, pan, duration) => {
      layer(delay, duration, amp * volume, pan, (t, u) => {
        const x = TAU * t * hz * (1 - .018 * u);
        return (Math.sin(x) + .63 * Math.sin(x * 1.62) + .46 * Math.sin(x * 2.319)
          + (rand() - .5) * 4.9 * Math.exp(-16 * u)) * Math.exp(-6.4 * u);
      });
    };
  }

  function prepare() {
    if (!SND.ac || sounds.size) return;
    // Hay cuatro texturas compartidas por los seis pilotos. El cuerpo del
    // golpe varía según el vehículo, los rebotes tienen un timbre por piloto.
    const textures = new Map();
    for (const [ch, [hz, decay, body]] of Object.entries(timbres)) {
      const seed = 8493 + ch.charCodeAt(1) * 13;
      const next = RNG(seed);
      let offset = 0;
      const rand = () => { offset++; return next(); };
      let parts = textures.get(seed);
      if (!parts) {
        function attack(mass, noise) {
          return render(.151, layer => {
            layer(0, .151, .68, 0, (t, u) => {
              const p = TAU * mass * (51 * t + 1.93 * (1 - Math.exp(-t * 69)) + .24 * (1 - Math.exp(-t * 850)));
              return Math.tanh(1.18 * Math.sin(p) + .25 * Math.sin(p * 2.08)) * Math.exp(-u * 4.65);
            });
            layer(0, .059, .38, .16, (t, u) => {
              const p = TAU * t * mass * (1 - .125 * u);
              return (Math.sin(p * 395) * .68 + Math.sin(p * 897) * .59 + Math.sin(p * 1764) * .41
                + (noise() - .5) * 1.2) * Math.exp(-u * 4.6);
            });
          });
        }
        parts = { car: attack(1, rand), truck: attack(.87, RNG(seed)) };
        parts.shards = render(.271, layer => {
          const fleck = metal(layer, rand, 1.16);
          fleck(.013, .148, 1413, -.35, .064);
          fleck(.028, .103, 713, .4, .058);
          const spray = metal(layer, rand, 1.58);
          spray(.112, .092, 2287, .66, .069);
          spray(.16, .073, 2952, -.78, .091);
          spray(.193, .058, 1645, .78, .078);
        });
        parts.wheel = render(.103, layer => {
          layer(0, .103, .15, -.67, (t, u) => Math.sin(TAU * 99 * t * (1.4 - .65 * u)) * Math.exp(-u * 6));
          layer(0, .087, .045, -.72, (t, u) => (rand() - .5) * Math.exp(-u * 4));
          metal(layer, rand, 1.96)(.012, .023, 1341, -.71, .059);
        });
        parts.offset = offset;
        textures.set(seed, parts);
      } else {
        // Llegar al mismo punto de la secuencia que al sintetizar la textura.
        for (let i = 0; i < parts.offset; i++) next();
      }
      const bounce = render(.43, layer => {
        layer(0, .122, .37, .17, (t, u) => Math.sin(TAU * body * (t * .53 + .014 * (1 - Math.exp(-81 * t)))) * Math.exp(-u * 4));
        const fleck = metal(layer, next, 1.96);
        fleck(.052, .102, hz, .42, decay);
        fleck(.135, .084, hz * 1.39, -.72, decay * .79);
        fleck(.242, .073, hz * 1.02, .74, decay * .7);
        fleck(.307, .052, hz * 1.04, .83, decay * .63);
        fleck(.347, .032, hz * 1.05, .86, decay * .56);
      });
      sounds.set(ch, { ...parts, bounce });
    }
  }

  function play(r, side, event, heavy) {
    const ac = SND.ac, parts = sounds.get(r.ch);
    if (!ac || !parts || !SND.sg || !OPT.sfx || !G || G.demo || r.human < 0 ||
        ac.state !== 'running' || SCR !== S_Race || S_Race.pause) return;
    const players = G.humans.length, now = ac.currentTime;
    let out = SND.sg;
    if (players > 1) {
      const mix = ac.createGain();
      mix.gain.value = 1 / Math.sqrt(players);
      if (ac.createStereoPanner) {
        const pan = ac.createStereoPanner();
        pan.pan.value = r.human & 1 ? .42 : -.42;
        mix.connect(pan); pan.connect(out);
      } else mix.connect(out);
      out = mix;
    }
    // Invertir el panorama del impacto sin duplicar las muestras.
    if (side < 0) {
      const split = ac.createChannelSplitter(2), merge = ac.createChannelMerger(2);
      split.connect(merge, 0, 1); split.connect(merge, 1, 0);
      merge.connect(out);
      out = split;
    }
    function start(buffer, volume = 1) {
      const src = ac.createBufferSource();
      src.buffer = buffer;
      if (volume === 1) src.connect(out);
      else {
        const gain = ac.createGain();
        gain.gain.value = volume;
        src.connect(gain); gain.connect(out);
      }
      src.start(now);
    }
    if (event === 'impact') {
      start(heavy ? parts.truck : parts.car, (r.cv > 72 ? 1.09 : 1) * (heavy ? 1.06 : 1));
      start(parts.shards);
    } else start(parts[event]);
  }
  return { prepare, play };
})();

function prepareCrashAudio() { crashAudio.prepare(); }
function playCrashImpact(r, side, heavy) { crashAudio.play(r, side, 'impact', heavy); }
function playCrashWheel(r, side) { crashAudio.play(r, side, 'wheel'); }
function playCrashBounce(r, side) { crashAudio.play(r, side, 'bounce'); }
