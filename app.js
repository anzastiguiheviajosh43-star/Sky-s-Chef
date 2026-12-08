/* ==== js/core/storage.js ==== */
/* StorageModule: guarda el progreso en el dispositivo (localStorage) */
window.Storage = (function () {
  const KEY = 'skys_chef_v1';
  return {
    load() { try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } },
    save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} },
    clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
})();

/* ==== js/core/audio.js ==== */
/* AudioSynth: efectos 8-bit generados en el momento, sin archivos */
window.Sfx = (function () {
  let ctx = null, on = true;
  const ensure = () => { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) ctx = new A(); } };
  function tone(freqs, type, dur, vol) {
    if (!on) return; ensure(); if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.connect(g); g.connect(ctx.destination);
    freqs.forEach((f, i) => o.frequency.setValueAtTime(f, t + i * dur / freqs.length));
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  }
  const S = {
    click: () => tone([660, 880], 'square', 0.07, 0.06),
    add: () => tone([520, 780], 'square', 0.09, 0.07),
    ready: () => tone([784, 988, 1175], 'square', 0.24, 0.07),
    serve: () => tone([523, 659, 784, 1046], 'square', 0.32, 0.08),
    coin: () => tone([988, 1319], 'square', 0.14, 0.06),
    buzz: () => tone([180, 120], 'sawtooth', 0.2, 0.07),
    angry: () => tone([300, 200, 140], 'sawtooth', 0.35, 0.07),
    win: () => tone([523, 659, 784, 1046, 1319], 'square', 0.6, 0.08),
    lose: () => tone([392, 330, 262, 196], 'triangle', 0.7, 0.09)
  };
  return { play: (k) => { try { if (ctx && ctx.state === 'suspended') ctx.resume(); S[k] && S[k](); } catch (e) {} },
    unlock() { try { ensure(); if (ctx && ctx.state !== 'running') ctx.resume(); } catch (e) {} }, set: (v) => { on = v; }, get on() { return on; } };
})();

/* Música de fondo en todo el juego: al terminar una pista entra otra al azar.
   Arranca con el primer toque (los navegadores no dejan sonar antes). */
window.Music = (function () {
  /* Un solo reproductor que se reutiliza: en iPhone, un audio nuevo creado sin toque no suena,
     por eso al terminar una canción se cambia la pista en el mismo reproductor. */
  const TRACKS = ['vuelo1.mp3', 'vuelo2.mp3', 'vuelo3.mp3'];
  const VOL = 0.4;
  const a = new Audio(); a.preload = 'auto'; a.volume = VOL;
  let on = true, started = false, held = false, duckT = null, last = -1;
  function pick() { let i = Math.floor(Math.random() * TRACKS.length); if (TRACKS.length > 1 && i === last && Math.random() < 0.5) i = (i + 1) % TRACKS.length; last = i; return TRACKS[i]; }
  function play() { if (on && !held && !document.hidden) a.play().catch(() => {}); }
  function next() { a.src = pick(); a.currentTime = 0; play(); }
  a.addEventListener('ended', next);
  a.addEventListener('error', () => setTimeout(next, 500));
  function start() { if (started) return; started = true; next(); }
  /* en iPhone el permiso para sonar llega al SOLTAR el dedo (touchend/click), no al apoyarlo */
  const GESTURES = ['pointerup', 'touchend', 'click', 'keydown'];
  function kick() { window.Sfx && Sfx.unlock && Sfx.unlock(); if (!started) start(); else if (a.paused || a.ended) { if (a.ended || !a.src) next(); else play(); } }
  GESTURES.forEach(ev => addEventListener(ev, kick, { capture: true, passive: true }));
  /* respaldo: si se quedó parada sin razón, la vuelve a poner */
  setInterval(() => { if (started && on && !held && !document.hidden && (a.paused || a.ended)) { if (a.ended || (a.duration && a.currentTime >= a.duration - 0.3)) next(); else play(); } }, 2000);
  return {
    start, _el: a,
    duck(v = 0.15, ms = 0) { clearTimeout(duckT); a.volume = v; if (ms) duckT = setTimeout(() => a.volume = VOL, ms); },
    unduck() { clearTimeout(duckT); a.volume = VOL; },
    pause() { held = true; a.pause(); },
    resume() { held = false; play(); },
    set(v) { on = v; v ? play() : a.pause(); }
  };
})();

/* ==== js/data/layout.js ==== */
// Generado desde los mockups: coordenadas en el escenario de 1776x1168
window.LAYOUT = {
 "menu": {
  "patch": {
   "lvl": {
    "x": 405,
    "y": 36,
    "w": 123,
    "h": 56,
    "bg": "#2a1a40"
   },
   "xp": {
    "x": 404,
    "y": 92,
    "w": 153,
    "h": 22,
    "bg": "#faa351"
   },
   "coins": {
    "x": 1150,
    "y": 38,
    "w": 140,
    "h": 64,
    "bg": "#2a1a40"
   },
   "gems": {
    "x": 1476,
    "y": 38,
    "w": 82,
    "h": 64,
    "bg": "#2a1a40"
   }
  },
  "hot": {
   "avatar": {
    "x": 150,
    "y": 15,
    "w": 150,
    "h": 145
   },
   "coinsPlus": {
    "x": 1290,
    "y": 30,
    "w": 60,
    "h": 78
   },
   "gemsPlus": {
    "x": 1555,
    "y": 30,
    "w": 60,
    "h": 78
   },
   "gear": {
    "x": 1632,
    "y": 18,
    "w": 116,
    "h": 114
   },
   "jugar": {
    "x": 585,
    "y": 645,
    "w": 700,
    "h": 215
   },
   "recompensas": {
    "x": 55,
    "y": 925,
    "w": 377,
    "h": 220
   },
   "logros": {
    "x": 495,
    "y": 925,
    "w": 377,
    "h": 220
   },
   "recetas": {
    "x": 920,
    "y": 925,
    "w": 382,
    "h": 220
   },
   "tienda": {
    "x": 1360,
    "y": 925,
    "w": 368,
    "h": 220
   },
   "alert": {
    "x": 316,
    "y": 900,
    "w": 124,
    "h": 120
   }
  }
 },
 "recomp": {
  "patch": {
   "lvl": {
    "x": 405,
    "y": 36,
    "w": 123,
    "h": 56,
    "bg": "#301e42"
   },
   "xp": {
    "x": 404,
    "y": 92,
    "w": 153,
    "h": 22,
    "bg": "#fab23f"
   },
   "coins": {
    "x": 1150,
    "y": 38,
    "w": 140,
    "h": 64,
    "bg": "#301e42"
   },
   "gems": {
    "x": 1476,
    "y": 38,
    "w": 82,
    "h": 64,
    "bg": "#301e42"
   },
   "chk1": {
    "x": 276,
    "y": 478,
    "w": 64,
    "h": 59,
    "bg": "#d7ae89"
   },
   "chk2": {
    "x": 492,
    "y": 478,
    "w": 64,
    "h": 59,
    "bg": "#dcb088"
   },
   "chk3": {
    "x": 710,
    "y": 478,
    "w": 64,
    "h": 59,
    "bg": "#f78866"
   },
   "chk4": {
    "x": 933,
    "y": 478,
    "w": 64,
    "h": 59,
    "bg": "#fbdcac"
   },
   "chk5": {
    "x": 1153,
    "y": 478,
    "w": 64,
    "h": 59,
    "bg": "#fbdcac"
   },
   "chk6": {
    "x": 1370,
    "y": 478,
    "w": 64,
    "h": 59,
    "bg": "#fbdcac"
   },
   "chk7": {
    "x": 1593,
    "y": 478,
    "w": 64,
    "h": 59,
    "bg": "#fbd6a2"
   },
   "chip2": {
    "x": 372,
    "y": 790,
    "w": 163,
    "h": 50,
    "bg": "#4f474f"
   },
   "chip3": {
    "x": 588,
    "y": 792,
    "w": 184,
    "h": 60,
    "bg": "#fae7bb"
   },
   "chip4": {
    "x": 810,
    "y": 790,
    "w": 175,
    "h": 50,
    "bg": "#7f6e5c"
   },
   "chip5": {
    "x": 1030,
    "y": 790,
    "w": 172,
    "h": 50,
    "bg": "#7f6e5c"
   },
   "chip6": {
    "x": 1250,
    "y": 790,
    "w": 170,
    "h": 50,
    "bg": "#7f6e5c"
   },
   "chip7": {
    "x": 1466,
    "y": 790,
    "w": 174,
    "h": 50,
    "bg": "#805b50"
   },
   "btn": {
    "x": 690,
    "y": 1012,
    "w": 420,
    "h": 86,
    "bg": "#fabc57"
   }
  },
  "hot": {
   "avatar": {
    "x": 150,
    "y": 15,
    "w": 150,
    "h": 145
   },
   "coinsPlus": {
    "x": 1290,
    "y": 30,
    "w": 60,
    "h": 78
   },
   "gemsPlus": {
    "x": 1555,
    "y": 30,
    "w": 60,
    "h": 78
   },
   "gear": {
    "x": 1632,
    "y": 18,
    "w": 116,
    "h": 114
   },
   "reclamar": {
    "x": 630,
    "y": 995,
    "w": 530,
    "h": 123
   }
  }
 },
 "logros": {
  "patch": {
   "lvl": {
    "x": 405,
    "y": 36,
    "w": 123,
    "h": 56,
    "bg": "#301f46"
   },
   "xp": {
    "x": 404,
    "y": 92,
    "w": 153,
    "h": 22,
    "bg": "#fbb948"
   },
   "coins": {
    "x": 1150,
    "y": 38,
    "w": 140,
    "h": 64,
    "bg": "#29193e"
   },
   "gems": {
    "x": 1476,
    "y": 38,
    "w": 82,
    "h": 64,
    "bg": "#29193e"
   },
   "t1": {
    "x": 815,
    "y": 308,
    "w": 465,
    "h": 67,
    "bg": "#2e2446"
   },
   "t2": {
    "x": 815,
    "y": 522,
    "w": 485,
    "h": 70,
    "bg": "#2e2446"
   },
   "b1": {
    "x": 814,
    "y": 422,
    "w": 426,
    "h": 38,
    "bg": "#fbb948"
   },
   "b2": {
    "x": 814,
    "y": 636,
    "w": 426,
    "h": 38,
    "bg": "#fbb948"
   },
   "b3": {
    "x": 814,
    "y": 850,
    "w": 426,
    "h": 39,
    "bg": "#29193e"
   },
   "b4": {
    "x": 814,
    "y": 1066,
    "w": 426,
    "h": 38,
    "bg": "#fbb948"
   },
   "n1": {
    "x": 1262,
    "y": 415,
    "w": 108,
    "h": 47,
    "bg": "#2e2446"
   },
   "n2": {
    "x": 1262,
    "y": 630,
    "w": 108,
    "h": 47,
    "bg": "#2e2446"
   },
   "n3": {
    "x": 1250,
    "y": 845,
    "w": 120,
    "h": 47,
    "bg": "#2e2446"
   },
   "n4": {
    "x": 1290,
    "y": 1060,
    "w": 80,
    "h": 47,
    "bg": "#2e2446"
   },
   "r1": {
    "x": 1440,
    "y": 335,
    "w": 200,
    "h": 95,
    "bg": "#412c4a"
   },
   "r2": {
    "x": 1440,
    "y": 550,
    "w": 200,
    "h": 95,
    "bg": "#412c4a"
   },
   "r3": {
    "x": 1440,
    "y": 765,
    "w": 200,
    "h": 95,
    "bg": "#412c4a"
   },
   "r4": {
    "x": 1440,
    "y": 980,
    "w": 200,
    "h": 95,
    "bg": "#412c4a"
   }
  },
  "hot": {
   "avatar": {
    "x": 150,
    "y": 15,
    "w": 150,
    "h": 145
   },
   "coinsPlus": {
    "x": 1290,
    "y": 30,
    "w": 60,
    "h": 78
   },
   "gemsPlus": {
    "x": 1555,
    "y": 30,
    "w": 60,
    "h": 78
   },
   "gear": {
    "x": 1632,
    "y": 18,
    "w": 116,
    "h": 114
   },
   "volver": {
    "x": 55,
    "y": 1045,
    "w": 263,
    "h": 83
   },
   "r1": {
    "x": 1428,
    "y": 325,
    "w": 224,
    "h": 115
   },
   "r2": {
    "x": 1428,
    "y": 540,
    "w": 224,
    "h": 115
   },
   "r3": {
    "x": 1428,
    "y": 755,
    "w": 224,
    "h": 115
   },
   "r4": {
    "x": 1428,
    "y": 970,
    "w": 224,
    "h": 115
   }
  }
 },
 "mapa": {
  "patch": {
   "coins": {
    "x": 1140,
    "y": 75,
    "w": 165,
    "h": 61,
    "bg": "#2a2241"
   },
   "gems": {
    "x": 1425,
    "y": 75,
    "w": 123,
    "h": 61,
    "bg": "#2a2241"
   },
   "tokioA": {
    "x": 195,
    "y": 918,
    "w": 150,
    "h": 58,
    "bg": "#f9dfaf"
   },
   "tokio": {
    "x": 155,
    "y": 985,
    "w": 237,
    "h": 52,
    "bg": "#e7a865"
   },
   "ny": {
    "x": 752,
    "y": 695,
    "w": 216,
    "h": 53,
    "bg": "#ecb770"
   },
   "londres": {
    "x": 1345,
    "y": 746,
    "w": 232,
    "h": 54,
    "bg": "#e7a865"
   }
  },
  "hot": {
   "back": {
    "x": 55,
    "y": 60,
    "w": 120,
    "h": 90
   },
   "home": {
    "x": 1608,
    "y": 55,
    "w": 118,
    "h": 95
   },
   "tokio": {
    "x": 115,
    "y": 545,
    "w": 310,
    "h": 520
   },
   "ny": {
    "x": 715,
    "y": 310,
    "w": 285,
    "h": 460
   },
   "londres": {
    "x": 1310,
    "y": 340,
    "w": 300,
    "h": 480
   }
  }
 },
 "recetas": {
  "patch": {
   "coins": {
    "x": 1225,
    "y": 28,
    "w": 165,
    "h": 65,
    "bg": "#2c1e44"
   },
   "gems": {
    "x": 1490,
    "y": 28,
    "w": 115,
    "h": 65,
    "bg": "#2c1e44"
   },
   "title": {
    "x": 300,
    "y": 268,
    "w": 365,
    "h": 94,
    "bg": "#feddb4"
   },
   "art": {
    "x": 190,
    "y": 362,
    "w": 652,
    "h": 566,
    "bg": "#ebb082"
   },
   "tag": {
    "x": 314,
    "y": 946,
    "w": 346,
    "h": 42,
    "bg": "#fab144"
   },
   "ing": {
    "x": 975,
    "y": 422,
    "w": 420,
    "h": 58,
    "bg": "#fedeb7"
   },
   "ingIcons": {
    "x": 1395,
    "y": 398,
    "w": 233,
    "h": 82,
    "bg": "#fdddb6"
   },
   "time": {
    "x": 1352,
    "y": 488,
    "w": 110,
    "h": 59,
    "bg": "#fedeb7"
   },
   "price": {
    "x": 1225,
    "y": 555,
    "w": 257,
    "h": 55,
    "bg": "#ffdfb9"
   },
   "diff": {
    "x": 1165,
    "y": 615,
    "w": 313,
    "h": 67,
    "bg": "#ffdfb9"
   },
   "steps": {
    "x": 972,
    "y": 730,
    "w": 660,
    "h": 212,
    "bg": "#fedeb7"
   }
  },
  "hot": {
   "tab0": {
    "x": 118,
    "y": 135,
    "w": 280,
    "h": 87
   },
   "tab1": {
    "x": 410,
    "y": 135,
    "w": 232,
    "h": 87
   },
   "tab2": {
    "x": 650,
    "y": 135,
    "w": 298,
    "h": 87
   },
   "tab3": {
    "x": 955,
    "y": 135,
    "w": 287,
    "h": 87
   },
   "tab4": {
    "x": 1250,
    "y": 135,
    "w": 305,
    "h": 87
   },
   "cocinar": {
    "x": 970,
    "y": 948,
    "w": 655,
    "h": 84
   },
   "atras": {
    "x": 520,
    "y": 1085,
    "w": 210,
    "h": 73
   },
   "notas": {
    "x": 770,
    "y": 1085,
    "w": 205,
    "h": 73
   },
   "mejoras": {
    "x": 1015,
    "y": 1085,
    "w": 228,
    "h": 73
   },
   "home": {
    "x": 1645,
    "y": 18,
    "w": 103,
    "h": 90
   }
  }
 },
 "pausa": {
  "patch": {
   "timer": {
    "x": 312,
    "y": 40,
    "w": 160,
    "h": 72,
    "bg": "#20152b"
   },
   "obj": {
    "x": 710,
    "y": 40,
    "w": 280,
    "h": 72,
    "bg": "#20152b"
   },
   "coins": {
    "x": 1232,
    "y": 40,
    "w": 176,
    "h": 72,
    "bg": "#20152b"
   },
   "gems": {
    "x": 1596,
    "y": 40,
    "w": 102,
    "h": 72,
    "bg": "#20152b"
   },
   "status": {
    "x": 648,
    "y": 385,
    "w": 480,
    "h": 61,
    "bg": "#5f2f28"
   }
  },
  "hot": {
   "continuar": {
    "x": 595,
    "y": 475,
    "w": 590,
    "h": 105
   },
   "reiniciar": {
    "x": 595,
    "y": 610,
    "w": 590,
    "h": 105
   },
   "mejoras": {
    "x": 595,
    "y": 745,
    "w": 590,
    "h": 105
   },
   "salir": {
    "x": 595,
    "y": 880,
    "w": 590,
    "h": 105
   }
  }
 },
 "gameA": {
  "patch": {
   "timer": {
    "x": 303,
    "y": 31,
    "w": 167,
    "h": 72,
    "bg": "#2f203f"
   },
   "obj": {
    "x": 710,
    "y": 35,
    "w": 294,
    "h": 65,
    "bg": "#2f203f"
   },
   "coins": {
    "x": 1233,
    "y": 31,
    "w": 180,
    "h": 72,
    "bg": "#2f203f"
   },
   "gems": {
    "x": 1593,
    "y": 31,
    "w": 107,
    "h": 72,
    "bg": "#2f203f"
   }
  }
 },
 "gameB": {
  "patch": {
   "timer": {
    "x": 303,
    "y": 31,
    "w": 167,
    "h": 72,
    "bg": "#2e1f3e"
   },
   "obj": {
    "x": 710,
    "y": 35,
    "w": 294,
    "h": 65,
    "bg": "#2e1f3e"
   },
   "coins": {
    "x": 1233,
    "y": 31,
    "w": 180,
    "h": 72,
    "bg": "#2e1f3e"
   },
   "gems": {
    "x": 1593,
    "y": 31,
    "w": 107,
    "h": 72,
    "bg": "#2e1f3e"
   }
  }
 },
 "game": {
  "hot": {
   "pause": {
    "x": 32,
    "y": 15,
    "w": 116,
    "h": 107
   }
  }
 },
 "slots": {
  "gameA": [
   {
    "x": 338,
    "y": 205,
    "w": 296,
    "h": 217,
    "side": "L"
   },
   {
    "x": 370,
    "y": 602,
    "w": 273,
    "h": 199,
    "side": "L"
   },
   {
    "x": 1152,
    "y": 205,
    "w": 282,
    "h": 203,
    "side": "R"
   },
   {
    "x": 1161,
    "y": 573,
    "w": 263,
    "h": 210,
    "side": "R"
   }
  ],
  "gameB": [
   {
    "x": 194,
    "y": 380,
    "w": 218,
    "h": 162,
    "side": "L"
   },
   {
    "x": 560,
    "y": 323,
    "w": 185,
    "h": 141,
    "side": "L"
   },
   {
    "x": 513,
    "y": 545,
    "w": 185,
    "h": 136,
    "side": "L"
   },
   {
    "x": 393,
    "y": 658,
    "w": 208,
    "h": 157,
    "side": "L"
   },
   {
    "x": 1034,
    "y": 320,
    "w": 187,
    "h": 139,
    "side": "R"
   },
   {
    "x": 1388,
    "y": 390,
    "w": 208,
    "h": 157,
    "side": "R"
   },
   {
    "x": 1080,
    "y": 566,
    "w": 164,
    "h": 115,
    "side": "R"
   },
   {
    "x": 1179,
    "y": 678,
    "w": 209,
    "h": 156,
    "side": "R"
   }
  ]
 },
 "results": {
  "img": {
   "x": 191,
   "y": 178,
   "w": 1394,
   "h": 811
  },
  "stars": [
   {
    "x": 701,
    "y": 396,
    "w": 140,
    "h": 141
   },
   {
    "x": 862,
    "y": 396,
    "w": 140,
    "h": 141
   },
   {
    "x": 1023,
    "y": 396,
    "w": 140,
    "h": 141
   }
  ],
  "title": {
   "x": 576,
   "y": 277,
   "w": 676,
   "h": 104,
   "bg": "#d0223e"
  },
  "score": {
   "x": 976,
   "y": 555,
   "w": 182,
   "h": 65,
   "bg": "#fad3a7"
  },
  "coins": {
   "x": 1036,
   "y": 625,
   "w": 122,
   "h": 63,
   "bg": "#fad3a7"
  },
  "gems": {
   "x": 909,
   "y": 714,
   "w": 156,
   "h": 75,
   "bg": "#eea26f"
  },
  "continuar": {
   "x": 698,
   "y": 833,
   "w": 494,
   "h": 120
  }
 }
};

/* ==== js/data/recipes.js ==== */
/* RecipesData: ingredientes, estaciones y recetas (qué se combina con qué) */
window.INGREDIENTS = {
  ro_tomate: { name: "Tomate", icon: 'ing_ro_tomate', cook: 'plancha', becomes: 'ro_salsa' },
  ro_salsa: { name: "Salsa de tomate", icon: 'ing_ro_tomate_c' },
  ro_espagueti: { name: "Espagueti", icon: 'ing_ro_espagueti', cook: 'olla', becomes: 'ro_espagueti_c' },
  ro_espagueti_c: { name: "Espagueti cocido", icon: 'ing_ro_espagueti_c' },
  ro_laminas: { name: "Láminas de pasta", icon: 'ing_ro_laminas', cook: 'olla', becomes: 'ro_laminas_c' },
  ro_laminas_c: { name: "Láminas cocidas", icon: 'ing_ro_laminas_c' },
  ro_soletas: { name: "Soletas", icon: 'ing_ro_soletas' },
  ro_leche: { name: "Leche y queso", icon: 'ing_ro_leche' },
  ro_cafe: { name: "Café en grano", icon: 'ing_ro_cafe', cook: 'plancha', becomes: 'ro_cafe_c' },
  ro_cafe_c: { name: "Café tostado", icon: 'ing_ro_cafe_c' },
  ri_feijao: { name: "Frijol y carne", icon: 'ing_ri_feijao', cook: 'olla', becomes: 'ri_feijao_c' },
  ri_feijao_c: { name: "Feijão cocido", icon: 'ing_ri_feijao_c' },
  ri_farinha: { name: "Harina de yuca", icon: 'ing_ri_farinha', cook: 'plancha', becomes: 'ri_farinha_c' },
  ri_farinha_c: { name: "Masa horneada", icon: 'ing_ri_farinha_c' },
  ri_frango: { name: "Pollo", icon: 'ing_ri_frango', cook: 'freidora', becomes: 'ri_frango_c' },
  ri_frango_c: { name: "Pollo frito", icon: 'ing_ri_frango_c' },
  ri_picanha: { name: "Picanha", icon: 'ing_ri_picanha', cook: 'plancha', becomes: 'ri_picanha_c' },
  ri_picanha_c: { name: "Picanha asada", icon: 'ing_ri_picanha_c' },
  ri_condensado: { name: "Leche condensada", icon: 'ing_ri_condensado', cook: 'olla', becomes: 'ri_condensado_c' },
  ri_condensado_c: { name: "Dulce de cacao", icon: 'ing_ri_condensado_c' },
  ri_acai: { name: "Açaí y plátano", icon: 'ing_ri_acai' },
  bk_fideos: { name: "Fideos de arroz", icon: 'ing_bk_fideos', cook: 'plancha', becomes: 'bk_fideos_c' },
  bk_fideos_c: { name: "Fideos salteados", icon: 'ing_bk_fideos_c' },
  bk_curry: { name: "Pasta de curry", icon: 'ing_bk_curry', cook: 'olla', becomes: 'bk_curry_c' },
  bk_curry_c: { name: "Curry verde", icon: 'ing_bk_curry_c' },
  bk_hierbas: { name: "Hierbas y ajo", icon: 'ing_bk_hierbas' },
  bk_mango: { name: "Mango y arroz", icon: 'ing_bk_mango' },
  bk_brochetas: { name: "Brochetas", icon: 'ing_bk_brochetas', cook: 'plancha', becomes: 'bk_brochetas_c' },
  bk_brochetas_c: { name: "Brochetas asadas", icon: 'ing_bk_brochetas_c' },
  bk_camaron: { name: "Camarón y limoncillo", icon: 'ing_bk_camaron', cook: 'olla', becomes: 'bk_camaron_c' },
  bk_camaron_c: { name: "Caldo tom yum", icon: 'ing_bk_camaron_c' },
  se_bibim: { name: "Arroz y verduras", icon: 'ing_se_bibim' },
  se_kimchi: { name: "Col y chile", icon: 'ing_se_kimchi' },
  se_tteok: { name: "Pastel de arroz", icon: 'ing_se_tteok', cook: 'olla', becomes: 'se_tteok_c' },
  se_tteok_c: { name: "Tteok cocido", icon: 'ing_se_tteok_c' },
  se_ramyeon: { name: "Ramyeon", icon: 'ing_se_ramyeon', cook: 'olla', becomes: 'se_ramyeon_c' },
  se_ramyeon_c: { name: "Ramyeon cocido", icon: 'ing_se_ramyeon_c' },
  se_res: { name: "Res marinada", icon: 'ing_se_res', cook: 'plancha', becomes: 'se_res_c' },
  se_res_c: { name: "Res asada", icon: 'ing_se_res_c' },
  se_hotteok: { name: "Masa dulce", icon: 'ing_se_hotteok', cook: 'freidora', becomes: 'se_hotteok_c' },
  se_hotteok_c: { name: "Hotteok frito", icon: 'ing_se_hotteok_c' },
  pa_croissant: { name: "Masa de croissant", icon: 'ing_pa_croissant', cook: 'plancha', becomes: 'pa_croissant_c' },
  pa_croissant_c: { name: "Croissant horneado", icon: 'ing_pa_croissant_c' },
  pa_crepa: { name: "Mezcla de crepa", icon: 'ing_pa_crepa', cook: 'plancha', becomes: 'pa_crepa_c' },
  pa_crepa_c: { name: "Crepa", icon: 'ing_pa_crepa_c' },
  pa_baguette: { name: "Baguette y queso", icon: 'ing_pa_baguette' },
  pa_verduras: { name: "Verduras", icon: 'ing_pa_verduras', cook: 'olla', becomes: 'pa_verduras_c' },
  pa_verduras_c: { name: "Verduras guisadas", icon: 'ing_pa_verduras_c' },
  pa_macaron: { name: "Harina, huevo y azúcar", icon: 'ing_pa_macaron', cook: 'freidora', becomes: 'pa_macaron_c' },
  pa_macaron_c: { name: "Galletas horneadas", icon: 'ing_pa_macaron_c' },
  pa_cafe: { name: "Leche y café", icon: 'ing_pa_cafe', cook: 'olla', becomes: 'pa_cafe_c' },
  pa_cafe_c: { name: "Café con leche", icon: 'ing_pa_cafe_c' },
  fideos:         { name: 'Fideos',   icon: 'ing_fideos',  cook: 'olla',     becomes: 'fideos_cocidos' },
  fideos_cocidos: { name: 'Fideos cocidos', icon: 'ing_fideos_bowl' },
  huevo:          { name: 'Huevo',    icon: 'ing_huevo' },
  arroz:          { name: 'Arroz',    icon: 'ing_arroz' },
  salmon:         { name: 'Salmón',   icon: 'ing_salmon' },
  nori:           { name: 'Nori',     icon: 'ing_nori' },
  carne:          { name: 'Carne',    icon: 'ing_carne',   cook: 'plancha',  becomes: 'carne_asada' },
  carne_asada:    { name: 'Carne asada', icon: 'ing_carne_asada' },
  pan:            { name: 'Pan',      icon: 'ing_pan' },
  cerdo:          { name: 'Cerdo',    icon: 'ing_cerdo',   cook: 'freidora', becomes: 'cerdo_frito' },
  cerdo_frito:    { name: 'Cerdo frito', icon: 'ing_cerdo_frito' },
  col:            { name: 'Col',      icon: 'ing_col' },
  masa:           { name: 'Masa',     icon: 'ing_masa',    cook: 'plancha',  becomes: 'masa_cocida' },
  masa_cocida:    { name: 'Masa cocida', icon: 'ing_masa_cocida' },
  salsa:          { name: 'Salsa',    icon: 'ing_salsa' },
  quemado:        { name: 'Quemado',  icon: 'ing_quemado' },
  // Nueva York
  salchicha:      { name: 'Salchicha', icon: 'ing_salchicha', cook: 'plancha', becomes: 'salchicha_asada' },
  salchicha_asada:{ name: 'Salchicha asada', icon: 'ing_salchicha_asada' },
  pan_hotdog:     { name: 'Pan', icon: 'ing_pan_hotdog' },
  masa_pizza:     { name: 'Masa', icon: 'ing_masa_pizza', cook: 'freidora', becomes: 'base_pizza' },
  base_pizza:     { name: 'Base horneada', icon: 'ing_base_pizza' },
  salsa_tomate:   { name: 'Tomate', icon: 'ing_salsa_tomate' },
  bagel:          { name: 'Bagel', icon: 'ing_bagel' },
  queso_crema:    { name: 'Queso crema', icon: 'ing_queso_crema' },
  mezcla:         { name: 'Mezcla', icon: 'ing_mezcla', cook: 'plancha', becomes: 'hotcakes' },
  hotcakes:       { name: 'Hotcakes', icon: 'dish_pancakes' },
  maple:          { name: 'Maple', icon: 'ing_maple' },
  helado:         { name: 'Helado', icon: 'ing_helado' },
  jarabe:         { name: 'Chocolate', icon: 'ing_jarabe' },
  // Londres
  pescado:        { name: 'Pescado', icon: 'ing_pescado', cook: 'freidora', becomes: 'pescado_frito' },
  pescado_frito:  { name: 'Pescado frito', icon: 'ing_pescado_frito' },
  papas:          { name: 'Papas', icon: 'ing_papas' },
  tocino:         { name: 'Tocino', icon: 'ing_tocino', cook: 'plancha', becomes: 'tocino_frito' },
  tocino_frito:   { name: 'Tocino frito', icon: 'ing_tocino_frito' },
  frijoles:       { name: 'Frijoles', icon: 'ing_frijoles' },
  carne_molida:   { name: 'Carne molida', icon: 'ing_carne_molida', cook: 'olla', becomes: 'guiso' },
  guiso:          { name: 'Guiso', icon: 'ing_guiso' },
  pure:           { name: 'Puré', icon: 'ing_pure' },
  masa_scone:     { name: 'Masa', icon: 'ing_masa_scone', cook: 'freidora', becomes: 'bizcocho' },
  bizcocho:       { name: 'Bizcocho', icon: 'dish_scones' },
  mermelada:      { name: 'Mermelada', icon: 'ing_mermelada' },
  tetera:         { name: 'Té', icon: 'ing_tetera', cook: 'olla', becomes: 'te_caliente' },
  te_caliente:    { name: 'Té caliente', icon: 'ing_te_caliente' },
  leche:          { name: 'Leche', icon: 'ing_leche' },
  // Ciudad de México
  tortilla:       { name: 'Tortilla', icon: 'ing_tortilla' },
  totopos:        { name: 'Totopos',  icon: 'ing_totopos' },
  maiz:           { name: 'Maíz',     icon: 'ing_maiz',    cook: 'olla',     becomes: 'maiz_cocido' },
  maiz_cocido:    { name: 'Maíz cocido', icon: 'ing_maiz_cocido' },
  chile:          { name: 'Chile',    icon: 'ing_chile' },
  tamal_crudo:    { name: 'Tamal',    icon: 'ing_tamal_crudo', cook: 'olla', becomes: 'tamal_cocido' },
  tamal_cocido:   { name: 'Tamal cocido', icon: 'dish_tamal' },
  pan_dulce:      { name: 'Masa dulce', icon: 'ing_pan_dulce', cook: 'freidora', becomes: 'concha_horneada' },
  concha_horneada:{ name: 'Concha',   icon: 'dish_concha' },
  chocolate:      { name: 'Chocolate', icon: 'ing_chocolate', cook: 'olla', becomes: 'choco_caliente' },
  choco_caliente: { name: 'Chocolate caliente', icon: 'ing_choco_caliente' },
  canela:         { name: 'Canela',   icon: 'ing_canela' }
};

