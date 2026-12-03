// main.js — Rhyme Rush's wiring: buttons, keyboard, the one-second clock,
// the best score in localStorage, and the ?shot= screenshot scenes.

(function (global) {
  'use strict';

  var game = global.RhymeRush.game.createGame(onEvent);
  var render = global.RhymeRush.render.render;
  var sound = global.RhymeRush.sound;

  var BEST_KEY = 'rhyme-rush-best';
  var best = loadBest();
  var timerId = null;

  function loadBest() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(BEST_KEY) || 'null');
      if (saved && typeof saved.score === 'number') return saved;
    } catch (err) { /* fresh start when storage is unavailable */ }
    return { score: 0, chain: 0 };
  }

  function saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, JSON.stringify(best));
    } catch (err) { /* offline play without storage is fine */ }
  }

  function $(id) { return document.getElementById(id); }

  function draw() {
    render(game.getState(), best);
  }

  function onEvent(type, state) {
    if (type === 'correct') sound.correct();
    else if (type === 'wrong') sound.wrong();
    else if (type === 'lock') sound.lock();
    else if (type === 'family-complete') sound.family();
    else if (type === 'over') {
      stopClock();
      sound.over();
      if (state.score > best.score) best.score = state.score;
      if (state.bestChain > best.chain) best.chain = state.bestChain;
      saveBest();
    }
    draw();
  }

  function startClock() {
    stopClock();
    timerId = setInterval(function () { game.tick(); }, 1000);
  }

  function stopClock() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startRound() {
    game.startRound();
    $('answer').value = '';
    $('answer').focus();
    startClock();
    draw();
  }

  function submitAnswer() {
    var input = $('answer');
    if (game.submit(input.value)) input.value = '';
    else input.select();
    input.focus();
    draw();
  }

  function wire() {
    $('play-btn').addEventListener('click', startRound);
    $('again-btn').addEventListener('click', startRound);
    $('quit-btn').addEventListener('click', function () {
      stopClock();
      game.toStart();
      draw();
    });
    $('submit-btn').addEventListener('click', submitAnswer);
    $('hint-btn').addEventListener('click', function () {
      game.hint();
      $('answer').focus();
      draw();
    });
    $('mute-btn').addEventListener('click', function () {
      var muted = sound.toggleMute();
      $('mute-btn').textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
    });
    $('answer').addEventListener('keydown', function (event) {
      if (event.key === 'Enter') submitAnswer();
    });
    document.addEventListener('visibilitychange', function () {
      // Do not let the clock run while the tab is hidden.
      if (document.hidden) stopClock();
      else if (game.getState().screen === 'play') startClock();
    });
  }

  function boot() {
    wire();
    var params = new URLSearchParams(window.location.search);
    var shot = params.get('shot');
    if (shot) {
      // Screenshot scene: stageShot starts the round itself (seeded), plays
      // the real game forward, then sits still for the photograph.
      global.RhymeRush.shots.stageShot(shot, game, function () {
        draw();
        document.body.classList.add('shot-ready');
      });
      startClock();
      draw();
      return;
    }
    draw();
  }

  document.addEventListener('DOMContentLoaded', boot);
})(window);
