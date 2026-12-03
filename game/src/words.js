// words.js — Rhyme Rush's word bank.
//
// Every family is a set of everyday English words that rhyme with each other
// (same ending sound). The game only accepts words from this bank, so every
// rhyme a player can type is a real word and every rhyme the game asks for
// exists. 18 families, 224 words. No proper nouns, no plurals, no rare words.

(function (global) {
  'use strict';

  // Each family: the ending the player sees, and the words that rhyme on it.
  var RHYME_FAMILIES = [
    { ending: '-IGHT', words: ['light', 'night', 'bright', 'flight', 'right', 'sight', 'tight', 'might', 'kite', 'bite', 'white', 'quite', 'height', 'fight', 'slight', 'delight', 'fright', 'knight', 'write', 'blight'] },
    { ending: '-AY', words: ['day', 'play', 'stay', 'way', 'say', 'may', 'gray', 'tray', 'clay', 'spray', 'sway', 'bay', 'hay', 'lay', 'pray', 'today', 'away', 'delay', 'relay', 'display', 'subway', 'okay'] },
    { ending: '-OCK', words: ['rock', 'sock', 'clock', 'block', 'lock', 'knock', 'stock', 'shock', 'flock', 'crock', 'dock', 'mock'] },
    { ending: '-AIN', words: ['rain', 'train', 'brain', 'pain', 'gain', 'main', 'plain', 'chain', 'again', 'stain', 'grain', 'vain', 'drain', 'explain', 'remain'] },
    { ending: '-EAM', words: ['dream', 'team', 'steam', 'cream', 'beam', 'stream', 'scream', 'gleam', 'seam', 'scheme', 'theme'] },
    { ending: '-ORE', words: ['more', 'store', 'core', 'shore', 'bore', 'wore', 'sore', 'door', 'floor', 'before', 'explore', 'adore', 'snore'] },
    { ending: '-ALL', words: ['ball', 'call', 'fall', 'tall', 'wall', 'small', 'hall', 'mall', 'stall', 'crawl', 'install', 'overall'] },
    { ending: '-ING', words: ['sing', 'ring', 'king', 'wing', 'spring', 'thing', 'bring', 'swing', 'sting', 'string', 'morning', 'feeling'] },
    { ending: '-IP', words: ['ship', 'trip', 'clip', 'flip', 'drip', 'grip', 'skip', 'slip', 'whip', 'chip', 'lip', 'tip', 'zip', 'dip'] },
    { ending: '-EST', words: ['best', 'test', 'rest', 'nest', 'west', 'chest', 'guest', 'least', 'feast', 'beast', 'east', 'pest'] },
    { ending: '-OO', words: ['moon', 'soon', 'noon', 'spoon', 'room', 'boom', 'zoom', 'bloom', 'groom', 'broom', 'doom'] },
    { ending: '-AR', words: ['car', 'star', 'far', 'bar', 'jar', 'scar', 'guitar', 'afar', 'bazaar', 'cigar'] },
    { ending: '-ELL', words: ['bell', 'tell', 'sell', 'well', 'fell', 'smell', 'shell', 'spell', 'yell', 'cell', 'dwell'] },
    { ending: '-OP', words: ['top', 'stop', 'hop', 'shop', 'drop', 'pop', 'cop', 'crop', 'flop', 'mop', 'chop'] },
    { ending: '-ASH', words: ['cash', 'dash', 'flash', 'crash', 'trash', 'splash', 'mash', 'rash', 'stash', 'bash'] },
    { ending: '-INK', words: ['think', 'pink', 'link', 'drink', 'sink', 'wink', 'blink', 'ink', 'shrink', 'brink'] },
    { ending: '-UMP', words: ['jump', 'bump', 'pump', 'dump', 'lump', 'stump', 'trump', 'plump', 'slump'] },
    { ending: '-OG', words: ['dog', 'fog', 'log', 'frog', 'jog', 'hog', 'bog', 'clog', 'smog'] }
  ];

  // word -> family index, for fast lookup. Built once at load.
  var WORD_TO_FAMILY = {};
  RHYME_FAMILIES.forEach(function (family, index) {
    family.words.forEach(function (word) {
      WORD_TO_FAMILY[word] = index;
    });
  });

  // Total words across all families (224).
  var WORD_COUNT = RHYME_FAMILIES.reduce(function (sum, family) {
    return sum + family.words.length;
  }, 0);

  global.RhymeRush = global.RhymeRush || {};
  global.RhymeRush.words = {
    families: RHYME_FAMILIES,
    wordToFamily: WORD_TO_FAMILY,
    count: WORD_COUNT
  };
})(window);