window.STATIONS = {
  olla:     { name: 'Olla',     icon: 'st_olla',     time: 4.0 },
  plancha:  { name: 'Plancha',  icon: 'st_plancha',  time: 4.5 },
  freidora: { name: 'Freidora', icon: 'st_freidora', time: 5.0 }
};

window.RECIPES = [
  {"id": "pizza_ro", "city": "roma", "name": "Pizza margarita", "dish": "dish_pizza_ro", "parts": ["ro_salsa", "ro_leche"], "buy": ["ro_tomate", "ro_leche"], "price": 130, "difficulty": 1, "tag": "Horno de leña", "ingText": "Tomate + Leche y queso", "ingIcons": ["ing_ro_tomate", "ing_ro_leche"], "steps": ["Cocina el tomate en la plancha.", "Ponlo en el plato con queso.", "Sirve en rebanada."]},
  {"id": "spaghetti", "city": "roma", "name": "Espagueti", "dish": "dish_spaghetti", "parts": ["ro_espagueti_c", "ro_salsa"], "buy": ["ro_espagueti", "ro_tomate"], "price": 130, "difficulty": 2, "tag": "Pasta al dente", "ingText": "Espagueti + Tomate", "ingIcons": ["ing_ro_espagueti", "ing_ro_tomate"], "steps": ["Hierve el espagueti.", "Asa el tomate para la salsa.", "Junta ambos y sirve."]},
  {"id": "lasana", "city": "roma", "name": "Lasaña", "dish": "dish_lasana", "parts": ["ro_laminas_c", "ro_leche"], "buy": ["ro_laminas", "ro_leche"], "price": 140, "difficulty": 2, "tag": "Receta de la nonna", "ingText": "Láminas de pasta + Leche y queso", "ingIcons": ["ing_ro_laminas", "ing_ro_leche"], "steps": ["Hierve las láminas.", "Añade leche y queso.", "Sirve caliente."]},
  {"id": "tiramisu", "city": "roma", "name": "Tiramisú", "dish": "dish_tiramisu", "parts": ["ro_soletas", "ro_cafe_c"], "buy": ["ro_soletas", "ro_cafe"], "price": 120, "difficulty": 2, "tag": "Postre romano", "ingText": "Soletas + Café en grano", "ingIcons": ["ing_ro_soletas", "ing_ro_cafe"], "steps": ["Tuesta el café.", "Mójalo con soletas.", "Sirve frío."]},
  {"id": "gelato", "city": "roma", "name": "Gelato", "dish": "dish_gelato", "parts": ["ro_leche", "ro_soletas"], "buy": ["ro_leche", "ro_soletas"], "price": 100, "difficulty": 1, "tag": "Helado artesanal", "ingText": "Leche y queso + Soletas", "ingIcons": ["ing_ro_leche", "ing_ro_soletas"], "steps": ["Pon leche en el plato.", "Añade soletas.", "Sirve en cono."]},
  {"id": "espresso", "city": "roma", "name": "Espresso", "dish": "dish_espresso", "parts": ["ro_cafe_c", "ro_leche"], "buy": ["ro_cafe", "ro_leche"], "price": 90, "difficulty": 1, "tag": "Café italiano", "ingText": "Café en grano + Leche y queso", "ingIcons": ["ing_ro_cafe", "ing_ro_leche"], "steps": ["Tuesta el café.", "Añade un toque de leche.", "Sirve en taza."]},
  {"id": "feijoada", "city": "rio", "name": "Feijoada", "dish": "dish_feijoada", "parts": ["ri_feijao_c", "ri_farinha"], "buy": ["ri_feijao", "ri_farinha"], "price": 140, "difficulty": 2, "tag": "Plato nacional", "ingText": "Frijol y carne + Harina de yuca", "ingIcons": ["ing_ri_feijao", "ing_ri_farinha"], "steps": ["Hierve el frijol con carne.", "Agrega harina de yuca.", "Sirve en olla."]},
  {"id": "pao_queijo", "city": "rio", "name": "Pão de queijo", "dish": "dish_pao_queijo", "parts": ["ri_farinha_c"], "buy": ["ri_farinha"], "price": 100, "difficulty": 1, "tag": "Bolitas de queso", "ingText": "Harina de yuca", "ingIcons": ["ing_ri_farinha"], "steps": ["Hornea la masa en la plancha.", "Sirve calientitas."]},
  {"id": "coxinha", "city": "rio", "name": "Coxinha", "dish": "dish_coxinha", "parts": ["ri_frango_c", "ri_farinha"], "buy": ["ri_frango", "ri_farinha"], "price": 120, "difficulty": 2, "tag": "Botana de esquina", "ingText": "Pollo + Harina de yuca", "ingIcons": ["ing_ri_frango", "ing_ri_farinha"], "steps": ["Fríe el pollo.", "Cúbrelo con masa.", "Sirve dorada."]},
  {"id": "picanha", "city": "rio", "name": "Picanha", "dish": "dish_picanha", "parts": ["ri_picanha_c", "ri_farinha"], "buy": ["ri_picanha", "ri_farinha"], "price": 150, "difficulty": 2, "tag": "Churrasco", "ingText": "Picanha + Harina de yuca", "ingIcons": ["ing_ri_picanha", "ing_ri_farinha"], "steps": ["Asa la picanha.", "Acompaña con farofa.", "Sirve en tabla."]},
  {"id": "brigadeiro", "city": "rio", "name": "Brigadeiro", "dish": "dish_brigadeiro", "parts": ["ri_condensado_c"], "buy": ["ri_condensado"], "price": 90, "difficulty": 1, "tag": "Dulce de fiesta", "ingText": "Leche condensada", "ingIcons": ["ing_ri_condensado"], "steps": ["Cocina la leche con cacao.", "Forma bolitas y sirve."]},
  {"id": "acai", "city": "rio", "name": "Açaí bowl", "dish": "dish_acai", "parts": ["ri_acai", "ri_condensado"], "buy": ["ri_acai", "ri_condensado"], "price": 110, "difficulty": 1, "tag": "Fresco de playa", "ingText": "Açaí y plátano + Leche condensada", "ingIcons": ["ing_ri_acai", "ing_ri_condensado"], "steps": ["Pon el açaí con plátano.", "Añade leche condensada.", "Sirve frío."]},
  {"id": "pad_thai", "city": "bangkok", "name": "Pad thai", "dish": "dish_pad_thai", "parts": ["bk_fideos_c", "bk_hierbas"], "buy": ["bk_fideos", "bk_hierbas"], "price": 130, "difficulty": 2, "tag": "Fideos de la calle", "ingText": "Fideos de arroz + Hierbas y ajo", "ingIcons": ["ing_bk_fideos", "ing_bk_hierbas"], "steps": ["Saltea los fideos.", "Añade hierbas y ajo.", "Sirve con limón."]},
  {"id": "curry_verde", "city": "bangkok", "name": "Curry verde", "dish": "dish_curry_verde", "parts": ["bk_curry_c", "bk_hierbas"], "buy": ["bk_curry", "bk_hierbas"], "price": 140, "difficulty": 2, "tag": "Picante y cremoso", "ingText": "Pasta de curry + Hierbas y ajo", "ingIcons": ["ing_bk_curry", "ing_bk_hierbas"], "steps": ["Cocina la pasta de curry.", "Añade hierbas.", "Sirve en tazón."]},
  {"id": "mango_rice", "city": "bangkok", "name": "Mango con arroz", "dish": "dish_mango_rice", "parts": ["bk_mango"], "buy": ["bk_mango"], "price": 100, "difficulty": 1, "tag": "Postre tailandés", "ingText": "Mango y arroz", "ingIcons": ["ing_bk_mango"], "steps": ["Pon mango y arroz dulce en el plato."]},
  {"id": "satay", "city": "bangkok", "name": "Satay", "dish": "dish_satay", "parts": ["bk_brochetas_c"], "buy": ["bk_brochetas"], "price": 110, "difficulty": 1, "tag": "Brochetas de mercado", "ingText": "Brochetas", "ingIcons": ["ing_bk_brochetas"], "steps": ["Asa las brochetas.", "Sirve con salsa."]},
  {"id": "tom_yum", "city": "bangkok", "name": "Tom yum", "dish": "dish_tom_yum", "parts": ["bk_camaron_c", "bk_hierbas"], "buy": ["bk_camaron", "bk_hierbas"], "price": 140, "difficulty": 2, "tag": "Sopa ácida", "ingText": "Camarón y limoncillo + Hierbas y ajo", "ingIcons": ["ing_bk_camaron", "ing_bk_hierbas"], "steps": ["Hierve el camarón con limoncillo.", "Añade hierbas.", "Sirve caliente."]},
  {"id": "thai_tea", "city": "bangkok", "name": "Té tailandés", "dish": "dish_thai_tea", "parts": ["te_caliente", "leche"], "buy": ["tetera", "leche"], "price": 90, "difficulty": 1, "tag": "Té con hielo", "ingText": "Té + Leche", "ingIcons": ["ing_tetera", "ing_leche"], "steps": ["Calienta el té.", "Añade leche.", "Sirve con hielo."]},
  {"id": "bibimbap", "city": "seul", "name": "Bibimbap", "dish": "dish_bibimbap", "parts": ["se_bibim", "se_res_c"], "buy": ["se_bibim", "se_res"], "price": 140, "difficulty": 2, "tag": "Arroz mezclado", "ingText": "Arroz y verduras + Res marinada", "ingIcons": ["ing_se_bibim", "ing_se_res"], "steps": ["Asa la res.", "Ponla sobre arroz y verduras.", "Sirve en tazón."]},
  {"id": "kimchi", "city": "seul", "name": "Kimchi", "dish": "dish_kimchi", "parts": ["se_kimchi", "se_bibim"], "buy": ["se_kimchi", "se_bibim"], "price": 100, "difficulty": 1, "tag": "Clásico coreano", "ingText": "Col y chile + Arroz y verduras", "ingIcons": ["ing_se_kimchi", "ing_se_bibim"], "steps": ["Pon col con chile.", "Acompaña con arroz."]},
  {"id": "tteokbokki", "city": "seul", "name": "Tteokbokki", "dish": "dish_tteokbokki", "parts": ["se_tteok_c", "se_kimchi"], "buy": ["se_tteok", "se_kimchi"], "price": 120, "difficulty": 2, "tag": "Picante callejero", "ingText": "Pastel de arroz + Col y chile", "ingIcons": ["ing_se_tteok", "ing_se_kimchi"], "steps": ["Hierve los pasteles de arroz.", "Añade chile.", "Sirve en tazón."]},
  {"id": "ramyeon", "city": "seul", "name": "Ramyeon", "dish": "dish_ramyeon", "parts": ["se_ramyeon_c", "se_bibim"], "buy": ["se_ramyeon", "se_bibim"], "price": 120, "difficulty": 2, "tag": "Fideos instantáneos", "ingText": "Ramyeon + Arroz y verduras", "ingIcons": ["ing_se_ramyeon", "ing_se_bibim"], "steps": ["Hierve el ramyeon.", "Añade huevo y verduras.", "Sirve caliente."]},
  {"id": "bulgogi", "city": "seul", "name": "Bulgogi", "dish": "dish_bulgogi", "parts": ["se_res_c", "se_kimchi"], "buy": ["se_res", "se_kimchi"], "price": 150, "difficulty": 2, "tag": "Res a la parrilla", "ingText": "Res marinada + Col y chile", "ingIcons": ["ing_se_res", "ing_se_kimchi"], "steps": ["Asa la res marinada.", "Acompaña con kimchi.", "Sirve."]},
  {"id": "hotteok", "city": "seul", "name": "Hotteok", "dish": "dish_hotteok", "parts": ["se_hotteok_c"], "buy": ["se_hotteok"], "price": 90, "difficulty": 1, "tag": "Panqué dulce", "ingText": "Masa dulce", "ingIcons": ["ing_se_hotteok"], "steps": ["Fríe la masa dulce.", "Sirve calientito."]},
  {"id": "croissant", "city": "paris", "name": "Croissant", "dish": "dish_croissant", "parts": ["pa_croissant_c"], "buy": ["pa_croissant"], "price": 100, "difficulty": 1, "tag": "Desayuno francés", "ingText": "Masa de croissant", "ingIcons": ["ing_pa_croissant"], "steps": ["Hornea la masa en la plancha.", "Sirve dorado."]},
  {"id": "crepa", "city": "paris", "name": "Crepa", "dish": "dish_crepa", "parts": ["pa_crepa_c", "pa_macaron"], "buy": ["pa_crepa", "pa_macaron"], "price": 120, "difficulty": 2, "tag": "Dulce de esquina", "ingText": "Mezcla de crepa + Harina, huevo y azúcar", "ingIcons": ["ing_pa_crepa", "ing_pa_macaron"], "steps": ["Cocina la crepa.", "Añade azúcar.", "Dóblala y sirve."]},
  {"id": "sandwich", "city": "paris", "name": "Sándwich de baguette", "dish": "dish_sandwich", "parts": ["pa_baguette", "pa_verduras"], "buy": ["pa_baguette", "pa_verduras"], "price": 120, "difficulty": 1, "tag": "Para el picnic", "ingText": "Baguette y queso + Verduras", "ingIcons": ["ing_pa_baguette", "ing_pa_verduras"], "steps": ["Pon la baguette con queso.", "Añade verduras frescas.", "Sirve."]},
  {"id": "ratatouille", "city": "paris", "name": "Ratatouille", "dish": "dish_ratatouille", "parts": ["pa_verduras_c"], "buy": ["pa_verduras"], "price": 130, "difficulty": 2, "tag": "Guiso provenzal", "ingText": "Verduras", "ingIcons": ["ing_pa_verduras"], "steps": ["Guisa las verduras en la olla.", "Sirve en sartén."]},
  {"id": "macarons", "city": "paris", "name": "Macarons", "dish": "dish_macarons", "parts": ["pa_macaron_c"], "buy": ["pa_macaron"], "price": 110, "difficulty": 1, "tag": "Pastelería fina", "ingText": "Harina, huevo y azúcar", "ingIcons": ["ing_pa_macaron"], "steps": ["Hornea las galletas.", "Sirve en torre."]},
  {"id": "cafe_lait", "city": "paris", "name": "Café au lait", "dish": "dish_cafe_lait", "parts": ["pa_cafe_c"], "buy": ["pa_cafe"], "price": 90, "difficulty": 1, "tag": "Café del bistró", "ingText": "Leche y café", "ingIcons": ["ing_pa_cafe"], "steps": ["Calienta leche con café.", "Sirve en taza."]},
  { id: 'ramen', name: 'Ramen', dish: 'dish_ramen', parts: ['fideos_cocidos', 'huevo'], buy: ['fideos', 'huevo'],
    price: 120, difficulty: 2, shopCost: 800, tag: 'Plato clásico japonés', ingText: 'Fideos + Huevo', ingIcons: ['ing_fideos_bowl', 'ing_caldo', 'ing_huevo'],
    steps: ['Hierve los fideos en la olla.', 'Pásalos a un plato y añade huevo.', 'Sirve caliente al pasajero.'] },
  { id: 'sushi', name: 'Sushi', dish: 'dish_sushi', parts: ['arroz', 'salmon'], buy: ['arroz', 'salmon'],
    price: 110, difficulty: 1, shopCost: 1000, tag: 'Favorito de Tokio', ingText: 'Arroz + Salmón', ingIcons: ['ing_arroz', 'ing_salmon'],
    steps: ['Pon el arroz en un plato.', 'Coloca el salmón encima.', 'Entrégalo en charola de madera.'] },
  { id: 'onigiri', name: 'Onigiri', dish: 'dish_onigiri', parts: ['arroz', 'nori'], buy: ['arroz', 'nori'],
    price: 85, difficulty: 1, shopCost: 600, tag: 'Bocado rápido de viaje', ingText: 'Arroz + Nori', ingIcons: ['ing_arroz', 'ing_nori'],
    steps: ['Pon el arroz en un plato.', 'Envuélvelo con alga nori.', 'Ideal para pasajeros con prisa.'] },
  { id: 'burger', name: 'Hamburguesa', dish: 'dish_burger', parts: ['carne_asada', 'pan'], buy: ['carne', 'pan'],
    price: 140, difficulty: 2, shopCost: 900, tag: 'Clase turista', ingText: 'Carne + Pan', ingIcons: ['ing_carne', 'ing_pan'],
    steps: ['Asa la carne en la plancha.', 'Pásala a un plato y añade pan.', 'Sirve con servilleta.'] },
  { id: 'tonkatsu', name: 'Tonkatsu', dish: 'dish_tonkatsu', parts: ['cerdo_frito', 'col'], buy: ['cerdo', 'col'],
    price: 160, difficulty: 3, shopCost: 1200, tag: 'Crujiente tradicional', ingText: 'Cerdo + Col', ingIcons: ['ing_cerdo', 'ing_col'],
    steps: ['Fríe el cerdo en la freidora.', 'Pásalo a un plato con col.', 'Sirve recién salido.'] },
  { id: 'okonomiyaki', name: 'Okonomiyaki', dish: 'dish_okonomiyaki', parts: ['masa_cocida', 'salsa'], buy: ['masa', 'salsa'],
    price: 150, difficulty: 3, shopCost: 1000, tag: 'Especialidad de Osaka', ingText: 'Masa + Salsa', ingIcons: ['ing_masa', 'ing_salsa'],
    steps: ['Cocina la masa en la plancha.', 'Pásala a un plato y añade salsa.', 'Sirve recién hecho.'] },
  { id: 'hotdog', city: 'ny', name: 'Hot Dog', dish: 'dish_hotdog', parts: ["salchicha_asada", "pan_hotdog"], buy: ["salchicha", "pan_hotdog"], price: 110, difficulty: 1, tag: 'De carrito callejero', ingText: 'Salchicha + Pan', ingIcons: ["ing_salchicha", "ing_pan_hotdog"], steps: ["Asa la salchicha.", "Ponla en el pan.", "Sirve con mostaza."] },
  { id: 'pizza', city: 'ny', name: 'Pizza', dish: 'dish_pizza', parts: ["base_pizza", "salsa_tomate"], buy: ["masa_pizza", "salsa_tomate"], price: 140, difficulty: 2, tag: 'Rebanada de Brooklyn', ingText: 'Masa + Tomate', ingIcons: ["ing_masa_pizza", "ing_salsa_tomate"], steps: ["Hornea la masa.", "Añade salsa de tomate.", "Sirve en rebanada."] },
  { id: 'bagel', city: 'ny', name: 'Bagel', dish: 'dish_bagel', parts: ["bagel", "queso_crema"], buy: ["bagel", "queso_crema"], price: 100, difficulty: 1, tag: 'Desayuno neoyorquino', ingText: 'Bagel + Queso crema', ingIcons: ["ing_bagel", "ing_queso_crema"], steps: ["Pon el bagel en el plato.", "Unta queso crema.", "Sirve al instante."] },
  { id: 'cheesecake', city: 'ny', name: 'Cheesecake', dish: 'dish_cheesecake', parts: ["queso_crema", "helado"], buy: ["queso_crema", "helado"], price: 130, difficulty: 2, tag: 'Postre clásico', ingText: 'Queso crema + Crema', ingIcons: ["ing_queso_crema", "ing_helado"], steps: ["Pon queso crema.", "Añade crema batida.", "Sirve frío."] },
  { id: 'pancakes', city: 'ny', name: 'Hotcakes', dish: 'dish_pancakes', parts: ["hotcakes", "maple"], buy: ["mezcla", "maple"], price: 120, difficulty: 2, tag: 'Diner de los 70', ingText: 'Mezcla + Maple', ingIcons: ["ing_mezcla", "ing_maple"], steps: ["Cocina la mezcla en la plancha.", "Báñalos en maple.", "Sirve calientitos."] },
  { id: 'milkshake', city: 'ny', name: 'Malteada', dish: 'dish_milkshake', parts: ["helado", "jarabe"], buy: ["helado", "jarabe"], price: 100, difficulty: 1, tag: 'Soda fountain', ingText: 'Helado + Chocolate', ingIcons: ["ing_helado", "ing_jarabe"], steps: ["Sirve el helado.", "Añade jarabe de chocolate.", "Corona con cereza."] },
  { id: 'fishchips', city: 'londres', name: 'Fish & Chips', dish: 'dish_fishchips', parts: ["pescado_frito", "papas"], buy: ["pescado", "papas"], price: 140, difficulty: 2, tag: 'En cono de papel', ingText: 'Pescado + Papas', ingIcons: ["ing_pescado", "ing_papas"], steps: ["Fríe el pescado.", "Añade papas.", "Sirve en cono."] },
  { id: 'desayuno', city: 'londres', name: 'Desayuno Inglés', dish: 'dish_desayuno', parts: ["tocino_frito", "frijoles"], buy: ["tocino", "frijoles"], price: 150, difficulty: 2, tag: 'Full English', ingText: 'Tocino + Frijoles', ingIcons: ["ing_tocino", "ing_frijoles"], steps: ["Fríe el tocino.", "Añade frijoles.", "Sirve con huevo."] },
  { id: 'pastel_carne', city: 'londres', name: 'Shepherd’s Pie', dish: 'dish_pastel_carne', parts: ["guiso", "pure"], buy: ["carne_molida", "pure"], price: 160, difficulty: 3, tag: 'Pastel del pastor', ingText: 'Carne molida + Puré', ingIcons: ["ing_carne_molida", "ing_pure"], steps: ["Guisa la carne en la olla.", "Cubre con puré.", "Sirve en cazuela."] },
  { id: 'scones', city: 'londres', name: 'Scones', dish: 'dish_scones', parts: ["bizcocho", "mermelada"], buy: ["masa_scone", "mermelada"], price: 110, difficulty: 1, tag: 'Hora del té', ingText: 'Masa + Mermelada', ingIcons: ["ing_masa_scone", "ing_mermelada"], steps: ["Hornea la masa.", "Añade mermelada.", "Sirve con crema."] },
  { id: 'te', city: 'londres', name: 'Té con leche', dish: 'dish_te', parts: ["te_caliente", "leche"], buy: ["tetera", "leche"], price: 90, difficulty: 1, tag: 'Five o’clock', ingText: 'Té + Leche', ingIcons: ["ing_tetera", "ing_leche"], steps: ["Calienta el té.", "Añade leche.", "Sirve en taza."] },
  { id: 'victoria', city: 'londres', name: 'Pastel Victoria', dish: 'dish_victoria', parts: ["bizcocho", "leche"], buy: ["masa_scone", "leche"], price: 140, difficulty: 3, tag: 'Pastel de la reina', ingText: 'Bizcocho + Leche', ingIcons: ["ing_masa_scone", "ing_leche"], steps: ["Hornea el bizcocho.", "Añade crema de leche.", "Sirve en rebanada."] },
  // ---------- Ciudad de México ----------
  { id: 'tacos', mx: true, name: 'Tacos', dish: 'dish_tacos', parts: ['carne_asada', 'tortilla'], buy: ['carne', 'tortilla'], price: 130, difficulty: 2, tag: 'Al pastor', ingText: 'Carne + Tortilla', ingIcons: ['ing_carne', 'ing_tortilla'], steps: ['Asa la carne en la plancha.', 'Ponla en tortilla.', 'Sirve con piña y cilantro.'] },
  { id: 'pozole', mx: true, name: 'Pozole', dish: 'dish_pozole', parts: ['maiz_cocido', 'chile'], buy: ['maiz', 'chile'], price: 150, difficulty: 2, tag: 'Rojo de fiesta', ingText: 'Maíz + Chile', ingIcons: ['ing_maiz', 'ing_chile'], steps: ['Hierve el maíz en la olla.', 'Añade el chile.', 'Sirve con rábano y lechuga.'] },
  { id: 'chilaquiles', mx: true, name: 'Chilaquiles', dish: 'dish_chilaquiles', parts: ['totopos', 'salsa', 'huevo'], buy: ['totopos', 'salsa', 'huevo'], price: 140, difficulty: 2, tag: 'Desayuno chilango', ingText: 'Totopos + Salsa + Huevo', ingIcons: ['ing_totopos', 'ing_salsa', 'ing_huevo'], steps: ['Pon totopos en el plato.', 'Báñalos en salsa.', 'Corona con huevo.'] },
  { id: 'tamal', mx: true, name: 'Tamal', dish: 'dish_tamal', parts: ['tamal_cocido'], buy: ['tamal_crudo'], price: 90, difficulty: 1, tag: 'De la esquina', ingText: 'Tamal en hoja', ingIcons: ['ing_tamal_crudo'], steps: ['Cuécelo al vapor en la olla.', 'Pásalo al plato.', 'Sirve calientito.'] },
  { id: 'concha', mx: true, name: 'Concha', dish: 'dish_concha', parts: ['concha_horneada'], buy: ['pan_dulce'], price: 80, difficulty: 1, tag: 'Pan dulce', ingText: 'Masa dulce', ingIcons: ['ing_pan_dulce'], steps: ['Hornea la masa.', 'Pásala al plato.', 'Ideal con chocolate.'] },
  { id: 'champurrado', mx: true, name: 'Champurrado', dish: 'dish_champurrado', parts: ['choco_caliente', 'canela'], buy: ['chocolate', 'canela'], price: 110, difficulty: 2, tag: 'Para el frío', ingText: 'Chocolate + Canela', ingIcons: ['ing_chocolate', 'ing_canela'], steps: ['Calienta el chocolate en la olla.', 'Añade canela.', 'Sirve en jarrito.'] }
];
window.RecipesData = {
  get(id) { return RECIPES.find(r => r.id === id); },
  /* ¿qué receta forman estas partes? (exacta) */
  match(parts, menu) {
    return RECIPES.find(r => (!menu || menu.includes(r.id)) && r.parts.length === parts.length && r.parts.every(p => parts.includes(p)));
  },
  /* ¿estas partes pueden llegar a ser alguna receta del menú? */
  canBecome(parts, menu) {
    return RECIPES.some(r => menu.includes(r.id) && parts.every(p => r.parts.includes(p)) && new Set(parts).size === parts.length);
  },
  cookTimeText(r) {
    const base = r.parts.map(p => Object.values(INGREDIENTS).find(i => i.becomes === p)).find(Boolean);
    return base ? STATIONS[base.cook].time + ' s' : 'Al instante';
  }
};

