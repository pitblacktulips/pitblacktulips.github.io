// The plan link's trial page (in-trial.html): does a link's part after "#" survive each chat app, and does "Open in
// OhHey" work from inside it? The plan is made up. Nothing is saved or sent: the page talks to no server, and what
// arrives in the link is only ever written as text.
(function () {
  'use strict';

  var byId = function (id) {
    return document.getElementById(id);
  };
  // The longest a real plan link will be, with room for this page's own check.
  var LONGEST = 2000;
  var PLAN = { what: 'Coffee at the Corner Café', when: 'Thursday 14 January, 7pm' };
  var KINDS = {
    ask: 'Alex asked: are you free?',
    yes: 'Sam said yes',
    no: 'Sam can’t make it',
  };

  /** A short check on the text, so a changed letter is noticed as well as a cut-off end. */
  function check(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return (h >>> 0).toString(36);
  }

  /** kind.size.check.filler, only in characters a real link would use (base64url's). */
  function link(kind, size) {
    var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    var filler = '';
    for (var i = 0; i < size; i++) filler += letters[(i * 7 + (i >> 6)) % 64];
    // Not what came before the '#' in the address: a chat app may have added its own tracking there.
    return location.origin + location.pathname + '#' + [kind, size, check(filler), filler].join('.');
  }

  /** What arrived, or undefined if it isn't one of this page's links. */
  function read(hash) {
    if (hash.length < 2 || hash.length > LONGEST) return undefined;
    var parts = hash.slice(1).split('.');
    var size = Number(parts[1]);
    if (!Object.prototype.hasOwnProperty.call(KINDS, parts[0]) || !(size > 0 && size <= 1500)) return undefined;
    var filler = parts.slice(3).join('.');
    // Whole, even with something added on the end (a full stop, or a chat app's tracking).
    var whole = check(filler.slice(0, size)) === parts[2] && filler.length >= size;
    return { kind: parts[0], size: size, got: filler.length, whole: whole };
  }

  function say(text) {
    byId('said').textContent = text;
    byId('text').hidden = true;
    if (text) byId('said').scrollIntoView({ block: 'nearest' });
  }

  /** For browsers inside chat apps that can't share or copy: the text in a box, selected, and the old way tried. */
  function copyByHand(text, done) {
    var box = byId('text');
    say('Couldn’t copy. The text is selected below: copy it from there.');
    box.hidden = false;
    box.value = text;
    box.focus();
    box.setSelectionRange(0, text.length);
    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (e) {
      // Not allowed here: the box and its message are already on screen.
    }
    if (copied) say(done);
  }

  function copy(text, done) {
    var failed = function () {
      copyByHand(text, done);
    };
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(text).then(function () {
      say(done);
    }, failed);
  }

  function send(text) {
    say('');
    if (!navigator.share) return copy(text, 'Copied. Paste it into a chat.');
    navigator.share({ text: text }).catch(function (e) {
      // Closed without sending: their choice, nothing to say.
      if (e && e.name === 'AbortError') return;
      copy(text, 'Copied. Paste it into a chat.');
    });
  }

  function result(now) {
    if (now.whole && now.got > now.size)
      return 'The whole link arrived, with ' + (now.got - now.size) + ' extra characters added on the end.';
    if (now.whole) return 'The whole link arrived: ' + now.got + ' characters.';
    if (now.got < now.size) return 'Part of the link was lost: ' + now.got + ' of ' + now.size + ' characters arrived.';
    return 'The link was changed on the way: the characters aren’t the same.';
  }

  var now;
  function show() {
    now = read(location.hash);
    byId('arrived').hidden = !now;
    byId('nothing').hidden = location.hash.length > 1;
    say('');
    if (!now) {
      byId('title').textContent = 'Plan link trial';
      if (location.hash.length > 1) say('A link arrived, but this page couldn’t read it: ' + (location.hash.length - 1) + ' characters.');
      return;
    }
    byId('title').textContent = KINDS[now.kind];
    byId('what').textContent = PLAN.what;
    byId('when').textContent = PLAN.when;
    byId('result').textContent = result(now);
    byId('answers').hidden = now.kind !== 'ask';
  }

  document.addEventListener('click', function (e) {
    var button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.size) {
      send('Fancy coffee? This is a test, the plan is made up: ' + link('ask', Number(button.dataset.size)));
    } else if (button.dataset.reply && now) {
      send((button.dataset.reply === 'yes' ? 'Yes, I’m in! ' : 'Sorry, can’t make it. ') + link(button.dataset.reply, now.size));
    } else if (button.id === 'copy' && now) {
      copy(result(now) + ' Browser: ' + navigator.userAgent, 'Copied. Paste it into a message to whoever sent you this, with the name of the chat app.');
    }
  });
  window.addEventListener('hashchange', show);
  show();
})();
