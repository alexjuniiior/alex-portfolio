(function() {
  'use strict';
  var KEY = 'al-sound';
  var AC = window.AudioContext || window.webkitAudioContext;
  var toggle = document.querySelector('[data-sound-toggle]');
  var enabled = true;
  try { enabled = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  var ctx = null, out = null, noiseBuf = null, unlocked = false;
  var last = {};

  function setUi() {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    toggle.classList.toggle('is-on', enabled && unlocked);
  }

  function init() {
    if (ctx || !AC) return;
    ctx = new AC();
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    var tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 9000;
    out = ctx.createGain();
    out.gain.value = .9;
    out.connect(tone);
    tone.connect(comp);
    comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function unlock() {
    if (unlocked) return;
    init();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    unlocked = true;
    setUi();
  }

  function env(g, t, peak, a, dcy) {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + a + dcy);
  }

  function tone(type, f0, f1, peak, a, dcy, when) {
    var t = ctx.currentTime + (when || 0);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + a + dcy);
    env(g, t, peak, a, dcy);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + a + dcy + .05);
  }

  function noise(filter, f0, f1, q, peak, a, dcy, when) {
    var t = ctx.currentTime + (when || 0);
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = filter;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + a + dcy);
    env(g, t, peak, a, dcy);
    s.connect(f);
    f.connect(g);
    g.connect(out);
    s.start(t, Math.random() * .5);
    s.stop(t + a + dcy + .05);
  }

  function vary(f) { return f * (1 + (Math.random() - .5) * .06); }

  var NOTES = [659.25, 739.99, 880, 987.77, 1108.73];

  var SOUNDS = {
    hover: function() {
      tone('sine', vary(2400), vary(1900), .03, .002, .045);
      noise('highpass', 5000, 5000, .7, .012, .001, .012);
    },
    click: function() {
      tone('sine', vary(820), 520, .09, .002, .07);
      noise('bandpass', 2600, 1800, 1.2, .05, .001, .03);
    },
    open: function() {
      noise('bandpass', 380, 2600, 1.4, .07, .22, .45);
      tone('sine', 196, 247, .045, .05, .6);
    },
    close: function() {
      noise('bandpass', 2400, 360, 1.4, .06, .08, .42);
      tone('sine', 247, 185, .04, .02, .45);
    },
    card: function(i) {
      var f = NOTES[(i || 0) % NOTES.length];
      tone('sine', f, f, .028, .012, 1.1);
      tone('sine', f * 1.5, f * 1.5, .012, .02, .8, .035);
    },
    on: function() {
      tone('sine', 660, 660, .06, .004, .12);
      tone('sine', 990, 990, .06, .004, .18, .08);
    }
  };

  var GAP = { hover: 70, click: 60, card: 250 };

  function play(name, arg) {
    if (!enabled || !unlocked || !ctx || !SOUNDS[name]) return;
    if (document.hidden) return;
    var now = performance.now();
    if (GAP[name] && last[name] && now - last[name] < GAP[name]) return;
    last[name] = now;
    if (ctx.state === 'suspended') ctx.resume();
    SOUNDS[name](arg);
  }

  window.sfx = play;

  var HOVER = 'a, button, [data-sound-hover]';
  document.addEventListener('pointerover', function(e) {
    if (e.pointerType !== 'mouse') return;
    var el = e.target.closest && e.target.closest(HOVER);
    if (!el) return;
    var from = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(HOVER);
    if (from === el) return;
    play('hover');
  });

  ['pointerdown', 'keydown', 'touchend'].forEach(function(type) {
    document.addEventListener(type, unlock, { capture: true, passive: true });
  });

  document.addEventListener('click', function(e) {
    var el = e.target.closest && e.target.closest(HOVER);
    if (!el || el.hasAttribute('data-sound-toggle') || el.hasAttribute('data-about-open') || el.hasAttribute('data-about-close')) return;
    play('click');
  });

  if (toggle) {
    toggle.addEventListener('click', function() {
      if (!unlocked) {
        unlock();
        if (enabled) { play('on'); return; }
      }
      enabled = !enabled;
      try { localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch (e) {}
      setUi();
      if (enabled) play('on');
    });
  }

  document.addEventListener('visibilitychange', function() {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (enabled && unlocked) ctx.resume();
  });

  setUi();
})();