/* ==== js/data/levels.js ==== */
/* ProgressionData: ciudades y niveles. 20 vuelos por ciudad; cada vuelo define pasillos (1 a 4), meta y menú. */
(function () {
  const plan = [
    // [pasillos, meta, segundos, cuántos platillos del menú]
    [1, 5, 120, 2], [1, 6, 120, 3], [1, 7, 120, 3], [1, 8, 125, 4], [2, 9, 135, 4],
    [2, 10, 135, 4], [2, 11, 140, 5], [2, 12, 140, 5], [3, 13, 150, 5], [3, 14, 150, 5],
    [3, 15, 155, 6], [3, 15, 155, 6], [3, 16, 160, 6], [4, 16, 165, 6], [4, 17, 165, 6],
    [4, 18, 170, 6], [4, 19, 170, 6], [4, 20, 175, 6], [4, 21, 180, 6], [4, 22, 180, 6]
  ];
  /* orden en que aparecen los platillos de cada ciudad */
  const MENU = {
    tokio: ['ramen', 'onigiri', 'sushi', 'burger', 'tonkatsu', 'okonomiyaki'],
    ny: ['hotdog', 'bagel', 'milkshake', 'pizza', 'pancakes', 'cheesecake'],
    londres: ['fishchips', 'te', 'scones', 'desayuno', 'pastel_carne', 'victoria'],
    cdmx: ['pozole', 'tacos', 'chilaquiles', 'concha', 'tamal', 'champurrado'],
    roma: ['pizza_ro', 'gelato', 'spaghetti', 'espresso', 'lasana', 'tiramisu'],
    paris: ['croissant', 'cafe_lait', 'sandwich', 'crepa', 'macarons', 'ratatouille'],
    seul: ['kimchi', 'bibimbap', 'ramyeon', 'tteokbokki', 'hotteok', 'bulgogi'],
    bangkok: ['mango_rice', 'satay', 'pad_thai', 'thai_tea', 'curry_verde', 'tom_yum'],
    rio: ['pao_queijo', 'acai', 'feijoada', 'brigadeiro', 'coxinha', 'picanha']
  };
  function build(cityId, hard) {
    const m = MENU[cityId];
    return plan.map((p, i) => {
      /* desde el vuelo 11 el menú rota para que no sea siempre igual */
      const menu = p[3] < 6 ? m.slice(0, p[3]) : m.slice();
      return {
        id: cityId + '-' + (i + 1), city: cityId, num: i + 1, aisles: p[0],
        goal: p[1] + Math.round(hard * 0.7), time: p[2], menu,
        patience: Math.max(20, 42 - i * 1.0 - hard * 1.5),   // segundos que aguanta un pasajero
        spawnEvery: Math.max(2.0, 5.2 - i * 0.15 - hard * 0.2)
      };
    });
  }
  window.CITIES = [
    { id: 'tokio', name: 'Tokio', subtitle: 'Ruta Sakura', levels: build('tokio', 0) },
    { id: 'ny', name: 'Nueva York', subtitle: 'Puente Atlántico', levels: build('ny', 1) },
    { id: 'londres', name: 'Londres', subtitle: 'Expreso Real', levels: build('londres', 2) },
    { id: 'cdmx', name: 'Ciudad de México', subtitle: 'Ruta del Ángel', levels: build('cdmx', 3), needStars: 60, gemPrice: 60 },
    { id: 'roma', name: 'Roma', subtitle: 'Vía Imperial', levels: build('roma', 3), needStars: 100, gemPrice: 80 },
    { id: 'paris', name: 'París', subtitle: 'Ruta de la Luz', levels: build('paris', 4), needStars: 140, gemPrice: 100 },
    { id: 'seul', name: 'Seúl', subtitle: 'Ruta del Palacio', levels: build('seul', 4), needStars: 180, gemPrice: 120 },
    { id: 'bangkok', name: 'Bangkok', subtitle: 'Río Dorado', levels: build('bangkok', 5), needStars: 220, gemPrice: 140 },
    { id: 'rio', name: 'Río de Janeiro', subtitle: 'Ruta del Carnaval', levels: build('rio', 5), needStars: 260, gemPrice: 160 }
  ];
  window.Levels = {
    city(id) { return CITIES.find(c => c.id === id); },
    get(id) { for (const c of CITIES) { const l = c.levels.find(x => x.id === id); if (l) return l; } return null; },
    starsTotal() { return CITIES.reduce((s, c) => s + Player.cityStars(c.id), 0); },
    cityOpen(c) { return !c.needStars || (Player.s.cityUnlock || {})[c.id] || this.starsTotal() >= c.needStars; },
    next(l) { const c = this.city(l.city); return c.levels[l.num] || null; }
  };
})();

/* ==== js/data/passengers.js ==== */
/* Pasajeros sentados (el sprite incluye su asiento y mira a la derecha) */
/* ch = alto de la silla / ancho del dibujo; se usa para que todas las sillas midan igual en pantalla */
window.PASSENGERS = [{"name": "Abuela Chiyo", "angry": true, "ar": 1.115, "ch": 1.04, "ach": 1.045, "aar": 1.115}, {"name": "Hiro", "angry": true, "ar": 1.21, "ch": 1.15, "ach": 1.155, "aar": 1.2}, {"name": "Ryo", "angry": true, "ar": 1.215, "ch": 1.12, "ach": 1.12, "aar": 1.215}, {"name": "Amina", "angry": true, "ar": 1.305, "ch": 1.29, "ach": 1.305, "aar": 1.32}, {"name": "Abuela Sumiko", "angry": true, "ar": 1.175, "ch": 1.08, "ach": 1.09, "aar": 1.19}, {"name": "Marcus", "angry": true, "ar": 1.04, "ch": 0.915, "ach": 0.915, "aar": 1.02}, {"name": "Yuki", "angry": true, "ar": 1.295, "ch": 1.21, "ach": 1.215, "aar": 1.3}, {"name": "Don Ramón", "angry": true, "ar": 1.145, "ch": 1.13, "ach": 1.145, "aar": 1.16}, {"name": "Akemi", "angry": true, "ar": 1.08, "ch": 0.98, "ach": 0.97, "aar": 1.065}, {"name": "Sr. Tanaka", "angry": true, "ar": 1.17, "ch": 1.13, "ach": 1.135, "aar": 1.165}, {"name": "Sophie", "angry": true, "ar": 1.135, "ch": 1.075, "ach": 1.07, "aar": 1.12}, {"name": "Jack", "angry": true, "ar": 1.18, "ch": 1.06, "ach": 1.06, "aar": 1.175}, {"name": "Kenji", "angry": true, "ar": 1.15, "ch": 1.015, "ach": 1.02, "aar": 1.145}, {"name": "Rosa", "angry": true, "ar": 1.165, "ch": 1.12, "ach": 1.11, "aar": 1.15}, {"name": "Lupita", "angry": true, "ar": 1.105, "ch": 1.08, "ach": 1.08, "aar": 1.11}, {"name": "Ejecutivo", "angry": true, "ar": 1.04, "ch": 0.935, "ach": 0.945, "aar": 1.045}, {"name": "Profesor", "angry": true, "ar": 1.175, "ch": 1.15, "ach": 1.16, "aar": 1.18}, {"name": "Chef Paco", "angry": true, "ar": 1.36, "ch": 1.13, "ach": 1.135, "aar": 1.355}, {"name": "Don Ernesto", "angry": true, "ar": 1.165, "ch": 1.15, "ach": 1.14, "aar": 1.155}, {"name": "Señora Plata", "angry": true, "ar": 1.255, "ch": 1.0, "ach": 0.98, "aar": 1.225}, {"name": "Punk", "angry": true, "ar": 1.23, "ch": 1.03, "ach": 1.045, "aar": 1.245}];
window.SEATS = (function () {
  /* Guía de Frito: punto de fuga en la puerta del fondo (876, 420). Lado derecho = espejo exacto del izquierdo.
     La primera fila queda cortada por la barra de abajo, como si estuvieras sentado detrás.
     Cada fila se mide por su profundidad d = piso - 420:
     ancho del asiento = d, borde interior a 0.36·d del centro del pasillo.
     Las filas van parejas en perspectiva y se enciman hacia el pasillo. */
  const VX = 876, VY = 420, rows = [{ y: 900, bub: -0.1 }, { y: 762, bub: 0.06 }, { y: 680, bub: 0.25 }];
  const out = [];
  ['L', 'R'].forEach(side => rows.forEach((r, i) => {
    const d = r.y - VY, w = Math.round(d), off = Math.round(d * 0.36 + w / 2);
    out.push({ side, row: i, floor: r.y, w, bub: r.bub, cx: side === 'L' ? VX - off : VX + off });
  }));
  return out;
})();
window.CABINS = {
  tokio: ['cab_A', 'cab_C', 'cab_D', 'cab_B'],
  ny: ['cab_ny', 'cab_ny_d', 'cab_ny_n', 'cab_C'],
  londres: ['cab_londres', 'cab_londres_d', 'cab_londres_n', 'cab_D'],
  cdmx: ['cab_cdmx', 'cab_cdmx_d', 'cab_cdmx_n', 'cab_cdmx'],
  roma: ['cab_roma', 'cab_roma_d', 'cab_roma_n', 'cab_roma'],
  paris: ['cab_paris', 'cab_paris_d', 'cab_paris_n', 'cab_paris'],
  seul: ['cab_seul', 'cab_seul_d', 'cab_seul_n', 'cab_seul'],
  bangkok: ['cab_bangkok', 'cab_bangkok_d', 'cab_bangkok_n', 'cab_bangkok_d2'],
  rio: ['cab_rio', 'cab_rio_d', 'cab_rio_n', 'cab_rio']
};

/* ==== js/data/daily.js ==== */
/* Reto diario: el mismo vuelo para todos los jugadores cada día (se arma con la fecha). */
window.Daily = (function () {
  const MODS = [
    { id: 'turbulencia', name: 'Turbulencia', desc: 'Los pasajeros se desesperan más rápido', patience: 0.8 },
    { id: 'hora_pico', name: 'Hora pico', desc: 'Llegan pedidos más seguido', spawn: 0.8 },
    { id: 'dos_platos', name: 'Barra chica', desc: 'Solo tienes 2 platos', plates: 2 },
    { id: 'vuelo_largo', name: 'Vuelo largo', desc: 'Más tiempo, pero la meta es más alta', time: 1.25, goal: 1.3 },
    { id: 'tranquilo', name: 'Cielo despejado', desc: 'Pasajeros pacientes, meta alta', patience: 1.25, goal: 1.25 },
    { id: 'expreso', name: 'Expreso', desc: 'Poco tiempo y meta baja: ¡corre!', time: 0.75, goal: 0.8 }
  ];
  const pad = (n) => String(n).padStart(2, '0');
  function today() { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function rng(seedStr) { let h = 2166136261; for (const c of seedStr) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  function level(date) {
    date = date || today();
    const r = rng('skychef-' + date), pick = (a) => a[Math.floor(r() * a.length)];
    const city = pick(CITIES), mod = pick(MODS), aisles = 2 + Math.floor(r() * 2);
    const pool = city.levels[9].menu.slice(); const menu = [];
    while (menu.length < 4) { const x = pool.splice(Math.floor(r() * pool.length), 1)[0]; menu.push(x); }
    const base = { goal: aisles === 2 ? 12 : 15, time: aisles === 2 ? 130 : 150, patience: 32, spawnEvery: 3.4 };
    return {
      id: 'daily-' + date, date, daily: true, city: city.id, cityName: city.name, num: 0, aisles, menu, mod,
      goal: Math.round(base.goal * (mod.goal || 1)), time: Math.round(base.time * (mod.time || 1)),
      patience: base.patience * (mod.patience || 1), spawnEvery: base.spawnEvery * (mod.spawn || 1), plates: mod.plates || null
    };
  }
  const REWARD = { coins: 350, gems: 15 };
  return { today, level, REWARD,
    best() { const d = Player.s.dailyRun || {}; return d.date === today() ? d : { date: today(), best: 0, won: false, tries: 0 }; },
    /* guarda el intento; devuelve el premio si es la primera vez que se gana hoy */
    record(r) {
      const b = this.best(); b.tries++; const firstWin = r.won && !b.won;
      if (r.score > b.best) b.best = r.score;
      if (r.won) b.won = true;
      Player.s.dailyRun = b;
      if (firstWin) { Player.s.coins += REWARD.coins; Player.s.gems += REWARD.gems; Player.s.stats.dailyWins = (Player.s.stats.dailyWins || 0) + 1; }
      Player.save(); return firstWin ? REWARD : null;
    }
  };
})();

/* ==== js/data/shop.js ==== */
/* Artículos que se compran con gemas. Las decoraciones se quedan puestas; uniformes y carritos se eligen uno a la vez. */
window.SHOP = {
  decor: [
    { id: 'cortinas', name: 'Cortinas Sakura', img: 'decor_cortinas', gems: 30, desc: 'Pasajeros +8% más pacientes', b: { pat: 0.08 } },
    { id: 'linternas', name: 'Linternas', img: 'decor_linternas', gems: 40, desc: 'Propinas +25%', b: { tip: 0.25 } },
    { id: 'vajilla', name: 'Vajilla Laca Roja', img: 'decor_vajilla', gems: 45, desc: 'Cada platillo paga +15%', b: { price: 0.15 } },
    { id: 'uniforme', name: 'Uniforme 1964', img: 'decor_uniforme', gems: 60, desc: 'Experiencia +30%', b: { xp: 0.3 } },
    { id: 'dc_faroles', name: 'Guirnalda de faroles', img: 'dc_faroles', gems: 70, desc: 'Cuelga en el techo · Propinas +10%', b: { tip: 0.1 }, show: true },
    { id: 'dc_ventana', name: 'Cortina de ventanilla', img: 'dc_ventana', gems: 80, desc: 'Adorna la puerta · Paciencia +6%', b: { pat: 0.06 }, show: true },
    { id: 'dc_bonsai', name: 'Bonsái de cabina', img: 'dc_bonsai', gems: 90, desc: 'Al fondo del pasillo · Experiencia +15%', b: { xp: 0.15 }, show: true },
    { id: 'dc_campana', name: 'Campanita de viento', img: 'dc_campana', gems: 100, desc: 'Cuelga del techo · Platillos +10%', b: { price: 0.1 }, show: true }
  ],
  style: [
    { id: 'uni_kimono', slot: 'uni', name: 'Uniforme kimono', img: 'uni_kimono', gems: 120, desc: 'Propinas +15%', b: { tip: 0.15 } },
    { id: 'uni_blanco', slot: 'uni', name: 'Uniforme jet blanco', img: 'uni_blanco', gems: 100, desc: 'Paciencia +8%', b: { pat: 0.08 } },
    { id: 'uni_capitan', slot: 'uni', name: 'Uniforme de capitana', img: 'uni_capitan', gems: 150, desc: 'Cocinas 10% más rápido', b: { cook: 0.1 } },
    { id: 'uni_sakura', slot: 'uni', name: 'Uniforme sakura', img: 'uni_sakura', gems: 130, desc: 'Experiencia +20%', b: { xp: 0.2 } },
    { id: 'cart_plata', slot: 'cart', name: 'Carrito plateado', img: 'cart_plata', gems: 80, desc: '+1 plato', b: { plate: 1 } },
    { id: 'cart_yatai', slot: 'cart', name: 'Carrito yatai', img: 'cart_yatai', gems: 140, desc: '+1 plato · Propinas +10%', b: { plate: 1, tip: 0.1 } },
    { id: 'cart_dorado', slot: 'cart', name: 'Carrito dorado', img: 'cart_dorado', gems: 200, desc: '+1 plato · Platillos +10%', b: { plate: 1, price: 0.1 } },
    { id: 'pet_salchi', name: 'Salchi, copiloto', img: 'pet_salchi', gems: 220, desc: 'Viaja contigo · Propinas +10% y paciencia +5%', b: { tip: 0.1, pat: 0.05 } }
  ],
  owned(id) { return !!(Player.s.decor || {})[id]; },
  equipped(slot) { return (Player.s.equip || {})[slot] || null; },
  /* suma de bonos activos: decoraciones compradas + mascota + uniforme y carrito puestos */
  bonus(k) {
    let t = 0;
    this.decor.forEach(d => { if (this.owned(d.id)) t += d.b[k] || 0; });
    this.style.forEach(d => { if (this.owned(d.id) && (!d.slot || this.equipped(d.slot) === d.id)) t += d.b[k] || 0; });
    return t;
  },
  uniform() { return this.equipped('uni'); },
  /* posiciones dentro de la cabina (coordenadas del escenario, fondo con top:-200) */
  DECO_POS: {
    dc_faroles: [{ left: 250, top: 100, width: 380 }, { left: 1146, top: 100, width: 380, flip: true }],
    dc_campana: [{ left: 1500, top: 96, width: 96 }],
    dc_ventana: [{ left: 150, top: 150, width: 150 }],
    dc_bonsai: [{ left: 948, top: 330, width: 96, z: 3 }],
    cart: [{ left: 690, top: 300, width: 128, z: 3 }],
    pet_salchi: [{ left: 560, top: 585, width: 160, z: 14 }]
  },
  shown(id) { return this.owned(id) && !(Player.s.hideDeco || {})[id]; },
  /* pinta decoraciones visibles en un contenedor (cabina del vuelo o vista previa del perfil) */
  paint(box) {
    box.innerHTML = '';
    const put = (img, list) => list.forEach(pos => { const i = document.createElement('img'); i.src = UI.A(img); i.alt = '';
      Object.assign(i.style, { left: pos.left + 'px', top: pos.top + 'px', width: pos.width + 'px', zIndex: pos.z || 2, transform: pos.flip ? 'scaleX(-1)' : '' }); box.appendChild(i); });
    /* las cortinas no van en la cabina: cada avión tiene las ventanas en otro lugar (se lucen en tu cuarto) */
    ['dc_bonsai', 'dc_faroles', 'dc_campana'].forEach(id => { if (this.shown(id)) put(id, this.DECO_POS[id]); });
    const c = this.equipped('cart'); if (c && this.shown(c)) put(c, this.DECO_POS.cart);
    if (this.shown('pet_salchi')) put('pet_salchi', this.DECO_POS.pet_salchi);
  }
};

/* ==== js/player.js ==== */
/* PlayerData: monedas, gemas, nivel, mejoras, progreso y recompensas. Se guarda solo. */
window.Player = (function () {
  const UPGRADES = {
    cocina: [
      { id: 'estufa', name: 'Estufa Mejorada', img: 'up_estufa', desc: 'Olla y plancha cocinan 10% más rápido por nivel', base: 1500, max: 5 },
      { id: 'cafetera', name: 'Cafetera Rápida', img: 'up_cafetera', desc: 'Pasajeros +7% de paciencia por nivel', base: 1200, max: 5 },
      { id: 'horno', name: 'Horno Turbo', img: 'up_horno', desc: 'La freidora cocina 10% más rápido por nivel', base: 1200, max: 5 }
    ],
    ingredientes: [
      { id: 'fideos', name: 'Ingredientes Frescos', img: 'ing_huevo', desc: '+3 monedas en todos los platillos, por nivel', base: 1100, max: 5 },
      { id: 'pescado', name: 'Especias Secretas', img: 'ing_chile', desc: 'Platillos pagan +6% por nivel', base: 1300, max: 5 },
      { id: 'res', name: 'Despensa Grande', img: 'st_plato', desc: 'Experiencia +5% por nivel', base: 1000, max: 5 }
    ],
    aeronave: [
      { id: 'asientos', name: 'Asientos Cómodos', img: 'up_asiento', desc: 'Pasajeros +7% de paciencia por nivel', base: 1800, max: 5 },
      { id: 'carrito', name: 'Carrito Veloz', img: 'up_carrito', desc: '+1 plato en la barra por nivel', base: 2500, max: 2 },
      { id: 'avion', name: 'Avión Más Grande', img: 'plane', desc: '+10 segundos en cada vuelo por nivel', base: 3000, max: 3 }
    ],
    habilidades: [
      { id: 'sonrisa', name: 'Sonrisa Hospitalaria', img: 'ic_star', desc: 'Propinas +10% por nivel', base: 1300, max: 5 },
      { id: 'reflejos', name: 'Reflejos de Chef', img: 'ic_clock', desc: 'La comida tarda +1.5 s más en quemarse por nivel', base: 1000, max: 5 },
      { id: 'memoria', name: 'Buena Memoria', img: 'ic_book', desc: '2 ⭐ aunque se enoje 1 pasajero más, por nivel', base: 1600, max: 3 },
      { id: 'combo', name: 'Ritmo de Cocina', img: 'ic_clock', desc: 'El combo dura +1 s más entre entregas, por nivel', base: 1400, max: 4 },
      { id: 'vip', name: 'Imán de VIPs', img: 'ic_trophy', desc: '+4% de pasajeros VIP (pagan doble), por nivel', base: 1800, max: 5 }
    ],
    vuelo: [
      { id: 'cinturon', name: 'Cinturones', img: 'up_asiento', desc: 'Turbulencia: −12% desesperación', base: 1600, max: 4 },
      { id: 'charola', name: 'Charola Firme', img: 'st_plato', desc: '−20% de que se caiga algo', base: 1700, max: 3 },
      { id: 'manejo', name: 'Piloto Experto', img: 'plane', desc: '“¡Buen manejo!” paga +30%', base: 1400, max: 4 },
      { id: 'alfombra', name: 'Alfombra Roja', img: 'ic_crown', desc: 'VIP 10% más pacientes', base: 1900, max: 3 },
      { id: 'combo2', name: 'Combo Dorado', img: 'ic_coin', desc: 'Combo paga hasta +25% más', base: 2200, max: 2 }
    ]
  };
  const seedStars = (arr) => arr;
  /* jugador nuevo: arranca desde cero (el ranking es real) */
  const DEFAULT = {
    level: 1, xp: 0, coins: 300, gems: 20,
    stars: {},
    upg: { combo: 0, vip: 0, cinturon: 0, charola: 0, manejo: 0, alfombra: 0, combo2: 0, estufa: 0, cafetera: 0, horno: 0, fideos: 0, pescado: 0, res: 0, asientos: 0, carrito: 0, avion: 0, sonrisa: 0, reflejos: 0, memoria: 0 },
    owned: { ramen: true, sushi: true, onigiri: true, burger: true, tonkatsu: true, okonomiyaki: true },
    decor: {},
    daily: { day: 1, claimedDay: 0, lastClaim: null },
    stats: { served: 0, flights: 0, flawless: 0, expertWins: 0, dailyWins: 0 },
    claimed: {}, best: {}, dailyRun: null, alias: '',
    sound: true,
    lastCity: 'tokio', lastLevel: 'tokio-1'
  };
  let s = Object.assign(JSON.parse(JSON.stringify(DEFAULT)), Storage.load() || {});
  ['coins', 'gems', 'xp'].forEach(k => { if (!Number.isFinite(s[k])) s[k] = DEFAULT[k]; });   // repara datos dañados
  const listeners = [];
  const save = () => { s.savedAt = Date.now(); Storage.save(s); listeners.forEach(f => f()); };
  const api = {
    get s() { return s; }, UPGRADES, save,
    onChange(f) { listeners.push(f); },
    /* carga el progreso de la nube (misma cuenta en otro cel); las preferencias de este aparato se quedan */
    replace(data, at) {
      const keep = {}; ['sound', 'serveMode', 'introSeen', 'news24', 'tipsSeen', 'acct'].forEach(k => { if (k in s) keep[k] = s[k]; });
      s = Object.assign(JSON.parse(JSON.stringify(DEFAULT)), data, keep); s.savedAt = at || Date.now();
      Storage.save(s); listeners.forEach(f => f());
    },
    fmt: (n) => Math.round(n).toLocaleString('en-US'),
    addCoins(n) { s.coins += n; save(); },
    addGems(n) { s.gems += n; save(); },
    spend(n, cur = 'coins') { if (!Number.isFinite(n) || n < 0 || s[cur] < n) return false; s[cur] -= n; save(); return true; },
    addXP(n) { s.xp += n; let up = false; while (s.xp >= 100) { s.xp -= 100; s.level++; up = true; } save(); return up; },
    upgLevel(id) { return s.upg[id] || 0; },
    upgCost(u) { return Math.round(u.base * 1.8 * Math.pow(1.6, Math.max(0, api.upgLevel(u.id) - 1)) / 50) * 50; },
    buyUpgrade(u) {
      const lv = api.upgLevel(u.id); if (lv >= u.max) return 'max';
      if (!api.spend(api.upgCost(u))) return 'coins';
      s.upg[u.id] = lv + 1; window.ACHV && ACHV.add('upg'); save(); return 'ok';
    },
    cityStars(id) { return (s.stars[id] || []).reduce((a, b) => a + b, 0); },
    levelStars(l) { return (s.stars[l.city] || [])[l.num - 1] || 0; },
    unlocked(l) { return l.num === 1 || api.levelStars(Levels.city(l.city).levels[l.num - 2]) > 0; },
    setStars(l, n) { const a = s.stars[l.city] || (s.stars[l.city] = Array(20).fill(0)); a[l.num - 1] = Math.max(a[l.num - 1] || 0, n); save(); },
    setBest(l, score) { s.best = s.best || {}; if (score > (s.best[l.id] || 0)) { s.best[l.id] = score; save(); } },
    /* puntos de chef = suma de tu mejor puntuación en cada vuelo */
    chefPoints() { return Object.values(s.best || {}).reduce((a, b) => a + b, 0); },
    totalStars() { return Object.keys(s.stars).reduce((a, k) => a + api.cityStars(k), 0); },
    /* recompensas diarias: ciclo de 7 días */
    DAILY: [{ t: 'coins', n: 80 }, { t: 'coins', n: 150 }, { t: 'gems', n: 5 }, { t: 'coins', n: 300 }, { t: 'recipe', n: 300 }, { t: 'coins', n: 500 }, { t: 'chest', n: 800 }],
    dailyAvailable() {
      const today = new Date().toDateString();
      return s.daily.lastClaim !== today;
    },
    claimDaily() {
      if (!api.dailyAvailable()) return null;
      const r = api.DAILY[(s.daily.day - 1) % 7];
      if (r.t === 'gems') s.gems += r.n; else if (r.t === 'chest') { s.coins += r.n; s.gems += 10; } else s.coins += r.n;
      s.daily.claimedDay = s.daily.day; s.daily.lastClaim = new Date().toDateString();
      s.daily.day = s.daily.day % 7 + 1; save(); return r;
    },
    reset() { Storage.clear(); s = JSON.parse(JSON.stringify(DEFAULT)); save(); }
  };
  return api;
})();

/* ==== js/orders.js ==== */
/* OrderManager: pasajeros por pasillo y el ciclo de cada pedido.
   Estados: pensando → pendiente → preparando → listo → entregado (o enojado si se acaba la paciencia) */
window.Orders = (function () {
  let aisles = [], spawnT = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ACTIVE = ['pendiente', 'preparando', 'listo'];
  return {
    ACTIVE,
    get aisles() { return aisles; },
    city: 'tokio',
    scene(a) { return (CABINS[this.city] || CABINS.tokio)[a % 4]; },
    create(level) {
      aisles = []; this.city = level.city;
      for (let a = 0; a < level.aisles; a++) {
        const pool = PASSENGERS.map((_, i) => i).sort(() => Math.random() - 0.5);
        const slots = SEATS.map((b, i) => ({ aisle: a, idx: i, look: pool[i], state: 'pensando', recipe: null, pat: 100, t: rnd(0.5, 6) }));
        aisles.push(slots);
      }
      spawnT = 0.6;
    },
    all() { return aisles.flat(); },
    active() { return this.all().filter(o => ACTIVE.includes(o.state)); },
    /* avanza el tiempo; devuelve cuántos pasajeros se enojaron */
    tick(dt, cfg) {
      let lost = 0;
      for (const o of this.all()) {
        if (o.state === 'pensando' || o.state === 'entregado' || o.state === 'enojado') {
          o.t -= dt;
          if (o.t <= 0 && o.state !== 'pensando') { o.state = 'pensando'; o.recipe = null; o.pat = 100; o.t = rnd(2, 6); }
        } else {
          o.pat -= dt * 100 / cfg.patience * (o.vip ? 1.35 * (cfg.vipSlow || 1) : 1) * (cfg.turb || 1);
          if (o.pat <= 0) { o.state = 'enojado'; o.t = 1.4; lost++; }
        }
      }
      spawnT -= dt;
      const maxActive = 2 + cfg.aisles * 2;
      if (spawnT <= 0) {
        spawnT = cfg.spawnEvery * rnd(0.8, 1.2);
        if (this.active().length < maxActive) {
          const free = this.all().filter(o => o.state === 'pensando' && o.t <= 0);
          if (free.length) {
            const o = free[Math.floor(Math.random() * free.length)];
            o.state = 'pendiente'; o.recipe = cfg.menu[Math.floor(Math.random() * cfg.menu.length)]; o.pat = 100; o.at = (Orders.seq = (Orders.seq || 0) + 1);
            /* pasajero VIP: paga doble pero se desespera más rápido (desde el vuelo 3) */
            o.vip = (cfg.num || 3) >= 3 && Math.random() < 0.10 + 0.04 * Player.upgLevel('vip');
            if (o.vip) this.newVip = o;
          }
        }
      }
      return lost;
    },
    /* listo / preparando según lo que hay en la barra */
    syncStates(readyCount, preparing) {
      const counts = Object.assign({}, readyCount);
      const act = this.active().sort((a, b) => a.pat - b.pat);
      for (const o of act) {
        if (counts[o.recipe] > 0) { o.state = 'listo'; counts[o.recipe]--; }
        else if (preparing.has(o.recipe)) o.state = 'preparando';
        else o.state = 'pendiente';
      }
    },
    deliver(o) { o.state = 'entregado'; o.t = 0.9; }
  };
})();

/* ==== js/kitchen.js ==== */
/* KitchenEngine: reloj de la partida, estaciones, platos y entregas */
window.Kitchen = (function () {
  let L = null, st = null, raf = 0, last = 0;
  const listeners = { tick: [], event: [], end: [], revive: [] };
  const REVIVE = 5;
  /* decoraciones compradas con gemas: dan bonos */
  const dec = (id) => !!(Player.s.decor || {})[id];
  const emit = (k, d) => listeners[k].forEach(f => f(d));
  const up = (id) => Player.upgLevel(id);

  function cfg() {
    return {
      aisles: L.aisles, menu: L.menu, spawnEvery: L.spawnEvery, num: L.daily ? 8 : L.num,
      /* turbulencia: amarilla x1.5, roja x2 de desesperación */
      turb: st && st.tb ? 1 + ((st.tb.kind === 'r' ? 1 : 0.5) * (1 - 0.12 * up('cinturon'))) : 1, vipSlow: 1 - 0.1 * up('alfombra'),
      patience: L.patience * (1 + 0.07 * (up('asientos') - 1 + up('cafetera')) + SHOP.bonus('pat'))
    };
  }
  function cookTime(sid) {
    const base = STATIONS[sid].time;
    const lv = sid === 'freidora' ? up('horno') : up('estufa');
    return base * Math.max(0.5, 1 - 0.1 * (lv - 1));
  }
  function start(level) {
    L = level;
    const needed = new Set();
    level.menu.forEach(r => RecipesData.get(r).buy.forEach(i => INGREDIENTS[i].cook && needed.add(INGREDIENTS[i].cook)));
    const ings = []; level.menu.forEach(r => RecipesData.get(r).buy.forEach(i => { if (!ings.includes(i)) ings.push(i); }));
    st = {
      time: level.time + 10 * up('avion'), total: level.time + 10 * up('avion'),
      served: 0, lost: 0, coins: 0, score: 0, aisle: 0, sel: -1, paused: false, over: false,
      /* más dificultad = más hornillas por estación (1 pasillo: 1 · 2 pasillos: 2 · 3+: 3) */
      stations: Object.keys(STATIONS).filter(k => needed.has(k)).flatMap(k => Array.from({ length: Math.min(3, Math.max(1, level.aisles)) }, (_, n) => ({ id: k + n, type: k, item: null, status: 'idle', p: 0, t: 0 }))),
      plates: Array.from({ length: level.plates || 3 + up('carrito') + SHOP.bonus('plate') }, () => ({ parts: [], dish: null })),
      ings
    };
    st.el = 0; st.turbs = planTurb(level, st.total); st.tb = null;
    Orders.create(level); Music.unduck();
    cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
    emit('tick', st);
  }
  /* turbulencias: amarilla (suave) desde el vuelo 6; roja (fuerte) se suma desde el vuelo 11 */
  function planTurb(level, T) {
    const n = level.daily ? 8 : level.num, r = (a, b) => (a + Math.random() * (b - a)) * T, out = [];
    if (n >= 11) { const yFirst = Math.random() < 0.5; out.push({ kind: 'y', at: r(yFirst ? 0.2 : 0.6, yFirst ? 0.4 : 0.78) }, { kind: 'r', at: r(yFirst ? 0.6 : 0.2, yFirst ? 0.78 : 0.4) }); }
    else if (n >= 6) out.push({ kind: 'y', at: r(0.3, 0.7) });
    return out;
  }
  const TURB = 8;
  function turbulence(dt) {
    st.el += dt;
    for (const t of st.turbs) {
      if (!t.warned && st.el >= t.at - 2) { t.warned = true; emit('event', { turb: 'warn', kind: t.kind }); Sfx.play('buzz'); }
      if (!t.done && !st.tb && st.el >= t.at) {
        t.done = true;
        st.tb = { kind: t.kind, end: st.el + TURB, lost0: st.lost, dropAt: t.kind === 'r' ? st.el + 2 + Math.random() * 5 : 0 };
        emit('event', { turb: 'start', kind: t.kind });
      }
    }
    const tb = st.tb; if (!tb) return;
    /* turbulencia roja: al azar se cae un plato listo o 1-2 ingredientes de un plato a medias (máximo una vez) */
    if (tb.dropAt && st.el >= tb.dropAt) {
      tb.dropAt = 0;
      const full = st.plates.map((p, i) => p.dish ? i : -1).filter(i => i >= 0);
      const part = st.plates.map((p, i) => !p.dish && p.parts.length ? i : -1).filter(i => i >= 0);
      const pick = (a) => a[Math.floor(Math.random() * a.length)];
      if ((full.length || part.length) && Math.random() < 0.7 * (1 - 0.2 * up('charola'))) {
        const kind = !part.length ? 'dish' : !full.length ? 'parts' : (Math.random() < 0.5 ? 'dish' : 'parts');
        let i, msg;
        if (kind === 'dish') { i = pick(full); st.plates[i] = { parts: [], dish: null }; if (st.sel === i) st.sel = -1; msg = '¡Se cayó un plato listo!'; }
        else {
          i = pick(part); const p = st.plates[i], n = Math.min(p.parts.length, Math.random() < 0.5 ? 1 : 2);
          const lost = p.parts.splice(p.parts.length - n, n);
          msg = n === 1 ? '¡Se cayó ' + INGREDIENTS[lost[0]].name.toLowerCase() + ' del plato!' : '¡Se cayeron 2 ingredientes del plato!';
        }
        Sfx.play('buzz'); emit('event', { turb: 'drop', i, msg }); sync();
      }
    }
    if (st.el >= tb.end) {
      const ok = st.lost === tb.lost0, bonus = ok ? Math.round((tb.kind === 'r' ? 80 : 40) * (1 + 0.3 * up('manejo'))) : 0;
      if (ok) st.coins += bonus;
      st.tb = null; emit('event', { turb: 'end', kind: tb.kind, ok, bonus });
    }
  }
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!st.paused && !st.over) update(dt);
    if (!st.over) raf = requestAnimationFrame(loop);
  }
  function update(dt) {
    st.time -= dt; turbulence(dt);
    for (const s of st.stations) {
      if (s.status === 'cook') { s.p += dt / (cookTime(s.type) * (1 - SHOP.bonus('cook'))); if (s.p >= 1) { s.p = 1; s.status = 'ready'; s.t = 0; Sfx.play('ready'); } }
      else if (s.status === 'ready') { s.t += dt; if (s.t > 7 + 1.5 * up('reflejos')) { s.status = 'burnt'; s.item = 'quemado'; emit('event', { msg: '¡Se quemó en la ' + STATIONS[s.type].name.toLowerCase() + '!' }); Sfx.play('buzz'); } }
    }
    const lost = Orders.tick(dt, cfg());
    if (Orders.newVip) { const o = Orders.newVip; Orders.newVip = null; emit('event', { vipIn: o }); }
    if (lost) { st.lost += lost; Sfx.play('angry'); emit('event', { msg: lost > 1 ? 'Pasajeros molestos' : 'Un pasajero se molestó' }); }
    sync();
    if (st.served >= L.goal) finish();
    else if (st.time <= 0) {
      /* se acabó el tiempo: una vez por vuelo se ofrece revivir con gemas */
      if (!st.revived && !L.daily) { st.time = 0; st.paused = true; Music.duck(0.15); emit('revive', st); }
      else finish();
    }
    emit('tick', st);
  }
  function sync() {
    const ready = {}, prep = new Set();
    st.plates.forEach(p => { if (p.dish) ready[p.dish] = (ready[p.dish] || 0) + 1; else if (p.parts.length) RECIPES.forEach(r => { if (L.menu.includes(r.id) && p.parts.every(x => r.parts.includes(x))) prep.add(r.id); }); });
    st.stations.forEach(s => { if (s.item && s.status !== 'burnt') { const out = INGREDIENTS[s.item].becomes; RECIPES.forEach(r => { if (r.parts.includes(out)) prep.add(r.id); }); } });
    Orders.syncStates(ready, prep);
  }
  function plateFor(part) {
    const fits = (p) => !p.dish && RecipesData.canBecome(p.parts.concat(part), L.menu);
    if (st.sel >= 0 && fits(st.plates[st.sel])) return st.sel;
    let i = st.plates.findIndex(p => p.parts.length && fits(p));
    if (i < 0) i = st.plates.findIndex(p => !p.parts.length);
    return i;
  }
  function addToPlate(i, part) {
    const p = st.plates[i]; p.parts.push(part);
    const r = RecipesData.match(p.parts, L.menu); if (r) { p.dish = r.id; Sfx.play('ready'); }
  }
  const A = {
    ingredient(id) {
      const ing = INGREDIENTS[id];
      /* hay ingredientes que unas recetas usan crudos y otras cocinados (p. ej. harina de yuca, verduras):
         si un plato ya va armando una receta que lo pide crudo, va directo al plato; si no, se cocina */
      if (ing.cook) {
        const menu = L.menu.map(r => RecipesData.get(r));
        const raw = menu.some(r => r.parts.includes(id)), cooked = menu.some(r => r.parts.includes(ing.becomes));
        if (raw) {
          const fits = (p) => !p.dish && RecipesData.canBecome(p.parts.concat(id), L.menu);
          let i = -1;
          if (!cooked) i = plateFor(id);
          else if (st.sel >= 0 && st.plates[st.sel].parts.length && fits(st.plates[st.sel])) i = st.sel;
          else i = st.plates.findIndex(p => p.parts.length && fits(p));
          if (i >= 0) { addToPlate(i, id); Sfx.play('add'); sync(); return emit('tick', st); }
        }
      }
      if (ing.cook) {
        const s = st.stations.find(x => x.type === ing.cook && x.status === 'idle');
        if (!s) { Sfx.play('buzz'); const n = STATIONS[ing.cook].name.toLowerCase(), many = st.stations.filter(x => x.type === ing.cook).length > 1; return emit('event', { msg: many ? 'Todas las hornillas de ' + n + ' están ocupadas' : 'La ' + n + ' está ocupada' }); }
        Object.assign(s, { item: id, status: 'cook', p: 0, t: 0 }); Sfx.play('add');
      } else {
        const i = plateFor(id);
        if (i < 0) { Sfx.play('buzz'); return emit('event', { msg: 'No hay plato donde poner ' + ing.name.toLowerCase() }); }
        addToPlate(i, id); Sfx.play('add');
      }
      sync(); emit('tick', st);
    },
    station(sid) {
      const s = st.stations.find(x => x.id === sid) || st.stations.find(x => x.type === sid && x.status === 'ready') || st.stations.find(x => x.type === sid && x.status === 'burnt');
      if (!s) return;
      if (s.status === 'burnt') { Object.assign(s, { item: null, status: 'idle', p: 0 }); Sfx.play('click'); }
      else if (s.status === 'ready') {
        const part = INGREDIENTS[s.item].becomes, i = plateFor(part);
        if (i < 0) { Sfx.play('buzz'); return emit('event', { msg: 'Libera un plato primero' }); }
        addToPlate(i, part); Object.assign(s, { item: null, status: 'idle', p: 0 }); Sfx.play('add');
      }
      sync(); emit('tick', st);
    },
    /* modo de entrega: 'auto' = al tocar el plato va con quien lo pidió primero; 'manual' = tocas el plato y luego al pasajero (o lo arrastras) */
    plate(i) {
      const p = st.plates[i], manual = Player.s.serveMode === 'manual';
      if (p.dish && !manual) {
        const want = Orders.all().filter(x => Orders.ACTIVE.includes(x.state) && x.recipe === p.dish);
        const o = want.filter(x => x.aisle === st.aisle).sort((a, b) => (a.at || 0) - (b.at || 0))[0] || want.sort((a, b) => (a.at || 0) - (b.at || 0))[0];
        if (o) { if (o.aisle !== st.aisle) emit('event', { msg: 'Entregado en el pasillo ' + (o.aisle + 1) }); return serve(o, i); }
        st.sel = i; emit('event', { msg: 'Nadie pidió ' + RecipesData.get(p.dish).name.toLowerCase() });
      } else if (p.dish && manual) {
        st.sel = st.sel === i ? -1 : i;
        if (st.sel === i) emit('event', { msg: 'Ahora toca al pasajero', hint: true });
      } else st.sel = st.sel === i ? -1 : i;
      Sfx.play('click'); emit('tick', st);
    },
    bubble(aisle, idx) {
      const o = Orders.aisles[aisle][idx];
      if (!Orders.ACTIVE.includes(o.state)) return;
      const manual = Player.s.serveMode === 'manual', sp = st.sel >= 0 ? st.plates[st.sel] : null;
      if (manual) {
        if (!sp || !sp.dish) { Sfx.play('buzz'); return emit('event', { msg: 'Primero toca un plato listo' }); }
        if (sp.dish !== o.recipe) { Sfx.play('buzz'); return emit('event', { msg: 'Pidió ' + RecipesData.get(o.recipe).name.toLowerCase() }); }
        return serve(o, st.sel);
      }
      let i = sp && sp.dish === o.recipe ? st.sel : st.plates.findIndex(p => p.dish === o.recipe);
      if (i >= 0) return serve(o, i);
      Sfx.play('buzz');
      emit('event', { msg: sp && sp.dish ? 'Pidió ' + RecipesData.get(o.recipe).name.toLowerCase() : 'Prepara ' + RecipesData.get(o.recipe).name.toLowerCase() + ' primero' });
    },
    /* entrega manual: arrastraste el plato i hasta un pasajero */
    serveTo(i, aisle, idx) {
      const p = st.plates[i], o = Orders.aisles[aisle] && Orders.aisles[aisle][idx];
      if (!p || !p.dish || !o || !Orders.ACTIVE.includes(o.state)) { Sfx.play('buzz'); return; }
      if (o.recipe !== p.dish) { Sfx.play('buzz'); return emit('event', { msg: 'Pidió ' + RecipesData.get(o.recipe).name.toLowerCase() }); }
      serve(o, i);
    },
    trash() {
      let i = st.sel >= 0 ? st.sel : st.plates.map(p => p.parts.length > 0).lastIndexOf(true);
      if (i < 0) return;
      st.plates[i] = { parts: [], dish: null }; st.sel = -1; Sfx.play('click'); sync(); emit('tick', st);
    },
    aisle(a) { if (a < L.aisles) { st.aisle = a; Sfx.play('click'); emit('tick', st); } },
    pause() { st.paused = true; Music.duck(0.15); },
    resume() { st.paused = false; last = performance.now(); Music.unduck(); },
    revive() { if (!Player.spend(REVIVE, 'gems')) return false; st.revived = true; st.time = 30; st.paused = false; last = performance.now(); Music.unduck(); emit('tick', st); return true; },
    giveUp() { st.revived = true; st.paused = false; finish(); },
    quit() { st.over = true; cancelAnimationFrame(raf); Music.unduck(); }
  };
  function serve(o, i) {
    const r = RecipesData.get(o.recipe);
    const bonus = up('fideos');   // Ingredientes Frescos: aplica a todos los platillos
    const tip = Math.round(o.pat / 100 * 12 * (1 + 0.1 * up('sonrisa') + SHOP.bonus('tip')));
    /* economía: cada platillo paga ~30% de su precio de carta + propina + mejoras */
    let gain = Math.round(r.price * 0.3 * (1 + SHOP.bonus('price') + 0.06 * up('pescado'))) + tip + bonus * 3 + ((Player.s.recipeLv || {})[r.id] || 0) * 8;
    st.plates[i] = { parts: [], dish: null }; if (st.sel === i) st.sel = -1;
    /* combo: entregas seguidas (menos de 6 s entre una y otra) suben el multiplicador hasta x2 */
    const now = performance.now() / 1000, win = 6 + up('combo');
    st.combo = (st.lastServe && now - st.lastServe < win) ? Math.min(11 + 3 * up('combo2'), (st.combo || 1) + 1) : 1; st.lastServe = now;
    const mult = (1 + Math.min(1 + 0.25 * up('combo2'), (st.combo - 1) * 0.1)) * (o.vip ? 2 : 1);
    gain = Math.round(gain * mult);
    Orders.deliver(o); st.served++; st.coins += gain; st.score += gain * 6 + Math.round(o.pat) * 3;
    Player.s.stats.served++;
    Sfx.play('serve'); emit('event', { serve: true, o, gain, combo: st.combo, vip: o.vip });
    sync(); emit('tick', st);
  }
  function finish() {
    if (st.over) return; st.over = true; cancelAnimationFrame(raf);
    const won = st.served >= L.goal;
    const stars = won ? (st.lost === 0 ? 3 : st.lost <= 2 + up('memoria') ? 2 : 1) : 0;
    const gems = won ? stars * 2 + (st.lost === 0 ? 4 : 0) : 0;
    Player.s.stats.flights++;
    if (won && st.lost === 0) Player.s.stats.flawless++;
    if (won && L.aisles === 4) Player.s.stats.expertWins++;
    let dailyPrize = null;
    if (L.daily) dailyPrize = Daily.record({ won, score: st.score });
    else { if (won) Player.setStars(L, stars); Player.setBest(L, st.score); }
    if (won) st.coins += 40 * stars;   // premio por estrellas al aterrizar
    Player.addCoins(st.coins); Player.addGems(gems);
    const levelUp = Player.addXP(Math.round((won ? 30 + stars * 10 : 10) * (1 + SHOP.bonus('xp') + 0.05 * up('res'))));
    Sfx.play(won ? 'win' : 'lose');
    Music.duck(0.12, 2500);
    emit('end', { won, stars, gems, dailyPrize, coins: st.coins, score: st.score, served: st.served, lost: st.lost, level: L, levelUp });
  }
  return {
    start, A, REVIVE, on(k, f) { listeners[k].push(f); },
    get state() { return st; }, get level() { return L; }
  };
})();

