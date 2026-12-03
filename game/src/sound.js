// sound.js — Rhyme Rush's sounds: tiny WebAudio blips, generated in code,
// no audio files. Created on the first user gesture, so browsers allow it.
// A mute button on screen silences everything.

(function (global) {
  'use strict';

  var ctx = null;
  var muted = false;

  function audio() {
    if (muted) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (err) {
      return null;
    }
  }

  // One short sine blip: frequency, start delay, length.
  function blip(freq, delay, length) {
    var ac = audio();
    if (!ac) return;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    var t = ac.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + length + 0.05);
  }

  var sound = {
    correct: function () { blip(660, 0, 0.12); blip(880, 0.09, 0.16); },
    wrong: function () { blip(160, 0, 0.22); },
    lock: function () { blip(523, 0, 0.1); blip(659, 0.08, 0.1); blip(784, 0.16, 0.18); },
    family: function () { blip(523, 0, 0.1); blip(784, 0.1, 0.2); },
    over: function () { blip(392, 0, 0.15); blip(311, 0.14, 0.15); blip(233, 0.28, 0.3); },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    isMuted: function () { return muted; }
  };

  global.RhymeRush.sound = sound;
})(window);