/* ==== js/data/achievements.js ==== */
/* Logros: retos de la semana (cambian cada lunes y se repiten) + logros fijos difíciles con premios grandes */
window.ACHV = (function () {
  const P = () => Player.s;
  /* contadores que ya lleva la cocina en Player.s.stats (no se duplican en el total) */
  const NATIVE = ['served', 'flights', 'flawless', 'expertWins', 'dailyWins'];

  /* ---------- semana ---------- */
  function weekId(d = new Date()) {
    const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const day = (t.getDay() + 6) % 7; t.setDate(t.getDate() - day + 3);
    const y = t.getFullYear(), f = new Date(y, 0, 4);
    return y + '-W' + String(1 + Math.round(((t - f) / 864e5 - 3 + ((f.getDay() + 6) % 7)) / 7)).padStart(2, '0');
  }
  function daysLeft() { const d = new Date(); return 7 - ((d.getDay() + 6) % 7); }
  function rng(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* plantillas semanales: n = [fácil, medio, difícil]; premio crece con el nivel */
  const POOL = [
    { k: 'served', t: 'Cocina sin parar', d: n => `Sirve ${n} platillos`, n: [60, 110, 170], c: [600, 1100, 1800] },
    { k: 'wins', t: 'Aterrizajes', d: n => `Gana ${n} vuelos`, n: [6, 10, 15], c: [700, 1200, 1900] },
    { k: 'three', t: 'Puras estrellas', d: n => `Gana ${n} vuelos con 3 ⭐`, n: [4, 7, 10], c: [800, 1400, 2200] },
    { k: 'flawless', t: 'Cero quejas', d: n => `${n} vuelos sin pasajeros enojados`, n: [3, 5, 8], c: [800, 1300, 2100] },
    { k: 'vip', t: 'Alfombra roja', d: n => `Atiende ${n} pasajeros VIP`, n: [8, 15, 25], c: [700, 1200, 2000], g: 3 },
    { k: 'maxCombo', max: true, t: 'Ritmo de fuego', d: n => `Haz un combo de x${n}`, n: [4, 6, 8], c: [500, 1000, 1800] },
    { k: 'turbOk', t: 'Manos firmes', d: n => `Pasa ${n} turbulencias sin quejas`, n: [2, 4, 6], c: [700, 1200, 1800], min: 6 },
    { k: 'turbRed', t: 'Tormenta roja', d: n => `Pasa ${n} turbulencias rojas sin quejas`, n: [1, 2, 4], c: [900, 1500, 2400], g: 5, min: 11 },
    { k: 'coins', t: 'Caja registradora', d: n => `Gana ${Player.fmt(n)} monedas en vuelos`, n: [4000, 8000, 14000], c: [600, 1100, 1800] },
    { k: 'daily', t: 'Retador', d: n => `Juega ${n} retos diarios`, n: [2, 4, 6], c: [500, 900, 1500], g: 4 },
    { k: 'big', t: 'Cabina llena', d: n => `Gana ${n} vuelos con 3 o más pasillos`, n: [3, 6, 10], c: [800, 1400, 2200], min: 9 },
    { k: 'fast', t: 'Vuelo exprés', d: n => `Gana ${n} vuelos con 30 s o más de sobra`, n: [2, 4, 6], c: [700, 1200, 2000] },
    { k: 'chests', t: 'Cazatesoros', d: n => `Abre ${n} cofres`, n: [1, 2, 4], c: [600, 1000, 1600] },
    { k: 'upg', t: 'Taller de cocina', d: n => `Compra ${n} mejoras`, n: [2, 4, 6], c: [500, 900, 1400] },
    { k: 'streak', max: true, t: 'Racha ganadora', d: n => `Gana ${n} vuelos seguidos`, n: [3, 5, 8], c: [700, 1300, 2100] },
    { k: 'city', t: 'Escala en {city}', d: n => `Sirve ${n} platillos en {city}`, n: [25, 45, 70], c: [600, 1100, 1800] },
    { k: 'dish', t: 'Especialidad: {dish}', d: n => `Sirve ${n} de {dish}`, n: [10, 18, 28], c: [500, 900, 1500] },
    { k: 'dish', t: 'Antojo de {dish}', d: n => `Sirve ${n} de {dish}`, n: [10, 18, 28], c: [500, 900, 1500] }
  ];
  const WEEK_N = 7;
  function openCities() { return CITIES.filter(c => Levels.cityOpen(c)); }
  function maxLevelNum() { let m = 1; CITIES.forEach(c => (P().stars[c.id] || []).forEach((s, i) => { if (s) m = Math.max(m, i + 2); })); return m; }
  function makeWeek(id) {
    const r = rng(id + '|' + (P().alias || 'chef')), cities = openCities(), top = maxLevelNum();
    /* dificultad según tu avance: con más estrellas, retos más altos */
    const stars = Player.totalStars(), tier = stars >= 150 ? 2 : stars >= 50 ? 1 : 0;
    const pool = POOL.filter(t => !t.min || top >= t.min).map(t => [r(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const list = [], used = new Set();
    for (const t of pool) {
      if (list.length >= WEEK_N) break;
      const key = t.t; if (used.has(key)) continue; used.add(key);
      const lv = Math.min(2, tier + (r() < 0.3 ? 1 : 0));
      const it = { id: 'w' + list.length, k: t.k, max: !!t.max, n: t.n[lv], c: t.c[lv], g: (t.g || 0) + lv * 2 + 2, t: t.t, d: t.d(t.n[lv]) };
      if (t.k === 'city') { const c = cities[Math.floor(r() * cities.length)]; it.k = 'c:' + c.id; it.t = it.t.replace('{city}', c.name); it.d = it.d.replace('{city}', c.name); it.city = c.id; }
      if (t.k === 'dish') {
        const menu = RECIPES.filter(x => cities.some(c => (x.mx ? 'cdmx' : x.city || 'tokio') === c.id));
        const d = menu[Math.floor(r() * menu.length)]; if (list.some(x => x.k === 'r:' + d.id)) continue;
        it.k = 'r:' + d.id; it.t = it.t.replace('{dish}', d.name); it.d = it.d.replace('{dish}', d.name.toLowerCase()); it.dish = d.id;
      }
      list.push(it);
    }
    return { id, list, c: {}, claimed: {} };
  }
  function week() {
    const id = weekId();
    if (!P().week || P().week.id !== id) { P().week = makeWeek(id); Player.save(); }
    return P().week;
  }

  /* ---------- fijos (difíciles, premios grandes) ---------- */
  const S = (k) => (P().stats || {})[k] || 0;
  const cityStars = (id) => Player.cityStars(id);
  const FIXED = () => [
    { id: 'a0', t: 'Primer Vuelo', d: 'Completa 10 vuelos', cur: S('flights'), n: 10, c: 50, g: 0 },
    { id: 'a2', t: '100 Pedidos', d: 'Sirve 100 platillos', cur: S('served'), n: 100, c: 200, g: 0 },
    { id: 'a3', t: 'Sin Quejas', d: '5 vuelos sin pasajeros enojados', cur: S('flawless'), n: 5, c: 150, g: 0 },
    { id: 'a1', t: 'Chef del Mundo', d: 'Junta 60 ⭐ en total', cur: Player.totalStars(), n: 60, c: 300, g: 5 },
    { id: 'f_world', t: 'Vuelta al mundo', d: 'Abre las 9 ciudades', cur: openCities().length, n: 9, c: 8000, g: 40, hard: 1 },
    { id: 'f_city3', t: 'Ciudad perfecta', d: 'Saca 3 ⭐ en los 20 vuelos de una ciudad', cur: Math.max(0, ...CITIES.map(c => cityStars(c.id))), n: 60, c: 5000, g: 30, hard: 1 },
    { id: 'f_allstars', t: 'Constelación', d: 'Saca 3 ⭐ en TODOS los vuelos (540 ⭐)', cur: Player.totalStars(), n: CITIES.length * 60, c: 50000, g: 200, hard: 1 },
    { id: 'f_served', t: 'Leyenda de la cocina', d: 'Sirve 5,000 platillos', cur: S('served'), n: 5000, c: 15000, g: 60, hard: 1 },
    { id: 'f_flights', t: 'Piloto incansable', d: 'Completa 500 vuelos', cur: S('flights'), n: 500, c: 12000, g: 50, hard: 1 },
    { id: 'f_flawless', t: 'Servicio impecable', d: '100 vuelos sin ningún pasajero enojado', cur: S('flawless'), n: 100, c: 15000, g: 60, hard: 1 },
    { id: 'f_combo', t: 'Imparable', d: 'Llega a un combo de x10', cur: S('maxCombo'), n: 10, c: 6000, g: 30, hard: 1 },
    { id: 'f_vip', t: 'Rey de los VIP', d: 'Atiende 500 pasajeros VIP', cur: S('vip'), n: 500, c: 10000, g: 50, hard: 1 },
    { id: 'f_turb', t: 'Domador de tormentas', d: 'Pasa 50 turbulencias rojas sin quejas', cur: S('turbRed'), n: 50, c: 10000, g: 50, hard: 1 },
    { id: 'f_streak', t: 'Invicto', d: 'Gana 25 vuelos seguidos', cur: S('bestStreak'), n: 25, c: 8000, g: 40, hard: 1 },
    { id: 'f_expert', t: 'Experto de 4 pasillos', d: 'Gana 100 vuelos con 4 pasillos', cur: S('expertWins'), n: 100, c: 12000, g: 50, hard: 1 },
    { id: 'f_daily', t: 'Constancia', d: 'Gana 30 retos diarios', cur: S('dailyWins'), n: 30, c: 10000, g: 60, hard: 1 },
    { id: 'f_rich', t: 'Millonario', d: 'Gana 1,000,000 monedas en vuelos', cur: S('coins'), n: 1000000, c: 20000, g: 80, hard: 1 },
    { id: 'f_recipes', t: 'Maestro culinario', d: `Sube las ${RECIPES.length} recetas a Nv. 3`, cur: RECIPES.filter(r => ((P().recipeLv || {})[r.id] || 0) >= 3).length, n: RECIPES.length, c: 25000, g: 100, hard: 1 },
    { id: 'f_weeks', t: 'Semanas de oro', d: 'Completa todos los retos de 10 semanas', cur: S('weeksDone'), n: 10, c: 20000, g: 100, hard: 1 }
  ].map(a => Object.assign(a, { cur: Math.min(a.cur, a.n) }));

  /* ---------- registrar progreso ---------- */
  const st = () => (P().stats = P().stats || {});
  function add(k, n = 1) {
    const w = week(); w.c[k] = (w.c[k] || 0) + n;
    if (!NATIVE.includes(k) && !/^[cr]:/.test(k)) st()[k] = (st()[k] || 0) + n;
  }
  function max(k, v) {
    const w = week(); w.c[k] = Math.max(w.c[k] || 0, v);
    st()[k] = Math.max(st()[k] || 0, v);
  }
  function weekItems() {
    const w = week();
    const items = w.list.map(it => Object.assign({}, it, { cur: Math.min(it.n, w.c[it.k] || 0), got: !!w.claimed[it.id] }));
    const done = items.filter(i => i.got).length;
    items.push({ id: 'wall', t: 'Semana completa', d: `Reclama los ${items.length} retos de la semana`, cur: done, n: items.length, c: 3000, g: 25, got: !!w.claimed.wall, gold: true });
    return items;
  }
  function fixedItems() { const cl = P().claimed || {}; return FIXED().map(a => Object.assign(a, { got: !!cl[a.id] })); }
  function claimable() { return [...weekItems(), ...fixedItems()].filter(a => !a.got && a.cur >= a.n).length; }
  function claim(id) {
    const wi = weekItems().find(x => x.id === id), fi = !wi && fixedItems().find(x => x.id === id), a = wi || fi;
    if (!a || a.got || a.cur < a.n) return null;
    if (wi) { week().claimed[id] = true; if (id === 'wall') st().weeksDone = (st().weeksDone || 0) + 1; }
    else { P().claimed = P().claimed || {}; P().claimed[id] = true; }
    P().coins += a.c; P().gems += a.g || 0; Player.save();
    return a;
  }

  /* ---------- ganchos con la partida ---------- */
  let flightCity = null;
  function hook() {
    if (!window.Kitchen || hook.done) return; hook.done = true;
    Kitchen.on('event', (e) => {
      if (e.serve) {
        const L = Kitchen.level; add('served'); add('c:' + L.city); add('r:' + e.o.recipe);
        if (e.vip) add('vip');
        if (e.combo) max('maxCombo', e.combo);
      }
      if (e.turb === 'end' && e.ok) { add('turbOk'); if (e.kind === 'r') add('turbRed'); }
    });
    Kitchen.on('end', (r) => {
      add('coins', r.coins || 0);
      if (r.level.daily) add('daily');
      if (r.won) {
        add('wins'); if (r.stars === 3) add('three'); add('flawless', r.lost === 0 ? 1 : 0);
        if (r.level.aisles >= 3) add('big');
        if ((Kitchen.state.time || 0) >= 30) add('fast');
        st().streak = (st().streak || 0) + 1; max('bestStreak', st().streak); max('streak', st().streak);
      } else st().streak = 0;
      week().c.flights = (week().c.flights || 0) + 1;
      Player.save();
    });
  }
  hook();
  return { week, weekItems, fixedItems, claim, claimable, add, max, hook, daysLeft, weekId };
})();

/* ==== js/core/haptics.js ==== */
/* Vibración: Android usa navigator.vibrate con patrones; iPhone (iOS 18+) da un toquecito
   del sistema con un interruptor oculto, y solo cuando el jugador está tocando algo. iPad no vibra. */
window.Haptics = (function () {
  const canVib = 'vibrate' in navigator;
  const isIOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const LEVELS = ['off', 'suave', 'normal', 'fuerte'], SCALE = { suave: 0.6, normal: 1, fuerte: 1.6 };
  const level = () => (window.Player && Player.s.vibe) || 'normal';
  /* patrones en milisegundos: vibra, pausa, vibra… */
  const P = {
    tap: [12], tic: [8], double: [15, 60, 15], no: [25, 50, 25], err3: [20, 40, 20, 40, 20],
    long: [260], vipIn: [15, 50, 15, 50, 60], vipServe: [30, 50, 30], pulse: [40],
    warn: [80, 120, 80], turbY: [40, 90, 40, 90, 40, 90, 40, 90, 40], turbR: [140, 50, 140, 50, 140, 50, 140, 50, 140],
    drop: [90], chest: [20, 40, 20, 40, 20, 40, 140], levelUp: [400], combo: (n) => Array(n * 2 - 1).fill(18).map((v, i) => i % 2 ? 45 : v),
    stars: (n) => Array(Math.max(1, n) * 2 - 1).fill(40).map((v, i) => i % 2 ? 120 : v)
  };
  let sw = null;
  function iosTap() {
    try {
      if (!sw) { sw = document.createElement('label'); sw.style.display = 'none'; sw.setAttribute('aria-hidden', 'true'); const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); sw.appendChild(i); document.body.appendChild(sw); }
      sw.click();
    } catch (e) {}
  }
  let lastExplicit = 0;
  function fire(name, arg, fromSfx) {
    const lv = level(); if (lv === 'off') return;
    const now = performance.now();
    if (fromSfx && now - lastExplicit < 90) return;      // ya vibró algo más específico
    if (!fromSfx) lastExplicit = now;
    let pat = P[name]; if (typeof pat === 'function') pat = pat(arg); if (!pat) return;
    if (canVib) { try { navigator.vibrate(pat.map(v => Math.round(v * SCALE[lv]))); } catch (e) {} }
    else if (isIOS) iosTap();
  }

  /* sonidos que ya existen → vibración (los toques solo dentro del vuelo) */
  function hookSfx() {
    if (!window.Sfx || hookSfx.done) return; hookSfx.done = true;
    const play = Sfx.play.bind(Sfx);
    const MAP = { buzz: 'no', angry: 'long', ready: 'double', coin: 'double', serve: 'tap' };
    Sfx.play = function (n, ...r) {
      const inFlight = window.UI && UI.current === 'kitchen';
      if (n === 'click' && inFlight) fire('tic', 0, true);
      else if (MAP[n] && (inFlight || n === 'coin')) fire(MAP[n], 0, true);
      return play(n, ...r);
    };
  }

  /* eventos del vuelo */
  function hookKitchen() {
    if (!window.Kitchen || hookKitchen.done) return; hookKitchen.done = true;
    const warned = new WeakSet(); let lastSec = -1, turbLoop = 0;
    Kitchen.on('event', (e) => {
      if (e.serve) { if ([3, 5, 10].includes(e.combo)) fire('combo', e.combo === 10 ? 5 : e.combo === 5 ? 4 : 3); else fire(e.vip ? 'vipServe' : 'tap'); }
      if (e.vipIn) fire('vipIn');
      if (e.msg && /quem/.test(e.msg)) fire('long');
      if (e.msg && /^Pidió/.test(e.msg)) fire('err3');
      if (e.turb === 'warn') fire('warn');
      if (e.turb === 'drop') fire('drop');
      if (e.turb === 'start') {
        clearInterval(turbLoop);
        const k = e.kind, go = () => { const s = Kitchen.state; if (!s || !s.tb || s.paused) return; fire(k === 'r' ? 'turbR' : 'turbY'); };
        go(); turbLoop = setInterval(() => { if (!Kitchen.state.tb) clearInterval(turbLoop); else go(); }, 1000);
      }
      if (e.turb === 'end') clearInterval(turbLoop);
    });
    Kitchen.on('tick', (s) => {
      if (!s || s.paused) return;
      /* pasajero a punto de enojarse */
      Orders.all().forEach(o => { if (Orders.ACTIVE.includes(o.state) && o.pat < 22 && !warned.has(o)) { warned.add(o); fire('pulse'); } else if (o.pat >= 40 && warned.has(o)) warned.delete(o); });
      /* últimos 10 segundos */
      const sec = Math.ceil(s.time); if (sec <= 10 && sec > 0 && sec !== lastSec) { lastSec = sec; fire('tic'); } else if (sec > 10) lastSec = -1;
    });
    Kitchen.on('end', (r) => {
      clearInterval(turbLoop); try { canVib && navigator.vibrate(0); } catch (e) {}
      setTimeout(() => { if (r.won) fire('stars', r.stars); }, 700);
      if (r.levelUp) setTimeout(() => fire('levelUp'), 2200);
    });
  }
  function init() { hookSfx(); hookKitchen(); }
  init();
  return {
    fire, init, LEVELS, level, isIOS, canVib,
    cycle() { const i = LEVELS.indexOf(level()); Player.s.vibe = LEVELS[(i + 1) % LEVELS.length]; Player.save(); fire('double'); return Player.s.vibe; }
  };
})();

/* ==== js/net/online.js ==== */
/* Ranking en línea (Firebase) y avisos al cel cuando alguien te rebasa.
   Si no hay internet o no hay configuración, el juego sigue funcionando sin ranking. */
window.Online = (function () {
  const cfg = window.FIREBASE_CONFIG;
  let db = null, uid = null, readyRes;
  const ready = new Promise(r => readyRes = r);
  const st = { on: false };
  const clean = (n) => String(n || '').replace(/[<>]/g, '').trim().slice(0, 14);

  function init() {
    if (!cfg || !window.firebase) return readyRes(false);
    try {
      firebase.initializeApp(cfg); db = firebase.firestore();
      firebase.auth().onAuthStateChanged(u => { if (u) { uid = u.uid; st.on = true; readyRes(true); } });
      firebase.auth().signInAnonymously().catch(() => readyRes(false));
      setTimeout(() => readyRes(false), 12000);
    } catch (e) { readyRes(false); }
  }
  init();

  const me = () => clean(Player.s.alias);
  /* con cuenta (apodo + PIN) todos tus aparatos comparten un solo lugar en el ranking */
  const acct = () => Player.s.acct && Player.s.acct.key;
  const rid = () => acct() ? 'a_' + acct() : uid;
  /* ---------- Ranking general: puntos de chef = suma de tus mejores puntuaciones ---------- */
  async function top(kind) {
    if (!(await ready)) return null;
    try {
      const q = kind === 'daily'
        ? db.collection('sky_daily').doc(Daily.today()).collection('runs').orderBy('score', 'desc').limit(50)
        : db.collection('sky_rank').orderBy('pts', 'desc').limit(50);
      const snap = await q.get();
      return snap.docs.map(d => Object.assign({ id: d.id, me: d.id === rid() }, JSON.parse(JSON.stringify(d.data()))));
    } catch (e) { console.warn(e); return null; }
  }
  /* cuántos tienen más que tú (tu lugar aunque no estés en el top 50) */
  async function place(kind, value) {
    try {
      const col = kind === 'daily' ? db.collection('sky_daily').doc(Daily.today()).collection('runs') : db.collection('sky_rank');
      const f = kind === 'daily' ? 'score' : 'pts';
      const snap = await col.where(f, '>', value).get();
      return snap.size + 1;
    } catch (e) { return null; }
  }

  let lastSent = { pts: -1 };
  async function submit() {
    if (!me() || !(await ready)) return;
    const pts = Player.chefPoints();
    if (pts <= 0) return;   // perfiles en 0 no aparecen en el ranking
    try {
      const ref = db.collection('sky_rank').doc(rid());
      const prev = await ref.get(); const old = prev.exists ? (prev.data().pts || 0) : 0;
      if (prev.exists && pts <= old && prev.data().name === me()) return;
      await ref.set({ name: me(), pts: Math.max(pts, old), stars: Player.totalStars(), lvl: Player.s.level, at: Date.now() });
      if (pts > old) passedNotice('general', old, pts);
    } catch (e) { console.warn(e); }
  }
  async function submitDaily(score, won) {
    if (!me() || !(await ready)) return;
    try {
      const ref = db.collection('sky_daily').doc(Daily.today()).collection('runs').doc(rid());
      const prev = await ref.get(); const old = prev.exists ? (prev.data().score || 0) : 0;
      if (prev.exists && score <= old && !(won && !prev.data().won)) return;
      await ref.set({ name: me(), score: Math.max(score, old), won: won || (prev.exists && prev.data().won) || false, at: Date.now() });
      if (score > old) passedNotice('daily', old, score);
    } catch (e) { console.warn(e); }
  }

  /* ---------- Avisos: a quien acabas de rebasar le llega una notificación ---------- */
  async function passedNotice(kind, oldV, newV) {
    if (!window.PUSH_URL) return;
    try {
      const col = kind === 'daily' ? db.collection('sky_daily').doc(Daily.today()).collection('runs') : db.collection('sky_rank');
      const f = kind === 'daily' ? 'score' : 'pts';
      const snap = await col.where(f, '>=', oldV).get();
      const rows = snap.docs.map(d => ({ id: d.id, v: d.data()[f] || 0 })).filter(r => r.id !== rid());
      const passed = rows.filter(r => r.v < newV && r.v >= oldV);
      if (!passed.length) return;
      const myPlace = rows.filter(r => r.v > newV).length + 1;
      const key = 'sky-push-' + kind, last = +(localStorage.getItem(key) || 0);
      if (Date.now() - last < 3 * 60000) return; localStorage.setItem(key, String(Date.now()));
      const msg = kind === 'daily'
        ? { title: myPlace === 1 ? '👑 Te quitaron el #1 del reto de hoy' : '✈️ Te rebasaron en el reto de hoy', body: `${me()} hizo ${Player.fmt(newV)} puntos y va #${myPlace}. ¡Recupera tu lugar!`, tag: 'sky-daily' }
        : { title: '🏆 Te ganaron el lugar', body: `${me()} te rebasó en el ranking de Sky's Chef: ahora va #${myPlace} con ${Player.fmt(newV)} puntos.`, tag: 'sky-rank' };
      await Push.send(passed.map(r => r.id), msg);
    } catch (e) { console.warn(e); }
  }

  /* ---------- Cuenta: mismo progreso en cel y iPad (apodo + PIN) ---------- */
  async function hash(key, pin) {
    const b = new TextEncoder().encode('skychef|' + key + '|' + pin);
    const h = await crypto.subtle.digest('SHA-256', b);
    return Array.from(new Uint8Array(h)).map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const keyOf = (alias) => clean(alias).toLowerCase().replace(/\s+/g, '');
  const pack = () => { const o = JSON.parse(JSON.stringify(Player.s)); delete o.acct; return JSON.stringify(o); };
  /* resultado: 'created' | 'loaded' | 'uploaded' | 'pin' | 'off' */
  async function link(alias, pin) {
    if (!(await ready)) return 'off';
    const key = keyOf(alias), h = await hash(key, pin), ref = db.collection('sky_acct').doc(key);
    const doc = await ref.get(); let res = 'created';
    if (doc.exists) {
      const v = doc.data(); if (v.h !== h) return 'pin';
      if ((v.pts || 0) >= Player.chefPoints()) { const prevAcct = { key, h }; Player.s.acct = prevAcct; Player.replace(JSON.parse(v.save), v.at); res = 'loaded'; }
      else res = 'uploaded';
    }
    const oldRid = uid;
    Player.s.acct = { key, h }; Player.s.alias = clean(alias); Player.save();
    if (res !== 'loaded') await upload(true);
    /* el lugar viejo de este aparato en el ranking se pasa a la cuenta */
    try { await db.collection('sky_rank').doc(oldRid).delete(); } catch (e) {}
    await submit(); Push.touch();
    return res;
  }
  let upT = 0, pulling = false;
  async function upload(now) {
    if (!acct() || !(await ready)) return;
    clearTimeout(upT);
    const go = async () => {
      try {
        const ref = db.collection('sky_acct').doc(acct()), cur = await ref.get();
        if (cur.exists && cur.data().h !== Player.s.acct.h) return;
        if (cur.exists && (cur.data().at || 0) > (Player.s.savedAt || 0)) return pull();   // la nube es más nueva
        await ref.set({ h: Player.s.acct.h, name: me(), save: pack(), at: Player.s.savedAt || Date.now(), pts: Player.chefPoints() });
      } catch (e) { console.warn(e); }
    };
    if (now) return go(); upT = setTimeout(go, 4000);
  }
  async function pull() {
    if (!acct() || pulling || !(await ready) || (window.UI && UI.current === 'kitchen')) return;
    pulling = true;
    try {
      const d = await db.collection('sky_acct').doc(acct()).get();
      if (d.exists && d.data().h === Player.s.acct.h && (d.data().at || 0) > (Player.s.savedAt || 0) + 500) {
        Player.replace(JSON.parse(d.data().save), d.data().at);
        if (window.UI && UI.current && UI.current !== 'kitchen') UI.go(UI.current);
        window.UI && UI.toast('☁️ Progreso actualizado de tu otro aparato', 2200);
      }
    } catch (e) { console.warn(e); }
    pulling = false;
  }
  Player.onChange(() => { if (acct() && !pulling) upload(); });
  ready.then(ok => ok && pull());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); else if (acct()) upload(true); });

  /* se sube solo al terminar cada vuelo */
  Kitchen.on('end', (r) => { if (r.level.daily) submitDaily(r.score, r.won); else submit(); });
  return { ready, top, place, submit, submitDaily, link, pull, upload, get rid() { return rid(); }, get uid() { return uid; }, get db() { return db; }, get on() { return st.on; }, clean };
})();

/* Avisos al cel (Web Push con el servidor de Cloudflare) */
window.Push = (function () {
  const URLW = window.PUSH_URL, KEY = window.PUSH_PUBLIC, TOK = window.PUSH_TOKEN;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const supported = () => !!URLW && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  function status() {
    if (!URLW) return { ok: false, msg: '' };
    if (isIOS && !standalone()) return { ok: false, msg: 'Para recibir avisos abre Sky’s Chef desde el ícono de tu pantalla de inicio.' };
    if (!supported()) return { ok: false, msg: 'Este cel no permite avisos de apps web (iPhone: iOS 16.4 o más nuevo).' };
    if (Notification.permission === 'denied') return { ok: false, msg: 'Bloqueaste los avisos. Actívalos en Ajustes → Notificaciones → Sky’s Chef.' };
    if (Notification.permission === 'granted' && localStorage.getItem('sky-push') === 'on') return { ok: true, on: true, msg: '🔔 Te avisamos cuando alguien te rebase en el ranking o en el reto del día.' };
    return { ok: true, on: false, msg: 'Te avisamos cuando alguien te rebase, aunque tengas la app cerrada.' };
  }
  async function save(sub) {
    if (!(await Online.ready) || !sub) return;
    await Online.db.collection('sky_push').doc(Online.uid).set({ alias: Online.clean(Player.s.alias), acct: (Player.s.acct && Player.s.acct.key) || '', sub: JSON.stringify(sub), at: Date.now() });
  }
  async function enable() {
    try {
      const p = await Notification.requestPermission(); if (p !== 'granted') return false;
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64u(KEY) });
      await save(sub); localStorage.setItem('sky-push', 'on'); return true;
    } catch (e) { console.warn(e); return false; }
  }
  async function touch() {
    if (!supported() || Notification.permission !== 'granted') return;
    try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) { await save(sub); localStorage.setItem('sky-push', 'on'); } else localStorage.removeItem('sky-push'); } catch (e) {}
  }
  async function send(uids, msg) {
    if (!URLW || !uids.length) return;
    const col = Online.db.collection('sky_push'), docs = [];
    for (const id of uids.slice(0, 30)) {
      if (id.startsWith('a_')) { const q = await col.where('acct', '==', id.slice(2)).get().catch(() => null); if (q) docs.push(...q.docs); }
      else docs.push(await col.doc(id).get().catch(() => null));
    }
    const subs = [], ids = [], old = Date.now() - 60 * 86400000;
    docs.forEach(d => { if (!d || !d.exists) return; const v = d.data(); if ((v.at || 0) < old) return; try { subs.push(JSON.parse(v.sub)); ids.push(d.id); } catch (e) {} });
    if (!subs.length) return;
    const r = await fetch(URLW, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ token: TOK, subs, url: './' }, msg)) });
    const j = await r.json().catch(() => ({}));
    (j.status || []).forEach((s, i) => { if (s === 404 || s === 410) Online.db.collection('sky_push').doc(ids[i]).delete().catch(() => {}); });
  }
  Online.ready.then(ok => ok && setTimeout(touch, 1500));
  return { status, enable, send, touch };
})();

/* ==== js/ui/core.js ==== */
/* UI base: escalar el escenario, navegar entre pantallas, parches de texto vivo, toasts y modales */
window.UI = (function () {
  const $ = (s, r = document) => r.querySelector(s);
  const stage = () => $('#stage');
  const screens = {};      // nombre -> { el, show() }
  let current = null, prev = 'menu', toastT = 0;
  const A = (n) => window.IMG ? IMG(n) : 'assets/' + n + '.png';

  /* El juego se diseña a 1776×1168. En pantallas más anchas (cel acostado 19.5:9) el escenario
     crece a lo ancho: el contenido queda centrado y la barra de cocina usa todo el ancho. */
  let M = 0;
  function fit() {
    const vw = document.documentElement.clientWidth || innerWidth, vh = document.documentElement.clientHeight || innerHeight;
    const W = Math.round(Math.min(2600, Math.max(1776, 1168 * vw / vh)));
    const s = Math.min(vw / W, vh / 1168);
    M = (W - 1776) / 2;
    stage().style.width = W + 'px'; stage().classList.toggle('narrow', W < 2150); stage().style.setProperty('--m', M + 'px');
    stage().style.transform = `translate(-50%,-50%) scale(${s})`;
    UI.scale = s;
  }
  function el(tag, attrs = {}, html = '') {
    const e = document.createElement(tag);
    for (const k in attrs) { if (k === 'style' && typeof attrs[k] === 'object') Object.assign(e.style, attrs[k]); else e.setAttribute(k, attrs[k]); }
    if (html) e.innerHTML = html; return e;
  }
  const pos = (b) => ({ left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' });

  /* parche: tapa un texto del mockup con su mismo color de fondo y escribe el dato real */
  function patch(scr, key, opt = {}) {
    const b = LAYOUT[opt.from || scr].patch[key];
    const p = el('div', { class: 'patch ' + (opt.cls || ''), id: scr + '-' + key, style: Object.assign(pos(b), { background: opt.bg || b.bg, fontSize: (opt.size || 44) + 'px', color: opt.color || '#fff3dc' }) });
    p.dataset.base = opt.size || 44;
    screens[scr].el.appendChild(p); return p;
  }
  /* encoge el texto de los parches hasta que quepa en su hueco */
  function fitAll(scope) {
    (scope || stage()).querySelectorAll('.patch').forEach(p => {
      if (!p.offsetParent) return;
      let s = +(p.dataset.base || parseFloat(p.style.fontSize) || 40); p.style.fontSize = s + 'px';
      let n = 0; while ((p.scrollWidth > p.clientWidth + 1 || p.scrollHeight > p.clientHeight + 1) && s > 14 && n++ < 30) { s -= 2; p.style.fontSize = s + 'px'; }
    });
  }
  /* zona táctil invisible encima del botón dibujado */
  function hot(scr, key, fn, b) {
    b = b || LAYOUT[scr].hot[key];
    const h = el('button', { class: 'hot', 'aria-label': key, style: pos(b) });
    h.addEventListener('click', (e) => { Sfx.play('click'); fn(e); });
    screens[scr].el.appendChild(h); return h;
  }
  /* fondos extendidos a lo ancho (cel acostado): nombre_w.png cubre 2600×1168 con el diseño de 1776 al centro */
  const WIDE = new Set(['bg_menu', 'bg_map', 'lobby', 'bg_results', 'panel_tokio', 'panel_cdmx', 'panel_ny', 'panel_londres', 'cab_A', 'cab_B', 'cab_C', 'cab_D', 'cab_ny', 'cab_londres', 'cab_cdmx']);
  const wide = (n) => (WIDE.has(n) || /^(cab_|panel_)/.test(n)) ? n + '_w' : null;
  function setBg(sec, name) {
    const w = wide(name), f = sec.querySelector('.bgfill'), g = sec.querySelector('.bgwide'), b = sec.querySelector('.bg');
    if (f) f.src = A(w || name);
    if (g) { g.style.display = w ? '' : 'none'; if (w) g.src = A(w); }
    if (b) { b.style.display = w ? 'none' : ''; if (!w) b.src = A(name); }
    $('#backdrop').src = A(w || name);
  }
  function register(name, bg, show) {
    const sec = el('section', { class: 'screen', id: 'scr-' + name });
    if (bg) { sec.appendChild(el('img', { class: 'bgfill', alt: '' })); sec.appendChild(el('img', { class: 'bgwide', alt: '' })); sec.appendChild(el('img', { class: 'bg', alt: '' })); setBg(sec, bg); }
    stage().appendChild(sec);
    screens[name] = { el: sec, show, bg };
    return sec;
  }
  function go(name, arg) {
    fit(); window.scrollTo(0, 0);
    if (current && current !== name) prev = current;
    Object.values(screens).forEach(s => s.el.classList.remove('on'));
    const s = screens[name]; s.el.classList.add('on'); current = name;
    if (s.bg) setBg(s.el, s.bg);
    s.show && s.show(arg);
    requestAnimationFrame(() => fitAll(s.el));
  }
  function toast(msg, ms = 1500) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
  }
  function floater(text, x, y) {
    const f = el('div', { class: 'floater outline', style: { left: (x + M) + 'px', top: y + 'px' } }, text);
    stage().appendChild(f); setTimeout(() => f.remove(), 1000);
  }
  function modal(id, on = true) { $('#' + id).classList.toggle('on', on); }
  /* barra de experiencia pixelada */
  function xpBar(p) {
    p.innerHTML = `<div style="position:absolute;inset:4px;background:#3a2a50"></div><div style="position:absolute;left:4px;top:4px;bottom:4px;width:calc(${Player.s.xp}% - 8px);background:linear-gradient(#ffd35c 0 50%,#f0a030 50%)"></div>`;
  }
  function stars(n, size = 40, max = 3) {
    let h = ''; for (let i = 0; i < max; i++) h += `<img src="${A(i < n ? 'ic_star' : 'ic_star_off')}" style="width:${size}px;height:${size}px" alt="">`;
    return h;
  }
  return { setBg, wide, fitAll, $, el, pos, patch, hot, register, go, toast, floater, modal, fit, xpBar, stars, A, get current() { return current; }, get prev() { return prev; }, screens };
})();

/* ==== js/ui/results.js ==== */
/* Resultados: tu fondo de atardecer con el panel crema, azafata festejando o preocupada */
(function () {
  const m = document.getElementById('m-results'), { A } = UI;
  m.innerHTML = `
    <img src="${A('bg_results_w')}" alt="" style="position:absolute;top:0;left:-412px;width:2600px;height:1168px;image-rendering:pixelated">
    <img id="res-att" src="${A('att_cheer')}" alt="" style="position:absolute;left:60px;bottom:-10px;height:760px;width:auto">
    <div class="rtitle" id="res-title">¡Nivel Completado!</div>
    <div class="rstars" id="res-stars"></div>
    <div class="rstats">
      <div><span>Puntuación</span><b id="res-score">0</b></div>
      <div><span>Pasajeros</span><b id="res-served">0</b></div>
      <div><span>Monedas</span><b><img src="${A('ic_coin')}" style="width:52px;height:52px" alt=""><span id="res-coins">0</span></b></div>
      <div style="border:0"><span>Gemas</span><b><img src="${A('ic_gem')}" style="width:52px;height:52px" alt=""><span id="res-gems">0</span></b></div>
    </div>
    <div class="rbtns">
      <button class="btn btn-cream" onclick="Sfx.play('click');Results.retry()">↻ Reintentar</button>
      <button class="btn btn-indigo" onclick="Sfx.play('click');Results.menu()">⌂ Menú</button>
      <button class="btn btn-gold" id="res-cont" onclick="Sfx.play('click');Results.cont()">Mapa ▶</button>
      <button class="btn btn-green" id="res-next" onclick="Sfx.play('click');Results.next()">Siguiente ▶</button>
    </div>`;
})();

/* ==== js/ui/screens.js ==== */
/* Pantallas: Inicio, Mapa, Recetas, Recompensas, Logros, Mejoras, Tienda, Pausa, Resultados y Ajustes */
(function () {
  const { $, el, patch, hot, register, go, toast, floater, modal, xpBar, stars, A, pos } = UI;
  const P = Player, fmt = P.fmt;
  const settings = () => modal('m-settings');
  const screens = UI.screens;

  /* ===================== INICIO ===================== */
  /* barra superior en CSS (menú y mapa) */
  function chud(scr, opt) {
    const h = el('div', { class: 'chud' });
    h.innerHTML = (opt.title !== undefined ? `<button class="btn btn-cream sqbtn" data-k="back" aria-label="Atrás"><img src="${A('ic_back')}" style="width:60px;height:60px" alt=""></button>${opt.title ? `<div class="ttl">${opt.title}</div>` : ''}`
      : `<button class="pill me" data-k="me" aria-label="Perfil"><img class="av" src="${A('avatar')}" alt=""><span style="display:flex;flex-direction:column"><span class="plv" data-v="lv"></span><span class="xp"><i data-v="xp"></i></span></span></button>`)
      + `<span style="flex:1"></span>
      <button class="pill" data-k="shop" aria-label="Monedas"><img src="${A('ic_coin')}" alt=""><span class="v" data-v="coins"></span><span class="plus">+</span></button>
      <button class="pill" data-k="shop" aria-label="Gemas"><img src="${A('ic_gem')}" alt=""><span class="v" data-v="gems"></span><span class="plus">+</span></button>
      <button class="btn btn-indigo sqbtn" data-k="${opt.title !== undefined ? 'home' : 'gear'}" aria-label="${opt.title !== undefined ? 'Inicio' : 'Ajustes'}"><img src="${A(opt.title !== undefined ? 'ic_home' : 'ic_gear')}" style="width:62px;height:62px" alt=""></button>`;
    h.addEventListener('click', (e) => { const k = e.target.closest('[data-k]'); if (!k) return; Sfx.play('click');
      ({ back: () => go(UI.prev && UI.prev !== UI.current && UI.prev !== 'kitchen' ? UI.prev : 'menu'), home: () => go('menu'), me: openProfile, gear: settings, shop: () => go('tienda', 'packs') })[k.dataset.k](); });
    screens[scr].el.appendChild(h);
    return () => {
      const q = (k) => h.querySelector(`[data-v="${k}"]`);
      if (q('lv')) { q('lv').textContent = 'Lv. ' + P.s.level; q('xp').style.width = P.s.xp + '%'; }
      q('coins').textContent = fmt(P.s.coins); q('gems').textContent = P.s.gems;
    };
  }
  const menu = register('menu', 'bg_menu', () => { menuHud(); $('#menu-alert').style.display = P.dailyAvailable() ? 'grid' : 'none'; $('#menu-att').src = A(SHOP.uniform() || 'attendant'); const b = Daily.best(); $('#menu-daily-sub').textContent = b.won ? '✓ Completado · ' + fmt(b.best) : 'Premio: ' + Daily.REWARD.gems + ' gemas'; dailyBtn.classList.toggle('done', b.won); menuBadge();
    /* novedades de la actualización (una vez) */
    if (!P.s.news24 && !document.querySelector('.modal.on')) { setTimeout(() => modal('m-news'), 400); }
    else askAcctOnce();
  });
  $('#m-news').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; P.s.news24 = true; Settings.mode(b.dataset.m); modal('m-news', false); toast(b.dataset.m === 'manual' ? 'Modo manual ✋' : 'Modo automático 👆'); setTimeout(askAcctOnce, 900); });
  /* al entrar, si este aparato no tiene cuenta, pide apodo y PIN (una vez cada que abres la app) */
  let acctAsked = false;
  function askAcctOnce() {
    if (acctAsked || P.s.acct || UI.current !== 'menu') return;
    acctAsked = true; setTimeout(() => { if (!document.querySelector('.modal.on') && UI.current === 'menu') Screens.askAlias(); }, 500);
  }
  const menuHud = chud('menu', {});
  menu.appendChild(el('img', { id: 'menu-att', src: A('attendant'), alt: 'Azafata chef', style: { position: 'absolute', left: '70px', top: '300px', height: '860px', width: 'auto', zIndex: 2 } }));
  menu.appendChild(el('img', { src: A('logo_banner'), alt: "Sky's Chef", class: 'menu-logo', style: { position: 'absolute', left: '478px', top: '84px', width: '820px', height: 'auto', zIndex: 2, filter: 'drop-shadow(0 14px 0 rgba(26,18,48,.7))' } }));
  const jugar = el('button', { class: 'btn btn-cream', style: { position: 'absolute', left: '600px', top: '670px', width: '620px', height: '170px', fontSize: '110px', color: '#c8382c', borderRadius: '40px', zIndex: 3 } }, 'JUGAR ▶');
  jugar.onclick = () => { Sfx.play('click'); go('mapa'); }; menu.appendChild(jugar);
  [['Recompensas', 'ic_gift', 'recomp'], ['Ranking', 'ic_people', 'ranking'], ['Logros', 'ic_trophy', 'logros'], ['Recetas', 'ic_book', 'recetas'], ['Tienda', 'ic_bag', 'tienda']].forEach(([n, ic, to], i) => {
    const t = el('button', { class: 'btn btn-indigo tile', style: { left: (36 + i * 344) + 'px', top: '910px', zIndex: 3 } }, `<img src="${A(ic)}" alt="">${n}${i === 0 ? '<span class="alert" id="menu-alert">!</span>' : ''}${to === 'logros' ? '<span class="alert" id="menu-ach" style="display:none"></span>' : ''}`);
    t.onclick = () => { Sfx.play('click'); go(to); }; menu.appendChild(t);
  });

  const dailyBtn = el('button', { class: 'btn btn-gold daily-btn' }, `<img src="${A('chest_closed')}" alt=""><span><b>Reto diario</b><small id="menu-daily-sub"></small></span>`);
  dailyBtn.onclick = () => { Sfx.play('click'); openDaily(); }; menu.appendChild(dailyBtn);

  /* ===================== MAPA ===================== */
  const mapa = register('mapa', 'bg_map', () => { mapHud(); renderMap(); });
  const mapHud = chud('mapa', { title: 'Mapa de Destinos' });
  /* mapa del mundo con un pin por ciudad (coordenadas en el escenario 1776×1168) */
  const PIN = { tokio: [1453, 558, 'r'], seul: [1400, 543, 'l'], bangkok: [1276, 679, 'l'], londres: [814, 496, 'l'], paris: [829, 520, 'b'],
    roma: [887, 551, 'r'], ny: [462, 551, 'l'], cdmx: [355, 653, 'l'], rio: [604, 834, 'r'] };
  mapa.appendChild(el('img', { class: 'worldmap', src: A('worldmap'), alt: '' }));
  const cityEls = CITIES.map((c) => {
    const [x, y, side] = PIN[c.id];
    const b = el('button', { class: 'pin pin-' + side, 'data-c': c.id, style: { left: x + 'px', top: y + 'px' } },
      `<i class="dot"></i><span class="tag"><b>${c.name}</b><small class="meta"></small></span>`);
    b.onclick = () => { Sfx.play('click'); if (!Levels.cityOpen(c)) {
      if (c.gemPrice) return confirmGems('Abrir ' + c.name, 'city_' + c.id, 'Junta ' + c.needStars + ' ⭐ en total o ábrela ya con gemas.', c.gemPrice, () => { P.s.cityUnlock = P.s.cityUnlock || {}; P.s.cityUnlock[c.id] = true; P.save(); toast('¡' + c.name + ' abierta!'); renderMap(); mapHud(); });
      Sfx.play('buzz'); return toast('Junta ' + c.needStars + ' estrellas'); } openCity(c.id); };
    mapa.appendChild(b); return b;
  });
  function renderMap() {
    const tot = Levels.starsTotal();
    CITIES.forEach((c, i) => {
      const b = cityEls[i], open = Levels.cityOpen(c);
      b.classList.toggle('lock', !open);
      b.querySelector('.meta').innerHTML = open ? `⭐ ${P.cityStars(c.id)}/${c.levels.length * 3}` : `🔒 ${Math.max(0, c.needStars - tot)} ⭐`;
    });
  }

  let cityLevel = null;
  function openCity(cid, pick) {
    const c = Levels.city(cid); P.s.lastCity = cid;
    const lvls = c.levels;
    if (!pick) { const firstOpen = lvls.find(l => P.unlocked(l) && P.levelStars(l) < 3) || lvls[0]; pick = firstOpen; }
    cityLevel = pick;
    $('#city-title').textContent = c.name;
    $('#city-card').innerHTML = `<img src="${A('city_' + cid)}" alt=""><b>${c.name}</b><span>${c.subtitle}</span><span class="cst">⭐ ${P.cityStars(cid)} / ${lvls.length * 3}</span>`;
    $('#city-grid').innerHTML = lvls.map(l => {
      const lock = !P.unlocked(l);
      const aisles = Array.from({ length: l.aisles }, () => '<i></i>').join('');
      return `<button class="lv ${lock ? 'lock' : ''} ${l === pick ? 'on' : ''}" data-lv="${l.id}">
        <b>${lock ? `<img src="${A('ic_lock')}" style="width:44px;height:44px" alt="">` : l.num}</b>
        <span class="st">${stars(P.levelStars(l), 24)}</span><span class="ai">${aisles}</span></button>`;
    }).join('');
    const menuIcons = pick.menu.map(r => `<img src="${A(RecipesData.get(r).dish)}" alt="${RecipesData.get(r).name}" style="height:64px">`).join('');
    $('#city-detail').innerHTML = `<div><div class="dt">Vuelo ${pick.num} · ${pick.aisles} ${pick.aisles > 1 ? 'pasillos' : 'pasillo'}</div>
      <div class="dd">Meta: ${pick.goal} pasajeros · ${pick.time} s</div></div><div class="menuic">${menuIcons}</div>`;
    $('#city-go').disabled = !P.unlocked(pick);
    modal('m-city');
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#city-grid .lv'); if (!b) return;
    const l = Levels.get(b.dataset.lv);
    if (!P.unlocked(l)) { Sfx.play('buzz'); return toast('Gana el vuelo anterior primero'); }
    Sfx.play('click'); openCity(l.city, l);
  });
  window.Screens = { openCity, startLevel };
  /* ===================== PERFIL ===================== */
  
  function pct(x) { return '+' + Math.round(x * 100) + '%'; }
  function openProfile() {
    const st = P.s.stats, up = (id) => P.upgLevel(id);
    const bon = [
      ['Propinas', SHOP.bonus('tip') + 0.1 * up('sonrisa')],
      ['Paciencia', SHOP.bonus('pat') + 0.07 * (Math.max(0, up('asientos') - 1) + up('cafetera'))],
      ['Pago por platillo', SHOP.bonus('price')],
      ['Experiencia', SHOP.bonus('xp')],
      ['Cocina más rápida', SHOP.bonus('cook') + 0.1 * Math.max(0, up('estufa') - 1)]
    ].filter(b => b[1] > 0.001);
    const plates = 3 + up('carrito') + SHOP.bonus('plate');
    $('#pf-left').innerHTML = `
      <div class="pf-me"><img src="${A(SHOP.uniform() || 'avatar')}" alt=""><div><b>${(P.s.alias || 'Sin apodo').replace(/</g, '')}</b><span>Nivel ${P.s.level}</span><span class="xp"><i style="width:${P.s.xp}%"></i></span></div></div>
      <div class="pf-row"><span><img src="${A('ic_coin')}" alt="">${fmt(P.s.coins)}</span><span><img src="${A('ic_gem')}" alt="">${P.s.gems}</span><span><img src="${A('ic_star')}" alt="">${P.totalStars()}/${CITIES.length * 60}</span></div>
      <div class="pf-h">Récord</div>
      <div class="pf-stats">
        <div><b>${fmt(P.chefPoints())}</b>puntos de chef</div><div><b>${st.flights}</b>vuelos</div>
        <div><b>${fmt(st.served)}</b>platillos servidos</div><div><b>${st.flawless}</b>vuelos perfectos</div>
        <div><b>${st.dailyWins || 0}</b>retos ganados</div><div><b>${CITIES.filter(c => Levels.cityOpen(c)).length}/${CITIES.length}</b>ciudades</div>
      </div>
      <div class="pf-h">Bonos activos</div>
      <div class="pf-bon">${bon.map(b => `<span>${b[0]} <b>${pct(b[1])}</b></span>`).join('')}<span>Platos en barra <b>${plates}</b></span>${up('avion') ? `<span>Tiempo extra <b>+${10 * up('avion')} s</b></span>` : ''}</div>
      <button class="btn btn-indigo pf-set" onclick="Sfx.play('click');UI.modal('m-profile',false);UI.modal('m-settings')"><img src="${A('ic_gear')}" alt="">Ajustes</button>`;
    renderCabin(); modal('m-profile');
  }
  /* cuarto de la azafata: lugares fijos (coordenadas de la imagen 2240×1024) */
  const ROOM = {
    cortinas: [{ left: 30, top: 350, width: 350, z: 3 }],
    linternas: [{ left: 930, top: 240, width: 340 }],
    vajilla: [{ left: 1580, top: 575, width: 150, z: 3 }],
    uniforme: [{ left: 660, top: 560, width: 190, z: 3 }],
    dc_faroles: [{ left: 420, top: 150, width: 520 }, { left: 1330, top: 150, width: 520, flip: true }],
    dc_campana: [{ left: 1590, top: 300, width: 110 }],
    dc_ventana: [{ left: 985, top: 360, width: 230 }],
    dc_bonsai: [{ left: 150, top: 560, width: 180 }],
    cart: [{ left: 1400, top: 700, width: 240, z: 4 }],
    pet_salchi: [{ left: 1640, top: 650, width: 230, z: 6 }],
    att: { left: 1050, top: 400, height: 580 }
  };
  function renderCabin() {
    const stg = $('#pf-stage'), dbox = $('#pf-deco'); dbox.innerHTML = '';
    const put = (img, list) => list.forEach(p => dbox.appendChild(el('img', { src: A(img), alt: '', style: { left: p.left + 'px', top: p.top + 'px', width: p.width + 'px', zIndex: p.z || 2, transform: p.flip ? 'scaleX(-1)' : '' } })));
    SHOP.decor.forEach(d => { if (SHOP.shown(d.id) && ROOM[d.id]) put(d.img, ROOM[d.id]); });
    const c = SHOP.equipped('cart'); if (c && SHOP.shown(c)) put(c, ROOM.cart);
    if (SHOP.shown('pet_salchi')) put('pet_salchi', ROOM.pet_salchi);
    const at = stg.querySelector('.pf-att'); at.src = A(SHOP.uniform() || 'att_tray');
    Object.assign(at.style, { left: ROOM.att.left + 'px', top: ROOM.att.top + 'px', height: ROOM.att.height + 'px' });
    stg.querySelector('.pf-bg').src = A('room');
    const sc = Math.min($('.pf-prev').clientWidth / 2240, $('.pf-prev').clientHeight / 1024) || 0.42;
    stg.style.transform = `translateX(-50%) scale(${sc})`;
    const own = [...SHOP.decor, ...SHOP.style].filter(d => SHOP.owned(d.id));
    const box = $('#pf-items');
    if (!own.length) { box.innerHTML = `<div class="pf-empty">Aún no tienes decoraciones para tu cuarto.<br>Cómpralas con gemas en <b>Tienda → Decoración / Estilo</b>.</div><button class="btn btn-gold" style="grid-column:1/-1;justify-self:center;height:90px;padding:0 50px;font-size:36px" onclick="UI.modal('m-profile',false);UI.go('tienda','decoracion')">Ir a la tienda</button>`; return; }
    box.innerHTML = own.map(d => { const on = d.slot ? SHOP.equipped(d.slot) === d.id : SHOP.shown(d.id);
      return `<button class="pf-it ${on ? 'on' : ''}" data-it="${d.id}"><img src="${A(d.img)}" alt=""><span>${d.name}</span><i>${on ? (d.slot ? 'Puesto' : 'Visible') : (d.slot ? 'Usar' : 'Oculto')}</i></button>`; }).join('');
  }
  $('#pf-items').addEventListener('click', (e) => {
    const b = e.target.closest('[data-it]'); if (!b) return; Sfx.play('click');
    const d = [...SHOP.decor, ...SHOP.style].find(x => x.id === b.dataset.it);
    if (d.slot) { P.s.equip = P.s.equip || {}; P.s.equip[d.slot] = P.s.equip[d.slot] === d.id ? null : d.id; }
    else { P.s.hideDeco = P.s.hideDeco || {}; P.s.hideDeco[d.id] = !P.s.hideDeco[d.id]; }
    P.save(); renderCabin(); $('#menu-att') && ($('#menu-att').src = A(SHOP.uniform() || 'attendant'));
  });
  window.Screens.openProfile = openProfile;
  /* confirmación para gastar gemas */
  function confirmGems(title, img, txt, price, onOk) {
    $('#cf-title').textContent = title; $('#cf-img').src = A(img); $('#cf-txt').textContent = txt;
    $('#cf-ok').innerHTML = `<img src="${A('ic_gem')}" style="width:54px;height:54px" alt="">${price}`;
    $('#cf-ok').onclick = () => { if (!P.spend(price, 'gems')) { Sfx.play('buzz'); return toast('Te faltan gemas'); } modal('m-confirm', false); Sfx.play('coin'); onOk(); };
    modal('m-confirm');
  }
  function startLevel(l) { modal('m-city', false); modal('m-results', false); modal('m-daily', false); if (!l.daily) { P.s.lastLevel = l.id; P.save(); } go('kitchen', l); }

  /* ===================== PANELES POR CIUDAD (Recetas, Recompensas, Logros) ===================== */
  /* geometría del pergamino en cada fondo: ribbon = centro del listón, box = área crema útil */
  const PANEL = {
    roma: { rib: [888, 180, 646], box: [400, 295, 976, 606] },
    rio: { rib: [882, 281, 729], box: [400, 341, 976, 517] },
    bangkok: { rib: [887, 226, 664], box: [400, 286, 976, 628] },
    seul: { rib: [895, 241, 669], box: [400, 301, 976, 604] },
    paris: { rib: [869, 144, 897], box: [400, 204, 976, 826] },
    tokio: { rib: [890, 186, 547], box: [464, 284, 848, 618] },
    cdmx: { rib: [888, 268, 400], box: [400, 364, 976, 518] },
    ny: { rib: [886, 258, 432], box: [400, 322, 976, 580] },
    londres: { rib: [896, 238, 473], box: [416, 304, 944, 598] }
  };
  const DW = 860, DH = 560; // tamaño de diseño del contenido, se escala al pergamino
  function panelScreen(name, title) {
    const sec = register(name, 'panel_tokio', null);
    const hud = chud(name, { title: '' });
    const rib = el('div', { class: 'pnl-rib' }, title); sec.appendChild(rib);
    const body = el('div', { class: 'pnl-body' }); sec.appendChild(body);
    const api = { sec, body, rib, hud, city: 'tokio',
      layout() {
        const c = CITIES.find(x => x.id === P.s.lastCity) ? P.s.lastCity : 'tokio'; api.city = c;
        const g = PANEL[c];
        /* recetas y logros usan la cabina de la ciudad (sin pergamino) con un velo oscuro */
        const clean = sec.classList.contains('rec-v2') || sec.classList.contains('lg-v2');
        const bgn = clean ? (CABINS[c] || CABINS.tokio)[0] : 'panel_' + c;
        screens[name].bg = bgn; UI.setBg(sec, bgn);
        Object.assign(rib.style, { left: (g.rib[0] - g.rib[2] / 2) + 'px', top: (g.rib[1] - 40) + 'px', width: g.rib[2] + 'px', fontSize: Math.min(58, Math.floor(g.rib[2] * 1.45 / title.length)) + 'px' });
        const s = Math.min(g.box[2] / DW, g.box[3] / DH);
        Object.assign(body.style, { left: (g.box[0] + (g.box[2] - DW * s) / 2) + 'px', top: (g.box[1] + (g.box[3] - DH * s) / 2) + 'px', transform: `scale(${s})` });
        hud();
      } };
    return api;
  }

  /* ===================== RECETAS ===================== */
  let recSel = null;
  const RC = panelScreen('recetas', 'Recetas');
  screens.recetas.show = () => { RC.layout(); renderRec(); };
  RC.sec.classList.add('rec-v2');
  const recCities = el('div', { class: 'rec-cities' }); RC.sec.appendChild(recCities);
  const SHORT = { cdmx: 'CDMX', rio: 'Río', ny: 'Nueva York' };
  CITIES.forEach(c => {
    const b = el('button', { class: 'rc-city', 'data-c': c.id, 'aria-label': c.name }, `<img src="${A('city_' + c.id)}" alt=""><span>${SHORT[c.id] || c.name}</span>`);
    b.onclick = () => { Sfx.play('click'); P.s.lastCity = c.id; P.save(); recSel = null; RC.layout(); renderRec(); };
    recCities.appendChild(b);
  });
  const recList = el('div', { class: 'rec-list' }); RC.sec.appendChild(recList);
  const recSide = el('div', { class: 'pnl-side' }); RC.sec.appendChild(recSide);
  recSide.innerHTML = `<button class="btn btn-gold" data-k="cook">Cocinar ▶</button><button class="btn btn-indigo" data-k="mej"><img src="${A('up_estufa')}" style="height:64px" alt="">Mejoras</button>`;
  recSide.addEventListener('click', (e) => { const k = e.target.closest('[data-k]'); if (!k) return; Sfx.play('click');
    if (k.dataset.k === 'mej') return go('mejoras');
    const c = Levels.city(RC.city); if (!Levels.cityOpen(c)) { Sfx.play('buzz'); return toast('Junta ' + c.needStars + ' estrellas para abrir ' + c.name); }
    go('mapa'); setTimeout(() => openCity(RC.city), 50); });
  const cityRecipes = (cid) => RECIPES.filter(r => cid === 'tokio' ? (!r.mx && !r.city) : cid === 'cdmx' ? r.mx : r.city === cid);
  function renderRec() {
    const list = cityRecipes(RC.city);
    if (!list.find(r => r.id === recSel)) recSel = list[0].id;
    recCities.querySelectorAll('.rc-city').forEach(b => { b.classList.toggle('on', b.dataset.c === RC.city); b.classList.toggle('lock', !Levels.cityOpen(Levels.city(b.dataset.c))); });
    recList.innerHTML = list.map(r => `<button class="rtab2 ${r.id === recSel ? 'on' : ''}" data-r="${r.id}"><img src="${A(r.dish)}" alt=""><span>${r.name}</span></button>`).join('');
    const r = RecipesData.get(recSel), lv = P.s.recipeLv?.[r.id] || 0;
    RC.body.innerHTML = `<div class="mtitle rec-ttl">${Levels.city(RC.city).name}</div><div class="rec-grid">
      <div class="rec-art"><img src="${A(r.dish)}" alt="${r.name}"></div>
      <div class="rec-info"><h2>${r.name}</h2><div class="rec-tag">${r.tag}</div>
        <div class="rec-ingbox"><b>Ingredientes</b><span class="rec-ings">${r.ingIcons.map(i => `<img src="${A(i)}" alt="">`).join('')}</span><div class="rec-small">${r.ingText}</div></div>
        <div class="rec-row"><img src="${A('ic_clock')}" alt=""><span>${RecipesData.cookTimeText(r)}</span></div>
        <div class="rec-row"><img src="${A('ic_coin')}" alt=""><span>${Math.round(r.price * 0.3) + 8 * lv} monedas + propina</span></div>
        <div class="rec-row">${stars(r.difficulty, 40)}<span>Dificultad ${r.difficulty}/3</span></div></div>
      <ol class="rec-steps">${r.steps.map(s => `<li>${s}</li>`).join('')}</ol>${rawNote(r)}</div>`;
  }
  recList.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (!b) return; Sfx.play('click'); recSel = b.dataset.r; renderRec(); });

  /* ===================== RECOMPENSAS ===================== */
  const RW = panelScreen('recomp', 'Recompensa diaria');
  screens.recomp.show = () => { RW.layout(); renderDaily(); };
  const DICON = { coins: ['pack_c1', 'pack_c1', null, 'pack_c2', null, 'pack_c3'], gems: 'pack_g1', recipe: 'ic_book', chest: 'chest_closed' };
  const bigChest = el('img', { class: 'rw-chest', alt: '' }); RW.sec.appendChild(bigChest);
  const opener = el('div', { class: 'rw-open', style: { display: 'none' } }, `<img alt=""><div class="rw-txt"></div><div class="rw-tap">Toca para continuar</div>`);
  RW.sec.appendChild(opener);
  opener.addEventListener('click', () => { opener.style.display = 'none'; renderDaily(); });
  function rewardText(r) { return r.t === 'gems' ? '+' + r.n + ' gemas' : r.t === 'chest' ? '+' + fmt(r.n) + ' monedas y 10 gemas' : '+' + fmt(r.n) + ' monedas'; }
  function renderDaily() {
    const day = P.s.daily.day, avail = P.dailyAvailable();
    const cards = P.DAILY.map((r, i) => {
      const d = i + 1, claimed = d < day, today = d === day;
      const ic = r.t === 'coins' ? DICON.coins[i] : DICON[r.t];
      return `<div class="rw-day ${claimed ? 'got' : ''} ${today && avail ? 'today' : ''} ${d === 7 ? 'big' : ''}">
        <div class="rw-d">Día ${d}</div><img src="${A(ic)}" alt=""><div class="rw-n">${r.t === 'gems' ? r.n + ' gemas' : r.t === 'chest' ? 'Cofre' : r.t === 'recipe' ? fmt(r.n) : fmt(r.n)}</div>
        ${claimed ? `<img class="rw-chk" src="${A('ic_check')}" alt="reclamado">` : ''}</div>`;
    }).join('');
    RW.body.innerHTML = `<div class="rw-grid">${cards}</div>
      <button class="btn ${avail ? 'btn-gold' : 'btn-cream'} rw-btn" data-k="claim" ${avail ? '' : 'disabled'}>${avail ? 'Reclamar' : '¡Vuelve mañana!'}</button>`;
    bigChest.src = A(avail ? 'chest_closed' : 'chest_open');
    bigChest.classList.toggle('wiggle', avail);
  }
  RW.body.addEventListener('click', (e) => {
    if (!e.target.closest('[data-k=claim]')) return;
    const r = P.claimDaily();
    if (!r) { Sfx.play('buzz'); return toast('Vuelve mañana por más'); }
    Sfx.play('coin'); RW.hud();
    const img = opener.querySelector('img'); opener.querySelector('.rw-txt').textContent = '';
    opener.style.display = 'grid'; img.src = A('chest_closed'); img.className = 'shake';
    setTimeout(() => { img.src = A('chest_ajar'); img.className = ''; }, 500);
    setTimeout(() => { img.src = A('chest_open'); img.className = 'pop'; opener.querySelector('.rw-txt').textContent = rewardText(r); Sfx.play('coin'); }, 950);
  });
  bigChest.addEventListener('click', () => RW.body.querySelector('[data-k=claim]:not([disabled])')?.click());

  /* ===================== LOGROS ===================== */
  const LG = panelScreen('logros', 'Logros');
  screens.logros.show = () => { LG.layout(); renderLogros(); };
  LG.sec.classList.add('lg-v2');
  let lgTab = 'week';
  const lgTabs = el('div', { class: 'lg-tabs' }, `<button class="rk-tab" data-t="week"><img src="${A('ic_clock')}" alt="">De la semana</button><button class="rk-tab" data-t="fixed"><img src="${A('ic_trophy')}" alt="">Fijos</button><div class="lg-info" id="lg-info"></div>`);
  LG.sec.appendChild(lgTabs);
  lgTabs.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; Sfx.play('click'); lgTab = b.dataset.t; renderLogros(); LG.body.scrollTop = 0; });
  const fmtN = (n) => n >= 10000 ? Math.round(n / 1000) + 'k' : fmt(n);
  function renderLogros() {
    const items = lgTab === 'week' ? ACHV.weekItems() : ACHV.fixedItems();
    lgTabs.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === lgTab));
    const dl = ACHV.daysLeft();
    $('#lg-info').innerHTML = lgTab === 'week' ? `Se renuevan en <b>${dl} ${dl === 1 ? 'día' : 'días'}</b>` : 'Difíciles, pero dan <b>premios grandes</b>';
    /* primero los que puedes reclamar, luego en progreso y al final los reclamados */
    const ord = (a) => a.got ? 2 : a.cur >= a.n ? 0 : 1;
    const list = items.slice().sort((a, b) => ord(a) - ord(b) || (lgTab === 'fixed' ? b.cur / b.n - a.cur / a.n : 0));
    LG.body.innerHTML = `<div class="mtitle rec-ttl">${lgTab === 'week' ? 'Retos de la semana' : 'Logros fijos'}</div><div class="lg-list">` + list.map(a => {
      const done = a.cur >= a.n, pct = Math.round(a.cur / a.n * 100);
      return `<div class="lg-row ${a.got ? 'got' : ''} ${done && !a.got ? 'ready' : ''} ${a.gold ? 'gold' : ''} ${a.hard ? 'hard' : ''}"><img src="${A(done ? 'ic_trophy' : 'ic_trophy_off')}" alt="">
        <div class="lg-mid"><div class="lg-t">${a.t}</div><div class="lg-d">${a.d}</div>
        <div class="lg-bar"><i style="width:${pct}%"></i><span>${fmtN(a.cur)}/${fmtN(a.n)}</span></div></div>
        <button class="btn ${a.got ? 'btn-cream' : done ? 'btn-gold' : 'btn-indigo'}" data-a="${a.id}" ${a.got ? 'disabled' : ''}>${a.got ? '✓ Listo' : `<span><img src="${A('ic_coin')}" alt="">${fmtN(a.c)}</span>${a.g ? `<span><img src="${A('ic_gem')}" alt="">${a.g}</span>` : ''}`}</button></div>`;
    }).join('') + '</div>';
    menuBadge();
  }
  LG.body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const all = [...ACHV.weekItems(), ...ACHV.fixedItems()], a = all.find(x => x.id === b.dataset.a);
    if (a && !a.got && a.cur < a.n) { Sfx.play('buzz'); return toast('Te faltan ' + fmt(a.n - a.cur)); }
    const r = ACHV.claim(b.dataset.a); if (!r) return;
    Sfx.play('coin'); toast('🏆 ' + r.t + ': +' + fmt(r.c) + ' monedas' + (r.g ? ' +' + r.g + ' gemas' : ''), 1800); LG.hud(); renderLogros();
  });
  /* aviso rojo en el botón de Logros cuando hay algo por reclamar */
  function menuBadge() { const n = ACHV.claimable(), b = $('#menu-ach'); if (b) { b.style.display = n ? 'grid' : 'none'; b.textContent = n; } }
  Screens.achBadge = menuBadge;


  /* ===================== RETO DIARIO ===================== */
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  async function openDaily() {
    const L = Daily.level(), b = Daily.best(), d = new Date();
    const body = $('#daily-body');
    body.innerHTML = `<div class="dl-grid">
      <div class="dl-city"><img src="${A('city_' + L.city)}" alt=""><div class="dl-date">${d.getDate()} ${MESES[d.getMonth()]} · ${L.cityName}</div></div>
      <div class="dl-info">
        <div class="dl-mod"><b>${L.mod.name}</b><span>${L.mod.desc}</span></div>
        <div class="dl-row">✈️ ${L.aisles} pasillos · Meta ${L.goal} pasajeros · ${L.time} s</div>
        <div class="dl-menu">${L.menu.map(r => `<img src="${A(RecipesData.get(r).dish)}" alt="${RecipesData.get(r).name}">`).join('')}</div>
        <div class="dl-row">${b.won ? '✓ Ya lo superaste hoy' : `Premio al superarlo: <img src="${A('ic_coin')}" alt="">${fmt(Daily.REWARD.coins)} <img src="${A('ic_gem')}" alt="">${Daily.REWARD.gems}`}</div>
        <div class="dl-row">Tu mejor hoy: <b>${fmt(b.best)}</b> · Intentos: ${b.tries}</div>
      </div>
      <div class="dl-top"><h4>Top de hoy</h4><ol id="dl-top"><li class="muted">Cargando…</li></ol></div>
    </div>
    <div style="text-align:center;margin-top:26px"><button class="btn btn-gold" id="dl-go" style="height:120px;padding:0 90px;font-size:60px">${b.tries ? 'Reintentar' : 'Jugar reto'} ▶</button></div>`;
    $('#dl-go').onclick = () => { Sfx.play('click'); startLevel(Daily.level()); };
    modal('m-daily');
    const rows = await Online.top('daily');
    const ol = $('#dl-top'); if (!ol) return;
    ol.innerHTML = rows === null ? '<li class="muted">Sin conexión</li>' : rows.length ? rows.slice(0, 5).map((r, i) => `<li class="${r.me ? 'me' : ''}"><span>${i + 1}. ${esc(r.name)}</span><b>${fmt(r.score)}</b></li>`).join('') : '<li class="muted">Nadie lo ha jugado aún. ¡Sé el primero!</li>';
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  window.Screens.openDaily = openDaily;

  /* ===================== RANKING ===================== */
  let rkTab = 'general';
  const RK = panelScreen('ranking', 'Ranking');
  screens.ranking.show = () => { RK.layout(); renderRank(); };
  const rkSide = el('div', { class: 'pnl-side', style: { top: '520px' } }); RK.sec.appendChild(rkSide);
  rkSide.innerHTML = `<button class="btn btn-indigo" data-k="alias">☁️ Cuenta</button><button class="btn btn-gold" data-k="push">🔔 Avisos</button><div class="rk-note" id="rk-note"></div>`;
  const rkLeft = el('div', { class: 'rk-left' }); RK.sec.appendChild(rkLeft);
  rkLeft.innerHTML = `<button class="rk-tab" data-t="general"><img src="${A('ic_trophy')}" alt="">General</button><button class="rk-tab" data-t="daily"><img src="${A('chest_closed')}" alt="">Reto de hoy</button><div class="rk-me" id="rk-me"></div>`;
  rkLeft.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; Sfx.play('click'); rkTab = b.dataset.t; renderRank(); });
  rkSide.addEventListener('click', async (e) => {
    const k = e.target.closest('[data-k]'); if (!k) return; Sfx.play('click');
    if (k.dataset.k === 'alias') return askAlias();
    const s0 = Push.status(); if (!s0.ok) return toast(s0.msg || 'Avisos no disponibles', 3200);
    if (s0.on) return toast('Los avisos ya están activados', 2000);
    toast((await Push.enable()) ? '🔔 Avisos activados' : 'No se pudieron activar los avisos', 2400); renderRank();
  });
  function askAlias(after) {
    $('#alias-in').value = P.s.alias || ''; $('#pin-in').value = '';
    $('#acct-state').innerHTML = P.s.acct ? '☁️ Esta cuenta ya está sincronizada en este aparato' : '';
    modal('m-alias');
    $('#alias-ok').onclick = async () => {
      const v = Online.clean($('#alias-in').value), pin = $('#pin-in').value.replace(/\D/g, '');
      if (v.length < 2) return toast('Escribe al menos 2 letras');
      if (pin.length !== 4) return toast('El PIN debe tener 4 números');
      const btn = $('#alias-ok'); btn.disabled = true; btn.textContent = 'Conectando…';
      let r; try { r = await Online.link(v, pin); } catch (e) { r = 'off'; }
      btn.disabled = false; btn.textContent = 'Guardar y sincronizar';
      if (r === 'pin') { Sfx.play('buzz'); return toast('Ese apodo ya tiene cuenta y el PIN no coincide', 2600); }
      if (r === 'off') { Sfx.play('buzz'); return toast('Sin conexión, intenta de nuevo', 2200); }
      modal('m-alias', false); Sfx.play('coin');
      toast(r === 'loaded' ? '☁️ ¡Cargamos tu progreso, ' + v + '!' : r === 'uploaded' ? '☁️ Subimos tu progreso a tu cuenta' : '☁️ ¡Cuenta creada, ' + v + '!', 2600);
      const b = Daily.best(); if (b.tries) await Online.submitDaily(b.best, b.won);
      if (UI.current === 'ranking') renderRank(); else if (UI.current !== 'kitchen') UI.go(UI.current);
      if (after) after();
    };
  }
  window.Screens.askAlias = askAlias;
  async function renderRank() {
    rkLeft.querySelectorAll('.rk-tab').forEach(t => t.classList.toggle('on', t.dataset.t === rkTab));
    RK.rib.textContent = rkTab === 'daily' ? 'Reto de hoy' : 'Ranking';
    const ps = Push.status(); $('#rk-note').textContent = ps.msg || '';
    rkSide.querySelector('[data-k=push]').style.display = ps.ok && !ps.on ? '' : 'none';
    const mine = rkTab === 'daily' ? Daily.best().best : P.chefPoints();
    $('#rk-me').innerHTML = `<b>${esc(P.s.alias || 'Sin apodo')}</b><span>${fmt(mine)} pts</span>`;
    RK.body.innerHTML = '<div class="rk-list"><div class="rk-msg">Cargando…</div></div>';
    if (!P.s.alias) { RK.body.innerHTML = `<div class="rk-list"><div class="rk-msg">Ponte un apodo para entrar al ranking.<br><button class="btn btn-gold" id="rk-alias2" style="height:100px;padding:0 50px;font-size:44px;margin-top:30px">Elegir apodo</button></div></div>`; $('#rk-alias2').onclick = () => askAlias(); return; }
    const tab = rkTab, rows = await Online.top(tab);
    if (tab !== rkTab || UI.current !== 'ranking') return;
    if (rows === null) { RK.body.innerHTML = '<div class="rk-list"><div class="rk-msg">Sin conexión al ranking.<br><small>Revisa tu internet e intenta otra vez.</small></div></div>'; return; }
    const f = tab === 'daily' ? 'score' : 'pts';
    let html = rows.map((r, i) => `<div class="rk-row ${r.me ? 'me' : ''} ${i < 3 ? 'p' + (i + 1) : ''}"><span class="rk-n">${i + 1}</span><span class="rk-name">${esc(r.name)}</span>${tab === 'general' ? `<span class="rk-st"><img src="${A('ic_star')}" alt="">${r.stars || 0}</span>` : `<span class="rk-st">${r.won ? '✓' : ''}</span>`}<b>${fmt(r[f] || 0)}</b></div>`).join('');
    if (!rows.length) html = `<div class="rk-msg">${tab === 'daily' ? 'Nadie ha jugado el reto de hoy. ¡Sé el primero!' : 'Aún no hay nadie. ¡Juega un vuelo!'}</div>`;
    if (!rows.some(r => r.me) && mine > 0) { const pl = await Online.place(tab, mine); html += `<div class="rk-row me"><span class="rk-n">${pl || '–'}</span><span class="rk-name">${esc(P.s.alias)}</span><span class="rk-st"></span><b>${fmt(mine)}</b></div>`; }
    RK.body.innerHTML = `<div class="rk-list">${html}</div>`;
  }

  /* ===================== MEJORAS ===================== */
  let upgTab = 'cocina';
  const mej = register('mejoras', 'lobby', () => renderMej());
  mej.appendChild(el('div', { class: 'lobby-dim' }));
  mej.appendChild(el('img', { class: 'hudstrip', src: A('hud_mejoras'), alt: '' }));
  mej.appendChild(el('div', { class: 'patch', id: 'mejoras-coins', style: { left: '1235px', top: '30px', width: '118px', height: '62px', background: '#281b42', fontSize: '30px' }, class: 'patch num', 'data-base': 30 }));
  mej.appendChild(el('div', { class: 'patch', id: 'mejoras-gems', style: { left: '1497px', top: '30px', width: '66px', height: '62px', background: '#281b42', fontSize: '30px' }, class: 'patch num', 'data-base': 30 }));
  hot('mejoras', 'home', () => go(UI.prev === 'pausa' ? 'mapa' : 'menu'), { x: 1645, y: 18, w: 104, h: 90 });
  const TABICON = { cocina: 'up_estufa', ingredientes: 'ing_huevo', aeronave: 'plane', habilidades: 'ic_star', vuelo: 'ic_crown' };
  const TABNAME = { cocina: 'Cocina', ingredientes: 'Despensa', aeronave: 'Aeronave', habilidades: 'Habilidades', vuelo: 'Vuelo' };
  const tv = el('div', { class: 'tabs-v px-dark' }); mej.appendChild(tv);
  Object.keys(TABNAME).forEach(k => {
    const b = el('button', { class: 'tab', 'data-t': k }, `<img src="${A(TABICON[k])}" alt="">${TABNAME[k]}`);
    b.addEventListener('click', () => { Sfx.play('click'); upgTab = k; renderMej(); }); tv.appendChild(b);
  });
  const mcards = el('div', { class: 'cards', style: { left: '420px', top: '150px', right: '30px', bottom: '40px', gridTemplateColumns: 'repeat(3,1fr)' } }); mej.appendChild(mcards);
  function upgCard(u) {
    const lv = P.upgLevel(u.id), max = lv >= u.max, cost = P.upgCost(u);
    return `<div class="card"><h3>${u.name}</h3><div class="art"><img src="${A(u.img)}" alt=""></div>
      <div class="desc">${u.desc}</div><div class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div>
      <div class="lvl">Nv. ${lv}</div>
      <button class="btn btn-green" data-u="${u.id}" ${max ? 'disabled' : ''}>${max ? 'MÁX' : `<img class="coin" src="${A('ic_coin')}" alt="">${fmt(cost)}`}</button></div>`;
  }
  function renderMej() {
    $('#mejoras-coins').textContent = fmt(P.s.coins); $('#mejoras-gems').textContent = P.s.gems;
    tv.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.t === upgTab));
    mcards.innerHTML = P.UPGRADES[upgTab].map(upgCard).join('');
  }
  mcards.addEventListener('click', (e) => {
    const b = e.target.closest('[data-u]'); if (!b) return;
    const u = Object.values(P.UPGRADES).flat().find(x => x.id === b.dataset.u);
    const r = P.buyUpgrade(u);
    if (r === 'ok') { Sfx.play('coin'); toast(u.name + ' → Nv. ' + P.upgLevel(u.id)); } else { Sfx.play('buzz'); toast(r === 'max' ? 'Ya está al máximo' : 'Te faltan monedas'); }
    renderMej(); renderTienda();
  });

  /* ===================== TIENDA ===================== */
  let shopTab = 'recetas';
  const tienda = register('tienda', 'lobby', (t) => { if (t) shopTab = t; renderTienda(); });
  tienda.appendChild(el('div', { class: 'lobby-dim' }));
  tienda.appendChild(el('img', { class: 'hudstrip', src: A('hud_tienda'), alt: '' }));
  tienda.appendChild(el('div', { class: 'patch', id: 'tienda-coins', style: { left: '1262px', top: '28px', width: '116px', height: '62px', background: '#271a3e', fontSize: '30px' }, class: 'patch num', 'data-base': 30 }));
  tienda.appendChild(el('div', { class: 'patch', id: 'tienda-gems', style: { left: '1515px', top: '28px', width: '68px', height: '62px', background: '#271a3e', fontSize: '30px' }, class: 'patch num', 'data-base': 30 }));
  hot('tienda', 'home', () => go('menu'), { x: 1648, y: 18, w: 100, h: 92 });
  const th = el('div', { class: 'tabs-h shop-tabs', style: { top: '150px' } }); tienda.appendChild(th);
  const SHOPT = { recetas: 'Recetas', mejoras: 'Mejoras', decoracion: 'Decoración', estilo: 'Estilo', cofres: 'Cofres', packs: 'Packs' };
  Object.keys(SHOPT).forEach(k => { const b = el('button', { class: 'tab', 'data-t': k }, SHOPT[k]); b.addEventListener('click', () => { Sfx.play('click'); shopTab = k; renderTienda(); }); th.appendChild(b); });
  const spanel = el('div', { class: 'px-dark', style: { position: 'absolute', left: '130px', top: '246px', right: '130px', bottom: '40px', borderRadius: '28px', padding: '28px' } }); tienda.appendChild(spanel);
  const scards = el('div', { class: 'cards', style: { position: 'static', height: '100%' } }); spanel.appendChild(scards);
  const DECOR = SHOP.decor;
  const PACKS = [
    { id: 'p1', name: 'Puñado de monedas', img: 'pack_c1', gems: 5, coins: 400 },
    { id: 'p2', name: 'Bolsa de monedas', img: 'pack_c2', gems: 10, coins: 1000 },
    { id: 'p3', name: 'Caja de monedas', img: 'pack_c3', gems: 25, coins: 3000 },
    { id: 'g1', name: 'Puñado de gemas', img: 'pack_g1', cost: 1500, gemsOut: 5 },
    { id: 'g2', name: 'Bolsa de gemas', img: 'pack_g2', cost: 4000, gemsOut: 15 },
    { id: 'g3', name: 'Cofre de gemas', img: 'pack_g3', cost: 10000, gemsOut: 40 }
  ];

  /* cofres sorpresa: se pagan con gemas, dan premios al azar */
  const CHESTS = [
    { id: 'c1', name: 'Cofre de cabina', img: 'chest_closed', gems: 10, desc: '300–750 monedas', roll: () => ({ coins: 300 + 50 * Math.floor(Math.random() * 10) }) },
    { id: 'c2', name: 'Cofre de capitán', img: 'chest_ajar', gems: 25, desc: 'Monedas + 1 mejora gratis', roll: () => ({ coins: 800 + 100 * Math.floor(Math.random() * 8), upg: true }) },
    { id: 'c3', name: 'Cofre dorado', img: 'chest_open', gems: 50, desc: 'Muchas monedas + 2 mejoras + gemas', roll: () => ({ coins: 2000 + 250 * Math.floor(Math.random() * 9), upg: 2, gems: 5 + Math.floor(Math.random() * 16) }) }
  ];
  function openChest(c) {
    if (!P.spend(c.gems, 'gems')) { Sfx.play('buzz'); return toast('Te faltan gemas'); }
    const r = c.roll(), lines = [];
    if (r.coins) { P.s.coins += r.coins; lines.push('+' + fmt(r.coins) + ' monedas'); }
    if (r.gems) { P.s.gems += r.gems; lines.push('+' + r.gems + ' gemas'); }
    for (let n = 0; n < (r.upg === true ? 1 : r.upg || 0); n++) {
      const opts = Object.values(P.UPGRADES).flat().filter(u => P.upgLevel(u.id) < u.max);
      if (!opts.length) { P.s.coins += 1000; lines.push('+1,000 monedas'); continue; }
      const u = opts[Math.floor(Math.random() * opts.length)]; P.s.upg[u.id] = P.upgLevel(u.id) + 1; lines.push(u.name + ' Nv. ' + P.s.upg[u.id]);
    }
    ACHV.add('chests'); P.save();
    const o = $('#ch-open'), img = o.querySelector('img'), tx = o.querySelector('.rw-txt');
    tx.innerHTML = ''; img.src = A('chest_closed'); img.className = 'shake'; modal('m-chest'); Sfx.play('click');
    o.querySelector('.rw-tap').textContent = 'Toca el cofre para abrirlo';
    chestLines = lines; chestState = 'closed';
  }
  let chestLines = [], chestState = '';
  /* 1er toque: abre y muestra el premio · 2º toque: cierra (con un aviso de lo que salió) */
  $('#ch-open').addEventListener('click', () => {
    const o = $('#ch-open'), img = o.querySelector('img'), tx = o.querySelector('.rw-txt'), tap = o.querySelector('.rw-tap');
    if (chestState === 'closed') {
      chestState = 'anim'; Haptics.fire('chest'); tap.style.visibility = 'hidden'; img.className = ''; img.src = A('chest_ajar'); Sfx.play('click');
      setTimeout(() => {
        img.src = A('chest_open'); img.className = 'pop'; Sfx.play('coin');
        tx.innerHTML = `<span class="mq">${chestLines.join(' · ')}</span>`;
        const sp = tx.querySelector('.mq');
        if (sp.scrollWidth > tx.clientWidth) { tx.classList.add('marq'); sp.style.setProperty('--d', Math.max(6, sp.scrollWidth / 160) + 's'); } else tx.classList.remove('marq');
        setTimeout(() => { tap.textContent = 'Toca para cerrar'; tap.style.visibility = ''; chestState = 'open'; }, 500);
      }, 550);
    } else if (chestState === 'open') {
      chestState = ''; modal('m-chest', false);
      toast(chestLines.some(l => l.includes('Nv.')) ? '¡Premio guardado! Tus mejoras están en Tienda → Mejoras' : '¡Premio guardado!', 3500); renderTienda();
    }
  });
  /* precio por nivel de receta (las ciudades nuevas no traían precio: se calcula con el precio del platillo) */
  const recCost = (r, lv) => Math.round((r.shopCost || r.price * 7) * 2.5 * (lv + 1) / 50) * 50;
  function renderTienda() {
    $('#tienda-coins').textContent = fmt(P.s.coins); $('#tienda-gems').textContent = P.s.gems;
    th.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.t === shopTab));
    let cards = []; scards.classList.remove('dense', 'scroll'); scards.scrollTop = 0;
    if (shopTab === 'recetas') {
      P.s.recipeLv = P.s.recipeLv || {};
      /* recetas de las 4 ciudades; las de ciudades cerradas se ven pero no se pueden mejorar */
      const cityOf = (r) => r.mx ? 'cdmx' : r.city || 'tokio';
      cards = CITIES.map(c => {
        const open = Levels.cityOpen(c);
        return `<div class="shop-sec">${c.name}${open ? '' : ' · 🔒 cerrada'}</div>` + RECIPES.filter(r => cityOf(r) === c.id).map(r => { const lv = P.s.recipeLv[r.id] || 0, cost = recCost(r, lv);
          return `<div class="card"><h3>${r.name}</h3><div class="art"><img src="${A(r.dish)}" alt=""></div><div class="desc">+8 monedas por platillo · Nv. ${lv}/3</div><button class="btn btn-gold" data-buy="rec:${r.id}" ${lv >= 3 || !open ? 'disabled' : ''}>${lv >= 3 ? 'MÁX' : !open ? '🔒' : `<img class="coin" src="${A('ic_coin')}" alt="">${fmt(cost)}`}</button></div>`; }).join('');
      });
      scards.style.gridTemplateColumns = 'repeat(6,minmax(0,1fr))'; scards.style.gridTemplateRows = ''; scards.classList.add('dense', 'scroll');
    } else if (shopTab === 'mejoras') {
      const SEC = { cocina: 'Cocina', aeronave: 'Avión', habilidades: 'Habilidades', ingredientes: 'Despensa', vuelo: 'Vuelo' };
      cards = Object.keys(SEC).map(k => `<div class="shop-sec">${SEC[k]}</div>` + P.UPGRADES[k].map(upgCard).join(''));
      scards.style.gridTemplateColumns = 'repeat(3,1fr)'; scards.style.gridTemplateRows = ''; scards.classList.add('dense', 'scroll');
    } else if (shopTab === 'decoracion') {
      cards = DECOR.map(d => { const own = P.s.decor[d.id]; return `<div class="card"><h3>${d.name}</h3><div class="art"><img src="${A(d.img)}" alt=""></div><div class="desc">${d.desc}</div><button class="btn ${own ? 'btn-cream' : 'btn-gold'}" data-buy="dec:${d.id}" ${own ? 'disabled' : ''}>${own ? 'Tuya' : `<img class="coin" src="${A('ic_gem')}" alt="">${d.gems}`}</button></div>`; });
      scards.style.gridTemplateColumns = 'repeat(4,1fr)'; scards.style.gridTemplateRows = 'repeat(2,1fr)'; scards.classList.add('dense');
    } else if (shopTab === 'estilo') {
      cards = SHOP.style.map(d => { const own = SHOP.owned(d.id), on = d.slot && SHOP.equipped(d.slot) === d.id;
        const btn = !own ? `<button class="btn btn-gold" data-sty="${d.id}"><img class="coin" src="${A('ic_gem')}" alt="">${d.gems}</button>`
          : !d.slot ? `<button class="btn btn-cream" disabled>Tuya</button>`
          : `<button class="btn ${on ? 'btn-cream' : 'btn-green'}" data-sty="${d.id}">${on ? 'Puesto ✓' : 'Usar'}</button>`;
        return `<div class="card ${on ? 'equip' : ''}"><h3>${d.name}</h3><div class="art"><img src="${A(d.img)}" alt=""></div><div class="desc">${d.desc}</div>${btn}</div>`; });
      scards.style.gridTemplateColumns = 'repeat(4,1fr)'; scards.style.gridTemplateRows = 'repeat(2,1fr)'; scards.classList.add('dense');
    } else if (shopTab === 'cofres') {
      cards = CHESTS.map(c => `<div class="card"><h3>${c.name}</h3><div class="art"><img src="${A(c.img)}" alt=""></div><div class="desc">${c.desc}</div><button class="btn btn-gold" data-chest="${c.id}"><img class="coin" src="${A('ic_gem')}" alt="">${c.gems}</button></div>`);
      scards.style.gridTemplateColumns = 'repeat(3,1fr)'; scards.style.gridTemplateRows = '1fr';
    } else {
      scards.style.gridTemplateRows = 'repeat(2,1fr)'; scards.style.gridTemplateColumns = 'repeat(3,1fr)';
      cards = PACKS.map(p => `<div class="card"><h3>${p.name}</h3><div class="art"><img src="${A(p.img)}" alt=""></div><div class="desc" style="min-height:0">${p.coins ? fmt(p.coins) + ' monedas' : p.gemsOut + ' gemas'}</div><button class="btn btn-gold" data-buy="pack:${p.id}"><img class="coin" src="${A(p.coins ? 'ic_gem' : 'ic_coin')}" alt="">${p.coins ? p.gems : fmt(p.cost)}</button></div>`);
    }
    scards.innerHTML = cards.join('');
  }
  scards.addEventListener('click', (e) => {
    const ch = e.target.closest('[data-chest]'); if (ch) return openChest(CHESTS.find(c => c.id === ch.dataset.chest));
    const sy = e.target.closest('[data-sty]');
    if (sy) { const d = SHOP.style.find(x => x.id === sy.dataset.sty); P.s.equip = P.s.equip || {};
      const had = SHOP.owned(d.id);
      if (!had) { if (!P.spend(d.gems, 'gems')) { Sfx.play('buzz'); return toast('Te faltan gemas'); } P.s.decor[d.id] = true; Sfx.play('coin'); toast('¡' + d.name + ' es tuyo!'); }
      else Sfx.play('click');
      if (d.slot) P.s.equip[d.slot] = had && P.s.equip[d.slot] === d.id ? null : d.id;   // tocar "Puesto" lo quita
      P.save(); return renderTienda(); }
    const ub = e.target.closest('[data-u]');
    if (ub) { const u = Object.values(P.UPGRADES).flat().find(x => x.id === ub.dataset.u), r = P.buyUpgrade(u);
      if (r === 'ok') { Sfx.play('coin'); toast(u.name + ' → Nv. ' + P.upgLevel(u.id)); } else { Sfx.play('buzz'); toast(r === 'max' ? 'Ya está al máximo' : 'Te faltan monedas'); }
      const y = scards.scrollTop; renderTienda(); scards.scrollTop = y; return; }
    const b = e.target.closest('[data-buy]'); if (!b) return;
    const [k, id] = b.dataset.buy.split(':');
    let ok = false;
    if (k === 'rec') { const r = RecipesData.get(id); const lv = P.s.recipeLv[id] || 0; ok = P.spend(recCost(r, lv)); if (ok) { P.s.recipeLv[id] = lv + 1; P.save(); } }
    if (k === 'dec') { const d = DECOR.find(x => x.id === id); ok = P.spend(d.gems, 'gems'); if (ok) { P.s.decor[id] = true; P.save(); } }
    if (k === 'pack') { const p = PACKS.find(x => x.id === id); if (p.coins) { ok = P.spend(p.gems, 'gems'); if (ok) P.addCoins(p.coins); } else { ok = P.spend(p.cost); if (ok) { P.s.gems += p.gemsOut; P.save(); } } }
    Sfx.play(ok ? 'coin' : 'buzz'); toast(ok ? '¡Comprado!' : ((k === 'pack' && id[0] === 'p') || k === 'dec' ? 'Te faltan gemas' : 'Te faltan monedas'));
    const y = scards.scrollTop; renderTienda(); scards.scrollTop = y;
  });

  /* ===================== RESULTADOS ===================== */
  let lastEnd = null;
  Kitchen.on('end', (r) => {
    lastEnd = r;
    $('#res-att').src = A(SHOP.uniform() || (r.won ? 'att_cheer' : 'att_worried'));
    $('#res-title').textContent = r.won ? '¡Nivel Completado!' : '¡Se acabó el tiempo!';
    $('#res-stars').innerHTML = [0, 1, 2].map(i => `<img src="${A(i < r.stars ? 'ic_star' : 'ic_star_off')}" style="width:${i === 1 ? 170 : 130}px;height:${i === 1 ? 170 : 130}px" alt="">`).join('');
    $('#res-score').textContent = fmt(r.score); $('#res-served').textContent = r.served + '/' + r.level.goal;
    $('#res-coins').textContent = fmt(r.coins); $('#res-gems').textContent = '+' + r.gems;
    $('#res-next').style.display = r.won && !r.level.daily && Levels.next(r.level) ? 'inline-flex' : 'none';
    $('#res-cont').textContent = r.level.daily ? 'Reto ▶' : 'Mapa ▶';
    if (r.level.daily) $('#res-title').textContent = r.won ? '¡Reto superado!' : 'Reto: ¡casi!';
    setTimeout(() => { modal('m-results');
      if (r.dailyPrize) { floater('+' + r.dailyPrize.gems + ' gemas', 888, 500); toast('Premio del reto: +' + fmt(r.dailyPrize.coins) + ' monedas y +' + r.dailyPrize.gems + ' gemas', 2600); }
      else if (r.levelUp) toast('¡Subiste a nivel ' + P.s.level + '!', 2200);
      if (!P.s.alias && P.s.stats.flights === 1) setTimeout(() => toast('Ponte un apodo en Ranking para competir', 2400), 2700); }, 450);
  });
  window.Results = {
    cont() { modal('m-results', false); if (lastEnd.level.daily) { go('menu'); setTimeout(openDaily, 50); return; } go('mapa'); setTimeout(() => openCity(lastEnd.level.city), 50); },
    menu() { modal('m-results', false); go('menu'); },
    retry() { startLevel(lastEnd.level.daily ? Daily.level() : lastEnd.level); },
    next() { startLevel(Levels.next(lastEnd.level)); }
  };

  /* ===================== AJUSTES ===================== */
  window.Settings = {
    mode(v) {
      P.s.serveMode = v || (P.s.serveMode === 'manual' ? 'auto' : 'manual'); P.save(); Sfx.play('click');
      Settings.paintMode(); if (!v) toast(P.s.serveMode === 'manual' ? 'Manual: toca el plato y luego al pasajero' : 'Automática: el plato va con quien lo pidió primero', 2000);
    },
    vibe() {
      const v = Haptics.cycle(); Sfx.play('click'); Settings.paintMode();
      toast(v === 'off' ? 'Vibración apagada' : Haptics.canVib ? 'Vibración ' + v : Haptics.isIOS ? 'En iPhone vibra con un toquecito al tocar (el iPad no vibra)' : 'Este aparato no vibra', 2200);
    },
    paintMode() {
      const vb = $('#set-vibe'); if (vb) { const v = Haptics.level(); vb.textContent = 'Vibración: ' + (v === 'off' ? 'Apagada' : v[0].toUpperCase() + v.slice(1)); } const b = $('#set-mode'); if (b) b.textContent = 'Entrega: ' + (P.s.serveMode === 'manual' ? 'Manual ✋' : 'Automática 👆'); },
    sound() { P.s.sound = !P.s.sound; Sfx.set(P.s.sound); Music.set(P.s.sound); P.save(); $('#set-sound').textContent = 'Sonido: ' + (P.s.sound ? 'Sí' : 'No'); },
    reset(btn) {
      btn = btn || document.getElementById('set-reset');
      if (!btn.dataset.armed) { btn.dataset.armed = 1; btn.textContent = '¿Seguro? Toca otra vez'; setTimeout(() => { delete btn.dataset.armed; btn.textContent = 'Reiniciar progreso'; }, 3000); return; }
      delete btn.dataset.armed; btn.textContent = 'Reiniciar progreso';
      P.reset(); Settings.paintMode(); modal('m-settings', false); go('menu'); toast('Progreso reiniciado');
    }
  };
  Settings.paintMode();
  $('#city-go').addEventListener('click', () => { Sfx.play('click'); startLevel(cityLevel); });
})();

/* ==== js/ui/kitchen-ui.js ==== */
/* Interfaz de cocina: cabina por pasillo, pasajeros en sus asientos, azafata y barra inferior */
(function () {
  const { $, el, patch, hot, register, go, toast, floater, modal, A } = UI;
  const scr = register('kitchen', 'cab_A', (arg) => {
    if (arg === 'resume') { Kitchen.A.resume(); return; }
    Kitchen.start(arg); scene = ''; att.src = poseImg('att_tray'); buildDeco(); buildGalley(); render(true); maybeHowTo();
  });
  const bg = scr.querySelector('.bg');
  const att = el('img', { class: 'attendant', src: A('att_tray'), alt: 'Azafata' }); scr.appendChild(att);
  const people = el('div', { id: 'people' }); scr.appendChild(people);
  /* barra superior limpia: pausa, tiempo, objetivo, monedas y gemas */
  const khud = el('div', { class: 'chud khud' });
  khud.innerHTML = `<button class="btn btn-cream sqbtn kpause" aria-label="Pausa"><span></span><span></span></button>
    <div class="pill"><img src="${A('ic_clock')}" alt=""><span class="v" id="kitchen-timer">00:00</span></div>
    <div class="pill"><img src="${A('ic_people')}" alt=""><span class="v" id="kitchen-obj">0/0</span></div>
    <span style="flex:1"></span>
    <div class="pill"><img src="${A('ic_coin')}" alt=""><span class="v" id="kitchen-coins">0</span></div>
    <div class="pill"><img src="${A('ic_gem')}" alt=""><span class="v" id="kitchen-gems">0</span></div>`;
  /* en iPhone el borde de arriba a veces se come el "click": se usa pointerup y un área de toque más grande */
  const kp = khud.querySelector('.kpause'); let kpT = 0;
  const doPause = (e) => { e.preventDefault(); e.stopPropagation(); if (Date.now() - kpT < 400) return; kpT = Date.now(); Sfx.play('click'); openPause(); };
  kp.addEventListener('pointerup', doPause); kp.addEventListener('click', doPause);
  /* si sales de la app a media partida, se pausa sola */
  document.addEventListener('visibilitychange', () => { if (document.hidden && UI.current === 'kitchen' && Kitchen.state && !Kitchen.state.over && !Kitchen.state.paused && !document.querySelector('.modal.on')) openPause(); });
  scr.appendChild(khud);
  scr.appendChild(el('div', { id: 'combo', class: 'combo' }));
  const turbSign = el('div', { id: 'turb', class: 'turb' }); scr.appendChild(turbSign);
  const vflash = el('div', { class: 'vflash' }); scr.appendChild(vflash);
  const galley = el('div', { id: 'galley' }); scr.appendChild(galley);

  /* ---------- Pausa: panel de tu mockup sobre la cocina ---------- */
  const mp = $('#m-pause');
  /* panel de pausa hecho con HTML (nítido en cualquier pantalla) */
  mp.innerHTML = `<div class="px-panel pz-panel"><div class="mtitle">Pausa</div>
    <div class="pz-status" id="pause-status"></div>
    <button class="btn btn-gold pz-btn" data-p="continuar"><span>Continuar</span><b>▶</b></button>
    <button class="btn btn-cream pz-btn" data-p="reiniciar"><span>Reiniciar nivel</span><b>↻</b></button>
    <button class="btn btn-cream pz-btn" data-p="mejoras"><span>Mejoras</span><img src="${A('up_estufa')}" alt=""></button>
    <button class="btn btn-indigo pz-btn" data-p="salir"><span>Salir al mapa</span><img src="${A('plane')}" alt=""></button></div>`;
  const PZ = {
    continuar: () => { modal('m-pause', false); Kitchen.A.resume(); },
    reiniciar: () => { modal('m-pause', false); Kitchen.A.quit(); Screens.startLevel(Kitchen.level); },
    mejoras: () => { modal('m-pause', false); Kitchen.A.quit(); go('mejoras'); },
    salir: () => { modal('m-pause', false); Kitchen.A.quit(); go('mapa'); }
  };
  mp.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; Sfx.play('click'); PZ[b.dataset.p](); });
  function openPause() {
    const s = Kitchen.state; if (s.over) return; Kitchen.A.pause();
    const t = Math.max(0, Math.ceil(s.time));
    $('#pause-status').innerHTML = `<span><img src="${A('ic_people')}" alt="">${s.served}/${Kitchen.level.goal}</span><span><img src="${A('ic_clock')}" alt="">${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}</span>`;
    modal('m-pause'); UI.fitAll(mp);
  }

  function buildGalley() {
    const s = Kitchen.state, L = Kitchen.level;
    const aisleBtns = Array.from({ length: 4 }, (_, a) => `<button class="aisle-btn" data-act="aisle" data-i="${a}" ${a >= L.aisles ? 'disabled style="opacity:.25"' : ''}>${a + 1}<span class="badge" style="display:none"></span><img class="vipb" src="${A('ic_crown')}" alt="VIP" style="display:none"></button>`).join('');
    galley.innerHTML = `
      <button class="book-btn" data-act="book" aria-label="Cómo se prepara"><img src="${A('ic_book')}" alt="">Recetas</button>
      <div class="gbox" id="aisles" style="${L.aisles === 1 ? 'display:none' : ''}"><span class="glabel">PASILLOS</span>${aisleBtns}</div>
      <div class="gbox" id="stations"><span class="glabel">ESTACIONES</span>${[...new Set(s.stations.map(x => x.type))].map(type => { const sl = s.stations.filter(x => x.type === type), S = STATIONS[type];
        return sl.length === 1
          ? `<button class="station" data-act="station" data-id="${sl[0].id}" data-sid="${sl[0].id}"><img class="item" alt=""><img class="stimg" src="${A(S.icon)}" alt=""><span class="nm">${S.name}</span><span class="seg">${'<i></i>'.repeat(6)}</span></button>`
          : `<div class="station multi" data-act="station" data-id="${type}"><div class="hd"><img src="${A(S.icon)}" alt="">${S.name}</div><div class="slots">${sl.map(x => `<button class="slot" data-act="station" data-id="${x.id}" data-sid="${x.id}"><img class="item" data-ph="${A(S.icon)}" alt=""><span class="bar"><i></i></span></button>`).join('')}</div></div>`; }).join('')}</div>
      <div class="gbox" id="plates"><span class="glabel">PLATOS</span>${s.plates.map((p, i) => `<button class="plate" data-act="plate" data-i="${i}"><span class="stack"></span><span class="pl">Plato ${i + 1}</span></button>`).join('')}
        <button class="trash" data-act="trash"><img src="${A('st_basura')}" alt="">Tirar</button></div>
      <div class="gbox" id="ings"><span class="glabel">INGREDIENTES</span>${s.ings.map(id => `<button class="ing ${INGREDIENTS[id].cook ? 'cook' : ''}" data-act="ing" data-id="${id}"><img src="${A(INGREDIENTS[id].icon)}" alt="">${INGREDIENTS[id].name}</button>`).join('')}</div>`;
    const n = s.ings.length, cols = n > 8 ? 5 : n > 6 ? 4 : n > 4 ? 3 : 2; // siempre 2 filas: botones altos
    $('#ings').style.gridTemplateColumns = `repeat(${cols},1fr)`;
    $('#ings').classList.toggle('compact', s.ings.length > 8);
  }
  function act(e) {
    const b = e.target.closest('[data-act]'); if (!b || Kitchen.state.over || Kitchen.state.paused) return;
    e.preventDefault();
    const K = Kitchen.A, d = b.dataset;
    if (d.act === 'book') return openHowTo(false);
    /* plato listo: tocar = entrega automática al primero que lo pidió; arrastrar = tú eliges al pasajero */
    if (d.act === 'plate' && Kitchen.state.plates[+d.i] && Kitchen.state.plates[+d.i].dish) return startDrag(e, +d.i, b);
    ({ ing: () => K.ingredient(d.id), station: () => K.station(d.id), plate: () => K.plate(+d.i), trash: () => K.trash(), aisle: () => K.aisle(+d.i),
       bubble: () => K.bubble(+d.a, +d.i) })[d.act]();
  }
  galley.addEventListener('pointerdown', act); people.addEventListener('pointerdown', act);

  /* ---------- arrastrar el platillo ---------- */
  let drag = null;
  /* el pasajero bajo el dedo; si hay varios encimados, gana el que pidió ese platillo */
  function paxAt(x, y, dish) {
    const found = [];
    for (const n of document.elementsFromPoint(x, y)) { const p = n.closest && n.closest('#people .pax'); if (p && !found.includes(p)) found.push(p); }
    return found.find(p => p.dataset.r === dish) || found[0] || null;
  }
  function startDrag(e, i, btn) {
    const dish = Kitchen.state.plates[i].dish;
    drag = { i, dish, x0: e.clientX, y0: e.clientY, moved: false, ghost: null, id: e.pointerId };
    try { btn.setPointerCapture(e.pointerId); } catch (_) {}
    const move = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x0, dy = ev.clientY - drag.y0;
      if (!drag.moved && Math.hypot(dx, dy) > 12) {
        drag.moved = true;
        const g = el('img', { class: 'drag-ghost', src: A(RecipesData.get(dish).dish), alt: '' });
        g.style.width = Math.round(170 * (UI.scale || 1)) + 'px'; document.body.appendChild(g); drag.ghost = g; render(true);
      }
      if (drag.moved) {
        drag.ghost.style.left = ev.clientX + 'px'; drag.ghost.style.top = ev.clientY + 'px';
        const p = paxAt(ev.clientX, ev.clientY, drag.dish);
        people.querySelectorAll('.pax.hover').forEach(n => n !== p && n.classList.remove('hover'));
        if (p) p.classList.add('hover');
      }
    };
    const up = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      btn.removeEventListener('pointermove', move); btn.removeEventListener('pointerup', up); btn.removeEventListener('pointercancel', up);
      const d = drag; drag = null; if (d.ghost) d.ghost.remove();
      if (Kitchen.state.over || Kitchen.state.paused) return;
      if (!d.moved) return Kitchen.A.plate(d.i);                 // toque: automático
      const p = ev.type === 'pointerup' ? paxAt(ev.clientX, ev.clientY, d.dish) : null;
      if (p) Kitchen.A.serveTo(d.i, +p.dataset.a, +p.dataset.i); // soltado sobre un pasajero: manual
      render(true);
    };
    btn.addEventListener('pointermove', move); btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
  }

  /* ---------- ¿Cómo se prepara? (tutorial de recetas) ---------- */
  const raw = (part) => Object.keys(INGREDIENTS).find(k => INGREDIENTS[k].becomes === part);
  function flow(r) {
    const steps = r.parts.map(part => {
      const rw = raw(part);
      if (rw) { const stn = INGREDIENTS[rw].cook; return `<span class="ht-step"><img src="${A(INGREDIENTS[rw].icon)}" alt="${INGREDIENTS[rw].name}">→<img class="st" src="${A(STATIONS[stn].icon)}" alt="${STATIONS[stn].name}">→<img src="${A(INGREDIENTS[part].icon)}" alt="${INGREDIENTS[part].name}"></span>`; }
      return `<span class="ht-step ${INGREDIENTS[part].cook ? 'rawp' : ''}"><img src="${A(INGREDIENTS[part].icon)}" alt="${INGREDIENTS[part].name}"></span>`;
    });
    return steps.join('+') + `=<img src="${A(r.dish)}" alt="${r.name}">`;
  }
  function tip(r) {
    const cooked = r.parts.map(raw).filter(Boolean).map(rw => INGREDIENTS[rw].name.toLowerCase() + ' en la ' + STATIONS[INGREDIENTS[rw].cook].name.toLowerCase());
    return (cooked.length ? 'Cocina ' + cooked.join(' y ') + ', tócala cuando brille verde' : 'No necesita estación') + (r.parts.length > cooked.length ? ' y agrega lo demás al plato.' : '.');
  }
  /* ingredientes que en esta receta van SIN cocinar aunque en otras se cocinen */
  const rawParts = (r) => r.parts.filter(x => INGREDIENTS[x] && INGREDIENTS[x].cook);
  window.rawNote = (r) => rawParts(r).map(x => `<div class="raw-note"><img src="${A(INGREDIENTS[x].icon)}" alt=""><span><b>¡Ojo! ${INGREDIENTS[x].name}</b> va <u>sin cocinar</u>. Tócalo al <u>final</u>, cuando el plato ya lleve lo demás.</span></div>`).join('');
  /* Recetario: lista de platillos a la izquierda, receta del elegido a la derecha */
  let glSel = null;
  function glCard() {
    const r = RecipesData.get(glSel), seen = Player.s.seenRec || {};
    $('#gl-list').querySelectorAll('.gl-item').forEach(b => b.classList.toggle('on', b.dataset.r === glSel));
    $('#gl-card').innerHTML = `${!seen[glSel] ? '<span class="ht-new">NUEVO</span>' : ''}
      <div class="gl-name">${r.name}</div><div class="gl-tag">${r.tag || ''}</div>
      <div class="gl-body"><img class="gl-dish" src="${A(r.dish)}" alt="${r.name}">
        <div><div class="ht-flow gl-flow">${flow(r)}</div>${rawNote(r)}<div class="gl-tip">${tip(r)}</div>
        <ol class="gl-steps">${(r.steps || []).map(x => `<li>${x}</li>`).join('')}</ol></div></div>`;
  }
  let howList = null;
  function openHowTo(auto, list, first, title) {
    const s = Kitchen.state; if (!s || s.over) return;
    if (!s.paused) Kitchen.A.pause();
    const seen = Player.s.seenRec || {}, menu = howList = list || Kitchen.level.menu;
    glSel = first || menu.find(id => !seen[id]) || (menu.includes(glSel) ? glSel : menu[0]);
    const tt = $('#m-howto .mtitle'); if (tt) tt.textContent = title || 'Recetario del vuelo';
    $('#gl-list').innerHTML = menu.map(id => { const r = RecipesData.get(id);
      return `<button class="gl-item ${!seen[id] ? 'new' : ''}" data-r="${id}"><img src="${A(r.dish)}" alt="">${r.name}${!seen[id] ? '<i>NUEVO</i>' : ''}</button>`; }).join('');
    glCard();
    $('#ht-go').textContent = auto ? '¡A cocinar! ▶' : 'Seguir ▶';
    modal('m-howto');
  }
  $('#gl-list').addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (!b) return; Sfx.play('click'); glSel = b.dataset.r; glCard(); });
  $('#ht-go').addEventListener('click', () => {
    Sfx.play('click'); modal('m-howto', false);
    Player.s.seenRec = Player.s.seenRec || {}; (howList || Kitchen.level.menu).forEach(id => Player.s.seenRec[id] = true); Player.save();
    Kitchen.A.resume();
  });
  /* bienvenida (una sola vez) y luego el recetario si hay platillos nuevos */
  document.querySelectorAll('#m-intro [data-ic]').forEach(i => i.src = A(i.dataset.ic));
  let introFromGame = false;
  $('#in-go').addEventListener('click', () => {
    Sfx.play('click'); modal('m-intro', false);
    if (!Player.s.introSeen) { Player.s.introSeen = true; Player.save(); }
    if (introFromGame) { introFromGame = false; Kitchen.A.resume(); maybeHowTo(); }
  });
  function maybeHowTo() {
    if (!Player.s.introSeen) { introFromGame = true; Kitchen.A.pause(); return setTimeout(() => modal('m-intro'), 350); }
    const seen = Player.s.seenRec || {}, L = Kitchen.level, P = Player.s;
    const dual = (id) => rawParts(RecipesData.get(id)).length > 0;
    /* reto diario: si hoy hay recetas con ingrediente crudo, recordatorio (una vez al día) */
    if (L.daily) {
      const today = new Date().toDateString(), d = L.menu.filter(dual);
      if (d.length && P.dailyRecTip !== today) { P.dailyRecTip = today; Player.save(); return setTimeout(() => openHowTo(true, L.menu, d[0], '¡Ojo con estas recetas!'), 350); }
    }
    /* primera vez en un país: recordatorio con todas sus recetas */
    else if (L.city && !(P.cityRecTip || {})[L.city]) {
      P.cityRecTip = Object.assign(P.cityRecTip || {}, { [L.city]: true }); Player.save();
      const all = RECIPES.filter(r => (r.mx ? 'cdmx' : r.city || 'tokio') === L.city).map(r => r.id);
      return setTimeout(() => openHowTo(true, all, all.find(dual) || L.menu[0], 'Recetas de ' + Levels.city(L.city).name), 350);
    }
    if (L.menu.some(id => !seen[id])) setTimeout(() => openHowTo(true), 350);
  }

  /* decoraciones y mascota visibles dentro de la cabina */
  const deco = el('div', { class: 'deco' }); scr.insertBefore(deco, att);
  function buildDeco() { SHOP.paint(deco); }
  let poseT = 0, pose = 'att_tray';
  /* con uniforme comprado se usa ese dibujo en todas las poses */
  const poseImg = (p) => A(SHOP.uniform() || p);
  function setPose(p, ms) { pose = p; att.src = poseImg(p); att.classList.toggle('bump', !!SHOP.uniform() && p !== 'att_tray'); clearTimeout(poseT); if (ms) poseT = setTimeout(() => { pose = 'att_tray'; att.src = poseImg('att_tray'); att.classList.remove('bump'); }, ms); }

  let lastR = 0, scene = '';
  function render(force) {
    const now = performance.now(); if (!force && now - lastR < 90) return; lastR = now;
    const s = Kitchen.state, L = Kitchen.level; if (!s) return;
    const sc = Orders.scene(s.aisle);
    if (sc !== scene) { scene = sc; bg.style.top = '-200px'; UI.setBg(scr, sc); }
    const t = Math.max(0, Math.ceil(s.time));
    $('#kitchen-timer').textContent = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
    $('#kitchen-timer').style.color = t <= 15 ? '#ff6a4a' : '#ffe8a8';
    $('#kitchen-obj').textContent = s.served + '/' + L.goal;
    $('#kitchen-coins').textContent = Player.fmt(Player.s.coins + s.coins);
    $('#kitchen-gems').textContent = Player.s.gems;
    UI.fitAll(scr);
    const ts = turbSign.querySelector('.tsec'); if (ts) ts.textContent = s.tb ? Math.max(0, Math.ceil(s.tb.end - s.el)) + 's' : '';
    scr.classList.toggle('turb-y', !!(s.tb && s.tb.kind === 'y' && !s.paused));
    scr.classList.toggle('turb-r', !!(s.tb && s.tb.kind === 'r' && !s.paused));
    // pasajeros del pasillo activo
    people.innerHTML = Orders.aisles[s.aisle].map((o, i) => {
      const seat = SEATS[i], P = PASSENGERS[o.look], active = Orders.ACTIVE.includes(o.state);
      const mad = o.state === 'enojado' || (active && o.pat < 30);
      const sprite = mad && P.angry ? `pax${o.look}_angry` : `pax${o.look}`;
      const useA = sprite.endsWith('_angry'), ch = useA ? P.ach : P.ch, ar = useA ? P.aar : P.ar;
      /* todas las sillas miden lo mismo: alto de silla = 1.08 × ancho del asiento */
      const w = Math.round(seat.w * 1.08 / ch), h = Math.round(w * ar), top = seat.floor - h;
      const x = seat.side === 'L' ? seat.cx - seat.w / 2 : seat.cx + seat.w / 2 - w; // respaldo alineado del lado de la ventana
      const bs = Math.min(170, Math.max(115, Math.round(h * 0.4)));
      const bx = Math.round(seat.cx + (seat.side === 'L' ? 1 : -1) * w * seat.bub - bs / 2);
      const by = Math.round(top - bs * 0.85);
      const pc = o.pat > 60 ? '#7ad04a' : o.pat > 30 ? '#f4c040' : '#e0483e';
      const body = o.state === 'entregado' ? `<img class="dish" src="${A('ic_check')}" alt="entregado">`
        : `<img class="dish" src="${A(RecipesData.get(o.recipe || 'ramen').dish)}" alt="${o.recipe ? RecipesData.get(o.recipe).name : ''}">`;
      const tag = { preparando: 'PREPARANDO', listo: '¡LISTO!', entregado: 'ENTREGADO', enojado: '¡QUÉ LENTO!' }[o.state] || '';
      const z = 6 - seat.row * 2;
      const bubble = o.state === 'pensando' ? '' : `<span class="bubble ${seat.side} ${o.state} ${active && o.pat < 30 ? 'urgent' : ''} ${o.vip && active ? 'vip' : ''}" style="left:${bx}px;top:${by}px;width:${bs}px;height:${bs}px;z-index:${20 + z}">
          <span class="pbar"><i style="height:${active ? Math.max(0, o.pat) : 0}%;background:${pc}"></i></span>
          <span class="bb">${o.vip && active ? `<img class="crown" src="${A('ic_crown')}" alt=""><i class="spk s1"></i><i class="spk s2"></i><i class="spk s3"></i>` : ''}${body}${tag ? `<span class="state">${tag}</span>` : ''}</span></span>`;
      return `<button class="pax ${o.state} ${active && ((drag && drag.moved && o.recipe === drag.dish) || (Player.s.serveMode === 'manual' && s.sel >= 0 && s.plates[s.sel] && s.plates[s.sel].dish === o.recipe)) ? 'want' : ''}" data-act="bubble" data-a="${s.aisle}" data-i="${i}" data-r="${active && o.recipe ? o.recipe : ''}" aria-label="${P.name}${o.recipe && active ? ': quiere ' + RecipesData.get(o.recipe).name : ''}">
        <img src="${A(sprite)}" alt="" style="left:${Math.round(x)}px;top:${Math.round(top)}px;width:${w}px;height:${h}px;z-index:${5 + z};${seat.side === 'R' ? 'scale:-1 1' : ''}">${bubble}</button>`;
    }).join('');
    // pasillos
    galley.querySelectorAll('.aisle-btn').forEach((btn, a) => {
      btn.classList.toggle('on', a === s.aisle);
      if (a >= L.aisles) return;
      const actv = Orders.aisles[a].filter(o => Orders.ACTIVE.includes(o.state));
      const ready = actv.some(o => o.state === 'listo'), urgent = actv.some(o => o.pat < 30);
      const bd = btn.querySelector('.badge');
      bd.style.display = actv.length && a !== s.aisle ? 'block' : 'none'; bd.textContent = actv.length;
      bd.classList.toggle('ready', ready); btn.classList.toggle('urgent', urgent && a !== s.aisle);
      btn.querySelector('.vipb').style.display = a !== s.aisle && actv.some(o => o.vip) ? 'block' : 'none';
    });
    // estaciones
    galley.querySelectorAll('[data-sid]').forEach((elx) => {
      const x = s.stations.find(z => z.id === elx.dataset.sid); if (!x) return;
      elx.classList.toggle('ready', x.status === 'ready'); elx.classList.toggle('burnt', x.status === 'burnt');
      const img = elx.querySelector('.item');
      const show = x.status === 'ready' ? INGREDIENTS[x.item].becomes : x.item;
      if (img.dataset.ph) { img.classList.toggle('empty', !show); img.src = show ? A(INGREDIENTS[show].icon) : img.dataset.ph; }
      else { img.style.display = show ? 'block' : 'none'; if (show) img.src = A(INGREDIENTS[show].icon); }
      const bar = elx.querySelector('.bar i');
      if (bar) bar.style.width = Math.round(x.p * 100) + '%';
      else { const on = Math.round(x.p * 6); elx.querySelectorAll('.seg i').forEach((i, k) => i.classList.toggle('on', k < on)); }
    });
    // platos
    galley.querySelectorAll('.plate').forEach((pe, i) => {
      const p = s.plates[i]; if (!p) return; pe.classList.toggle('done', !!p.dish); pe.classList.toggle('sel', s.sel === i);
      pe.querySelector('.stack').innerHTML = p.dish ? `<img class="full" src="${A(RecipesData.get(p.dish).dish)}" alt="">`
        : p.parts.map(x => `<img src="${A(INGREDIENTS[x].icon)}" alt="${INGREDIENTS[x].name}">`).join('') || `<img src="${A('st_plato')}" style="width:110px;height:auto;opacity:.7" alt="">`;
    });
  }
  Kitchen.on('tick', () => { if (UI.current === 'kitchen') render(); });
  /* aviso de primera vez para VIP, turbulencia amarilla y roja: pausa y explica */
  const TIPS = {
    vip: { t: '¡Pasajero VIP!', art: () => `<img src="${A('ic_crown')}" alt="">`, li: [
      'Su burbuja es <b>dorada</b> y trae corona.', 'Paga <b>el doble</b> de monedas.', 'Se desespera <b>más rápido</b>: atiéndelo primero.',
      'Si está en otro pasillo, verás la 👑 en el botón del pasillo.', 'Con la mejora <b>Imán de VIPs</b> llegan más.'] },
    y: { t: 'Turbulencia amarilla', art: () => '⚠️', li: [
      'Es una turbulencia <b>suave</b> de 8 segundos.', 'Los pasajeros se desesperan <b>un poco más rápido</b>.',
      'Las estaciones siguen cocinando: buen momento para adelantar comida.', 'Si nadie se enoja, ganas <b>+40 monedas</b> de “¡Buen manejo!”.'] },
    r: { t: '¡Turbulencia roja!', art: () => '⚠️', li: [
      'Es <b>fuerte</b>: la cabina se sacude 8 segundos.', 'Los pasajeros se desesperan <b>el doble</b> de rápido.',
      'Se puede caer un plato <b>ya listo</b> o 1-2 <b>ingredientes</b> de un plato a medias.', 'Si nadie se enoja, ganas <b>+80 monedas</b> de “¡Buen manejo!”.'] }
  };
  let tipOpen = false;
  function firstTip(k) {
    const seen = Player.s.tipsSeen = Player.s.tipsSeen || {};
    if (seen[k] || tipOpen || document.querySelector('.modal.on')) return false;
    seen[k] = true; Player.save(); tipOpen = true; Kitchen.A.pause(); $('#toast').classList.remove('on');
    const T = TIPS[k];
    $('#tip-title').textContent = T.t; $('#tip-art').className = 'tip-art ' + k; $('#tip-art').innerHTML = T.art();
    $('#tip-list').innerHTML = T.li.map(x => `<li>${x}</li>`).join('');
    setTimeout(() => { modal('m-tip'); UI.fitAll($('#m-tip')); }, 250);
    return true;
  }
  $('#tip-go').addEventListener('click', () => { Sfx.play('click'); modal('m-tip', false); tipOpen = false; Kitchen.A.resume(); });
  /* el letrero sale grande 2 s y luego se encoge a un triangulito arriba del pasillo para no tapar los pedidos */
  let turbT = 0;
  function showTurb(k, t, sub, keep) {
    clearTimeout(turbT);
    turbSign.className = 'turb on ' + k; turbSign.innerHTML = `<b>${t}</b><span>${sub}</span><i class="tri"><u>!</u></i><em class="tsec"></em>`;
    if (!keep) turbT = setTimeout(() => turbSign.classList.add('mini'), 2000);
  }
  function hideTurb() { clearTimeout(turbT); turbSign.className = 'turb'; }
  Kitchen.on('end', hideTurb);
  /* revivir: +30 s por gemas, una vez por vuelo */
  Kitchen.on('revive', (st) => {
    $('#rv-txt').textContent = 'Llevas ' + st.served + ' de ' + Kitchen.level.goal + ' pasajeros';
    $('#rv-yes').innerHTML = `+30 s · <img src="${A('ic_gem')}" style="width:50px;height:50px" alt="">${Kitchen.REVIVE}`;
    modal('m-revive');
  });
  $('#rv-yes').addEventListener('click', () => { if (Kitchen.A.revive()) { Sfx.play('coin'); modal('m-revive', false); toast('¡+30 segundos!'); } else { Sfx.play('buzz'); toast('Te faltan gemas'); } });
  $('#rv-no').addEventListener('click', () => { Sfx.play('click'); modal('m-revive', false); Kitchen.A.giveUp(); });
  Kitchen.on('event', (e) => {
    if (e.vipIn) {
      vflash.classList.remove('go'); void vflash.offsetWidth; vflash.classList.add('go'); Sfx.play('ready');
      if (!firstTip('vip')) toast(e.vipIn.aisle === Kitchen.state.aisle ? '¡Llegó un pasajero VIP! Paga doble' : '¡VIP en el pasillo ' + (e.vipIn.aisle + 1) + '!', 1500);
    }
    if (e.turb) {
      const k = e.kind;
      if (e.turb === 'warn') firstTip(k);
      if (e.turb === 'warn') showTurb(k, k === 'r' ? '⚠️ ¡TURBULENCIA FUERTE!' : '⚠️ Turbulencia', k === 'r' ? 'Cuida tus platos' : 'Abróchense los cinturones', true);
      if (e.turb === 'start') { showTurb(k, k === 'r' ? '⚠️ ¡TURBULENCIA FUERTE!' : '⚠️ Turbulencia', 'Los pasajeros se desesperan ' + (k === 'r' ? 'el doble' : 'más rápido'), 0); setPose('att_worried', 1500); }
      if (e.turb === 'drop') { const pe = galley.querySelectorAll('.plate')[e.i]; if (pe) { pe.classList.remove('drop'); void pe.offsetWidth; pe.classList.add('drop'); } }
      if (e.turb === 'end') { hideTurb(); if (e.ok) { toast('¡Buen manejo! +' + e.bonus + ' monedas', 1600); floater('+' + e.bonus, 888, 420); Sfx.play('coin'); setPose('att_cheer', 900); } else toast('Ya pasó la turbulencia', 1100); }
      render(true);
    }
    if (e.msg) { toast(e.msg, 1200); if (/molest/.test(e.msg)) setPose('att_worried', 1200); }
    if (e.serve) {
      render(true); setPose('att_cheer', 800);
      if (e.o.aisle === Kitchen.state.aisle) { const b = SEATS[e.o.idx]; floater('+' + e.gain, b.cx - 60, b.floor - b.w * 1.3); }
      else floater('+' + e.gain, 300, 760);
      Sfx.play('coin');
      if (e.vip) toast('¡Pasajero VIP! Pago doble', 1400);
      else if (e.combo >= 2) { const c = $('#combo'); c.textContent = '¡Combo x' + e.combo + '!'; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); }
    }
  });
})();

/* ==== js/main.js ==== */
/* Arranque */
window.addEventListener('DOMContentLoaded', () => {
  Sfx.set(Player.s.sound); Music.set(Player.s.sound);
  document.addEventListener("visibilitychange", () => document.hidden ? Music.pause() : Music.resume());
  UI.fit();
  /* iPhone (app desde el ícono): al girar, a veces el tamaño nuevo llega tarde o sin aviso.
     Se vuelve a medir en varios momentos para que el juego siempre llene la pantalla. */
  const refit = () => { UI.fit(); [80, 250, 600, 1200].forEach(t => setTimeout(UI.fit, t)); };
  addEventListener('resize', refit); addEventListener('orientationchange', refit); addEventListener('pageshow', refit);
  if (window.visualViewport) visualViewport.addEventListener('resize', refit);
  /* al cerrar el teclado del iPhone la pantalla se quedaba chica o recorrida: se reacomoda */
  document.addEventListener('focusout', () => { [60, 350, 800].forEach(t => setTimeout(() => { window.scrollTo(0, 0); refit(); }, t)); });
  if (window.ResizeObserver) new ResizeObserver(() => UI.fit()).observe(document.documentElement);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refit(); });
  setInterval(() => { const W = document.getElementById('stage').getBoundingClientRect(); if (Math.abs(W.width - innerWidth) > 4 && Math.abs(W.height - innerHeight) > 4) UI.fit(); }, 1000);
  document.getElementById('set-sound').textContent = 'Sonido: ' + (Player.s.sound ? 'Sí' : 'No');
  UI.go('menu');
  if (document.fonts) document.fonts.ready.then(() => UI.fitAll());
});

(function(){var v=document.getElementById('app-ver');if(v)v.textContent='2.6.3';})();
