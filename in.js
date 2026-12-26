// The page behind a plan link, sayohhey.com/in#… (docs/plans/plan-link.md). The plan is all after the "#": it's read
// here, on the phone, and never sent, saved or put into any web address but the reply link and ohhey://. Everything
// from a link is written with textContent, never as HTML.
//
// No build step, so this is plain JavaScript for phone browsers from about 2020 (nothing newer than iOS 14 has).
//
// PART 1 and PART 2 follow src/lib/logic/plan-link.ts, plan-link-format.ts and combining-marks.ts: change those first.
// tests/plan-link-page.test.mjs holds them to the same examples as the app.
(function (root) {
  'use strict';

  // ---- PART 1: the format's lists and numbers, copied exactly from plan-link-format.ts and combining-marks.ts ----
  // Every accent, vowel sign and other mark that sits on a letter (Unicode 17.0, general category M), as code points
  // in hex. Written out because the plan link's reader must accept the same text on every phone and on the web page,
  // whatever each one's own Unicode tables say (see initials.ts for Android differing). Frozen with the link's format.
  const RANGES = [
    '300-36f 483-489 591-5bd 5bf 5c1-5c2 5c4-5c5 5c7 610-61a 64b-65f 670 6d6-6dc 6df-6e4 6e7-6e8 6ea-6ed 711',
    '730-74a 7a6-7b0 7eb-7f3 7fd 816-819 81b-823 825-827 829-82d 859-85b 897-89f 8ca-8e1 8e3-903 93a-93c 93e-94f',
    '951-957 962-963 981-983 9bc 9be-9c4 9c7-9c8 9cb-9cd 9d7 9e2-9e3 9fe a01-a03 a3c a3e-a42 a47-a48 a4b-a4d a51',
    'a70-a71 a75 a81-a83 abc abe-ac5 ac7-ac9 acb-acd ae2-ae3 afa-aff b01-b03 b3c b3e-b44 b47-b48 b4b-b4d b55-b57',
    'b62-b63 b82 bbe-bc2 bc6-bc8 bca-bcd bd7 c00-c04 c3c c3e-c44 c46-c48 c4a-c4d c55-c56 c62-c63 c81-c83 cbc',
    'cbe-cc4 cc6-cc8 cca-ccd cd5-cd6 ce2-ce3 cf3 d00-d03 d3b-d3c d3e-d44 d46-d48 d4a-d4d d57 d62-d63 d81-d83 dca',
    'dcf-dd4 dd6 dd8-ddf df2-df3 e31 e34-e3a e47-e4e eb1 eb4-ebc ec8-ece f18-f19 f35 f37 f39 f3e-f3f f71-f84',
    'f86-f87 f8d-f97 f99-fbc fc6 102b-103e 1056-1059 105e-1060 1062-1064 1067-106d 1071-1074 1082-108d 108f',
    '109a-109d 135d-135f 1712-1715 1732-1734 1752-1753 1772-1773 17b4-17d3 17dd 180b-180d 180f 1885-1886 18a9',
    '1920-192b 1930-193b 1a17-1a1b 1a55-1a5e 1a60-1a7c 1a7f 1ab0-1add 1ae0-1aeb 1b00-1b04 1b34-1b44 1b6b-1b73',
    '1b80-1b82 1ba1-1bad 1be6-1bf3 1c24-1c37 1cd0-1cd2 1cd4-1ce8 1ced 1cf4 1cf7-1cf9 1dc0-1dff 20d0-20f0',
    '2cef-2cf1 2d7f 2de0-2dff 302a-302f 3099-309a a66f-a672 a674-a67d a69e-a69f a6f0-a6f1 a802 a806 a80b',
    'a823-a827 a82c a880-a881 a8b4-a8c5 a8e0-a8f1 a8ff a926-a92d a947-a953 a980-a983 a9b3-a9c0 a9e5 aa29-aa36',
    'aa43 aa4c-aa4d aa7b-aa7d aab0 aab2-aab4 aab7-aab8 aabe-aabf aac1 aaeb-aaef aaf5-aaf6 abe3-abea abec-abed',
    'fb1e fe00-fe0f fe20-fe2f 101fd 102e0 10376-1037a 10a01-10a03 10a05-10a06 10a0c-10a0f 10a38-10a3a 10a3f',
    '10ae5-10ae6 10d24-10d27 10d69-10d6d 10eab-10eac 10efa-10eff 10f46-10f50 10f82-10f85 11000-11002 11038-11046',
    '11070 11073-11074 1107f-11082 110b0-110ba 110c2 11100-11102 11127-11134 11145-11146 11173 11180-11182',
    '111b3-111c0 111c9-111cc 111ce-111cf 1122c-11237 1123e 11241 112df-112ea 11300-11303 1133b-1133c 1133e-11344',
    '11347-11348 1134b-1134d 11357 11362-11363 11366-1136c 11370-11374 113b8-113c0 113c2 113c5 113c7-113ca',
    '113cc-113d0 113d2 113e1-113e2 11435-11446 1145e 114b0-114c3 115af-115b5 115b8-115c0 115dc-115dd 11630-11640',
    '116ab-116b7 1171d-1172b 1182c-1183a 11930-11935 11937-11938 1193b-1193e 11940 11942-11943 119d1-119d7',
    '119da-119e0 119e4 11a01-11a0a 11a33-11a39 11a3b-11a3e 11a47 11a51-11a5b 11a8a-11a99 11b60-11b67 11c2f-11c36',
    '11c38-11c3f 11c92-11ca7 11ca9-11cb6 11d31-11d36 11d3a 11d3c-11d3d 11d3f-11d45 11d47 11d8a-11d8e 11d90-11d91',
    '11d93-11d97 11ef3-11ef6 11f00-11f01 11f03 11f34-11f3a 11f3e-11f42 11f5a 13440 13447-13455 1611e-1612f',
    '16af0-16af4 16b30-16b36 16f4f 16f51-16f87 16f8f-16f92 16fe4 16ff0-16ff1 1bc9d-1bc9e 1cf00-1cf2d 1cf30-1cf46',
    '1d165-1d169 1d16d-1d172 1d17b-1d182 1d185-1d18b 1d1aa-1d1ad 1d242-1d244 1da00-1da36 1da3b-1da6c 1da75 1da84',
    '1da9b-1da9f 1daa1-1daaf 1e000-1e006 1e008-1e018 1e01b-1e021 1e023-1e024 1e026-1e02a 1e08f 1e130-1e136 1e2ae',
    '1e2ec-1e2ef 1e4ec-1e4ef 1e5ee-1e5ef 1e6e3 1e6e6 1e6ee-1e6ef 1e6f5 1e8d0-1e8d6 1e944-1e94a e0100-e01ef',
  ];

  /** The same as the inside of a character class in a regular expression with the "u" flag. */
  const COMBINING_MARKS = RANGES.join(' ')
    .split(' ')
    .map((range) =>
      range
        .split('-')
        .map((hex) => `\\u{${hex}}`)
        .join('-'),
    )
    .join('');

  /** The most accents and the like stacked on one letter. */
  const MOST_MARKS = 12;
  /**
   * The most characters after the "#", which the phone trial carried. The longest ask within the limits below is 1,145,
   * which leaves over 300 for a later OhHey's section.
   */
  const PLAN_LINK_MAX = 1500;
  /** In bytes of UTF-8: the title and first name have room for 120 and 40 characters of any kind. */
  const MOST = { title: 360, from: 120 };
  /**
   * A first name's limit counted as Where's is, as well as its bytes: a name comes from whoever made the link, and is
   * shown large at the top, so it mustn't have room for a paragraph.
   */
  const MOST_FROM = 40;
  /**
   * The Where box's own limit, counted as the box counts (an emoji is two), so what can be typed can be sent. A longer
   * place (from a calendar) is refused: whoever's sending must shorten it.
   */
  const MOST_WHERE = 120;
  /** A plan's longest length in minutes, one short of a day (see Plan.lasts). */
  const MOST_MINUTES = 24 * 60 - 1;
  /** The most days of an all-day plan: the app's own limit (MAX_PLAN_DAYS) when the format was made. */
  const MOST_DAYS = 14;
  /** Every offset from UTC, in minutes, that a place has. Any other is sent as not given. */
  const OFFSETS = [
    -720, -660, -600, -570, -540, -480, -420, -360, -300, -240, -210, -180, -150, -120, -60, 0, 60, 120, 180, 210, 240,
    270, 300, 330, 345, 360, 390, 420, 480, 525, 540, 570, 600, 630, 660, 720, 765, 780, 825, 840,
  ];
  const NO_OFFSET = 255;

  /**
   * Spaces and line breaks of every sort, and the letters that draw as blank (Braille's empty cell, Hangul's fillers),
   * which would otherwise push words out of sight. (Not U+FEFF, which shows nothing: it's left out.)
   */
  const SPACES =
    /[\t-\r\u0020\u0085\u00a0\u115f\u1160\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u2800\u3000\u3164\uffa0]/g;
  /** Characters that have no place in a line of words: controls, and marks that turn the text's direction around. */
  const UNSEEN = /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u206f\ufeff\ufff9-\ufffb]/g;
  /** Tag characters show nothing: kept only where they spell a flag (after 🏴, ending with the closing tag). */
  const TAGS = /(\u{1F3F4}[\u{E0020}-\u{E007E}]+\u{E007F})|[\u{E0000}-\u{E007F}]/gu;
  /** Characters that by themselves show nothing: blanks, joiners, selectors and accents with no letter. */
  const BLANK = new RegExp(
    `[ ${COMBINING_MARKS}\\u00ad\\u115f\\u1160\\u17b4\\u17b5\\u180b-\\u180f\\u200b-\\u200d\\u2060-\\u2065\\u2800\\u3164\\uffa0\\ufff0-\\ufff8\\u{1d173}-\\u{1d17a}\\u{e0000}-\\u{e0fff}]`,
    'gu',
  );
  /**
   * More stacked on one spot than any writing needs. The characters that show nothing count too: accents either side of
   * one still pile up.
   */
  const TOWER = new RegExp(
    `[${COMBINING_MARKS}\\u00ad\\u180e\\u200b-\\u200d\\u2060-\\u2065\\ufff0-\\ufff8\\u{1d173}-\\u{1d17a}]{${MOST_MARKS + 1}}`,
    'u',
  );

  // Not what a link may hold, but what's shown of it: the app and the page follow the same rule for the asker's name.

  /**
   * What a name hasn't got: a digit, : / or @, an address (two letters, a dot, two Latin ones: initials such as "J.R."
   * are fine), or "OhHey". (A letter here is anything but punctuation, a symbol or a space: the phone's Unicode tables
   * aren't asked.)
   */
  const NOT_A_NAME =
    /[0-9\u0660-\u0669\u06f0-\u06f9:/@]|[^\u0000-\u0040\u005b-\u0060\u007b-\u00bf\u2000-\u2bff]{2}\.[a-z]{2}|ohhey/i;
  /** Left out before looking, so that nothing unseen can split what's looked for. */
  const UNDER_A_NAME = new RegExp(
    `[${COMBINING_MARKS}\\u00ad\\u180e\\u200b-\\u200d\\u2060-\\u2065\\ufff0-\\ufff8\\u{1d173}-\\u{1d17a}]`,
    'gu',
  );

  /**
   * The asker's name as it's shown, inside marks that keep a right-to-left one from turning the words round it; or
   * nothing if none was given or it could pass for a notice, a number or an address (then say "a friend").
   */
  function shownName(from) {
    // NFKC: full-width and other look-alike forms are read as the plain ones.
    if (!from || NOT_A_NAME.test(from.normalize('NFKC').replace(UNDER_A_NAME, ''))) return undefined;
    return `\u2068${from}\u2069`;
  }

  /**
   * Words as they go into a link: one line with single spaces, unseen characters left out, and nothing at all if
   * nothing would show. Unseen ones go before spaces are joined, so doing it twice changes nothing.
   */
  function tidy(words) {
    const out = words
      .replace(SPACES, ' ')
      .replace(UNSEEN, '')
      .replace(TAGS, '$1')
      .replace(/ +/g, ' ')
      .replace(/^ | $/g, '');
    return out.replace(BLANK, '') ? out : '';
  }

  // The plan link's fixed table for squeezing words (a static Huffman code, with a few common pieces of words): frozen with
  // the format, and the web page needs the same. Made from made-up plan titles, places, addresses and first names, in
  // English and accented Latin letters.
  //
  // The symbols: 0 to 255 are the bytes of UTF-8, 256 is "end of these words", and 257 on are FRAGMENTS in order. Words
  // are cut into symbols from the left: the longest fragment that starts there, else the byte.

  /** Frozen, in this order. */
  const FRAGMENTS = [
    ', ',
    '’s ',
    'The ',
    'the ',
    ' and ',
    ' at ',
    ' the ',
    ' Street',
    ' Road',
    ' Lane',
    ' Park',
    ' Station',
    ' Square',
    'London',
    'Coffee',
    'Dinner',
    'Lunch',
    'Drinks',
    'birthday',
    ' night',
    'ing ',
    'er ',
    ' St',
    'Café',
  ];

  // One hex digit for each symbol: how many bits its code has (1 to f); 0 is a byte that's never in a plan's words
  // (controls, and bytes UTF-8 never has). The codes follow from the lengths the usual way ("canonical"): take the symbols
  // by length, then by number, and count upwards from nought, adding a nought bit to the end each time the length grows.
  const CODE_LENGTHS = [
    '00000000000000000000000000000000',
    '5ddddddbdddddadd9889999aaaddddda',
    'd76688877988768879768a98a8addddd',
    'd476647664a656447a455577969dddd0',
    '8dddddddddddddddddddddddd8dddddb',
    'dadbaddaa8bbd9bddadaddadbddb9ddd',
    '00f6fcffffffffffffffffffffffffff',
    'ff8ffffffffffffffffff00000000000',
    '5798aa999999aa9999aa9a9a9',
  ].join('');

  /** Each symbol's code as noughts and ones ('' for a byte that has none), made from the lengths above. */
  const CODES = (() => {
    const codes = Array(CODE_LENGTHS.length).fill('');
    for (let length = 1, code = 0; length <= 15; length++, code *= 2)
      for (let symbol = 0; symbol < CODE_LENGTHS.length; symbol++)
        if (parseInt(CODE_LENGTHS[symbol], 16) === length) codes[symbol] = (code++).toString(2).padStart(length, '0');
    return codes;
  })();

  // ---- PART 2: the reader and writer (the layout is at the top of plan-link.ts) ----
  const VERSION = 1;
  const END = 'z';
  const EXTRA = 0xf0;
  const FIRST_MINUTE = Date.UTC(2026, 0, 1) / 60000;
  const MINUTES = 256 ** 3;
  const LAST_DAY = Math.floor(MINUTES / (24 * 60));
  const ASK_PLAIN = 0;
  const ASK_SQUEEZED = 1;
  const ANSWERS = { yes: 2, no: 3, other: 4 };
  const ID = /^[A-Za-z0-9_-]{6}$/;
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const DAY = 24 * 60 * 60 * 1000;

  const refuse = (reason) => ({ ok: false, reason });
  const bytesOf = (words) => Array.from(new TextEncoder().encode(words));
  // (ignoreBOM: kept, so that it's refused by not being written back the same.)
  const textOf = (bytes) => new TextDecoder('utf-8', { ignoreBOM: true }).decode(Uint8Array.from(bytes));

  // Calendar days, "2027-01-14", counted in UTC so that no clock change comes into it.
  const dayText = (ms) => new Date(ms).toISOString().slice(0, 10);
  const dayParts = (day) => day.split('-').map(Number);
  const dayMs = (day) => {
    const p = dayParts(day);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  };
  const realDay = (value) =>
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    dayParts(value)[0] >= 1970 &&
    dayParts(value)[0] <= 9000 &&
    dayText(dayMs(value)) === value;
  const dayAfter = (day, n) => dayText(dayMs(day) + n * DAY);
  const daysBetween = (from, to) => Math.round((dayMs(to) - dayMs(from)) / DAY);
  const DAY_ZERO = '2026-01-01';

  function toText(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const chunk = bytes.slice(i, i + 3);
      const n = (chunk[0] << 16) | ((chunk[1] || 0) << 8) | (chunk[2] || 0);
      for (let j = 0; j <= chunk.length; j++) out += LETTERS[(n >> (18 - 6 * j)) & 63];
    }
    return out;
  }

  function toBytes(text) {
    if (text.length % 4 === 1) return undefined;
    const out = [];
    let held = 0;
    let bits = 0;
    for (const letter of text) {
      const value = LETTERS.indexOf(letter);
      if (value < 0) return undefined;
      held = (held << 6) | value;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        out.push((held >> bits) & 255);
        held &= (1 << bits) - 1;
      }
    }
    return held === 0 ? out : undefined;
  }

  function crc16(bytes) {
    let crc = 0xffff;
    for (const byte of bytes) {
      crc ^= byte << 8;
      for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
    }
    return crc;
  }

  const number = (value, size) =>
    Array.from({ length: size }, (_, i) => Math.floor(value / 256 ** (size - 1 - i)) % 256);
  const shortNumber = (value) => (value < 128 ? [value] : [128 | (value & 127), value >> 7]);

  function packWords(words, most) {
    if (/[\ud800-\udfff]/u.test(words) || TOWER.test(words)) return 'bad-contents';
    const bytes = bytesOf(words);
    return bytes.length > most ? 'too-long' : bytes;
  }

  const END_OF_WORDS = 256;
  const PIECES = FRAGMENTS.map(bytesOf);
  const SYMBOLS = new Map();
  CODES.forEach((code, symbol) => {
    if (code) SYMBOLS.set(code, symbol);
  });

  function cut(words) {
    const out = [];
    for (let at = 0; at < words.length;) {
      let symbol = words[at];
      let size = 1;
      PIECES.forEach((piece, i) => {
        if (piece.length > size && piece.every((byte, j) => words[at + j] === byte)) {
          symbol = END_OF_WORDS + 1 + i;
          size = piece.length;
        }
      });
      out.push(symbol);
      at += size;
    }
    return out;
  }

  function squeeze(lots) {
    const out = [];
    let held = 0;
    let bits = 0;
    for (const lot of lots)
      for (const symbol of cut(lot).concat(END_OF_WORDS)) {
        const code = CODES[symbol];
        if (!code) return undefined;
        for (const bit of code) {
          held = held * 2 + Number(bit);
          if (++bits === 8) {
            out.push(held);
            held = 0;
            bits = 0;
          }
        }
      }
    if (bits) out.push((held << (8 - bits)) & 255);
    return out;
  }

  const head = (kind, allDay) => (VERSION << 4) | (kind << 1) | (allDay ? 1 : 0);

  function packTime(time) {
    if (time.allDay) {
      const from = time.days.from;
      const to = time.days.to;
      if (!realDay(from) || !realDay(to)) return undefined;
      const first = daysBetween(DAY_ZERO, from);
      const count = daysBetween(from, to) + 1;
      if (first < 0 || count < 1 || count > MOST_DAYS || first + count - 1 > LAST_DAY) return undefined;
      return number(first, 2).concat(count);
    }
    const minute = Math.floor(new Date(time.at).getTime() / 60000) - FIRST_MINUTE;
    if (!(minute >= 0 && minute < MINUTES)) return undefined;
    const offset = time.offset;
    return number(minute, 3).concat(offset !== undefined && OFFSETS.includes(offset) ? offset / 15 + 48 : NO_OFFSET);
  }

  function writeBody(message) {
    const id = ID.test(message.id) ? toBytes(message.id) : undefined;
    const time = packTime(message.time);
    if (!id || !time) return 'bad-contents';
    const allDay = message.time.allDay;
    if (message.kind === 'reply') return [head(ANSWERS[message.answer], allDay)].concat(id, time);
    let length = [];
    if (!allDay) {
      const lasts = message.lasts || 0;
      if (!Number.isInteger(lasts) || lasts < 0 || lasts > MOST_MINUTES) return 'bad-contents';
      length = shortNumber(lasts);
    }
    const title = tidy(message.title);
    if (!title) return 'bad-contents';
    const where = tidy(message.where || '');
    const from = tidy(message.from || '');
    if (where.length > MOST_WHERE || from.length > MOST_FROM) return 'too-long';
    const lots = [];
    for (const pair of [
      [title, MOST.title],
      [where, MOST_WHERE * 3],
      [from, MOST.from],
    ]) {
      const packed = packWords(pair[0], pair[1]);
      if (typeof packed === 'string') return packed;
      lots.push(packed);
    }
    const plain = [].concat(...lots.map((lot) => shortNumber(lot.length).concat(lot)));
    const squeezed = squeeze(lots);
    const shorter = squeezed && squeezed.length < plain.length;
    return [head(shorter ? ASK_SQUEEZED : ASK_PLAIN, allDay)].concat(id, time, length, shorter ? squeezed : plain);
  }

  function pack(message) {
    const bytes = writeBody(message);
    if (typeof bytes === 'string') return refuse(bytes);
    const packed = toText(bytes.concat(number(crc16(bytes), 2))) + END;
    if (packed.length > PLAN_LINK_MAX) return refuse('too-long');
    return unpack(packed).ok ? { ok: true, packed } : refuse('bad-contents');
  }

  /** Why a read stopped part-way. */
  const stop = (reason) => ({ stopped: reason });

  function reader(bytes) {
    let at = 0;
    const take = (size) => {
      if (at + size > bytes.length) throw stop('damaged');
      at += size;
      return bytes.slice(at - size, at);
    };
    const whole = (size) => take(size).reduce((n, byte) => n * 256 + byte, 0);
    const short = () => {
      const low = whole(1);
      if (low < 128) return low;
      const high = whole(1);
      if (!high || high >= 128) throw stop('bad-contents');
      return (low & 127) + high * 128;
    };
    return { take, whole, short, position: () => at, done: () => at === bytes.length };
  }

  const MOST_BYTES = [MOST.title, MOST_WHERE * 3, MOST.from];

  function readLots(read, squeezed) {
    let byte = 0;
    let bits = 0;
    return MOST_BYTES.map((most) => {
      if (!squeezed) {
        const length = read.short();
        if (length > most) throw stop('bad-contents');
        return read.take(length);
      }
      const lot = [];
      for (;;) {
        let code = '';
        let symbol;
        while (symbol === undefined) {
          if (!bits) {
            byte = read.whole(1);
            bits = 8;
          }
          code += (byte >> --bits) & 1;
          if (code.length > 15) throw stop('bad-contents');
          symbol = SYMBOLS.get(code);
        }
        if (symbol === END_OF_WORDS) return lot;
        lot.push(...(symbol < END_OF_WORDS ? [symbol] : PIECES[symbol - END_OF_WORDS - 1]));
        if (lot.length > most) throw stop('bad-contents');
      }
    });
  }

  function readTime(read, allDay) {
    if (allDay) {
      const from = dayAfter(DAY_ZERO, read.whole(2));
      const count = read.whole(1);
      if (count < 1 || count > MOST_DAYS) throw stop('bad-contents');
      return { allDay: true, days: { from, to: dayAfter(from, count - 1) } };
    }
    const at = new Date((FIRST_MINUTE + read.whole(3)) * 60000).toISOString();
    const offset = read.whole(1);
    return offset === NO_OFFSET ? { allDay: false, at } : { allDay: false, at, offset: (offset - 48) * 15 };
  }

  function readBody(body) {
    const read = reader(body);
    const first = read.whole(1);
    const kind = (first >> 1) & 7;
    const allDay = (first & 1) === 1;
    const answer = ['yes', 'no', 'other'].find((a) => ANSWERS[a] === kind);
    if (kind !== ASK_PLAIN && kind !== ASK_SQUEEZED && !answer) throw stop('unknown-version');
    const id = toText(read.take(4));
    const time = readTime(read, allDay);
    let message;
    if (answer) message = { kind: 'reply', id, answer, time };
    else {
      const lasts = allDay ? 0 : read.short();
      const words = readLots(read, kind === ASK_SQUEEZED).map(textOf);
      message = { kind: 'ask', id, title: words[0], time };
      if (words[1]) message.where = words[1];
      if (words[2]) message.from = words[2];
      if (lasts) message.lasts = lasts;
    }
    const end = read.position();
    if (!read.done()) {
      const marker = read.whole(1);
      const length = read.whole(2);
      if (marker !== EXTRA || !length) throw stop('damaged');
      const section = reader(read.take(length));
      while (!section.done()) {
        section.take(1);
        section.take(section.whole(2));
      }
      if (!read.done()) throw stop('damaged');
    }
    const again = writeBody(message);
    if (typeof again === 'string' || again.length !== end || again.some((byte, i) => byte !== body[i]))
      throw stop('bad-contents');
    return message;
  }

  /** Reads what came after the "#" (with or without the "#" itself). Never throws. */
  function unpack(text) {
    if (typeof text !== 'string') return refuse('empty');
    const packed = text.startsWith('#') ? text.slice(1) : text;
    if (!packed) return refuse('empty');
    if (packed.length > PLAN_LINK_MAX) return refuse('too-long');
    if (!/^[A-Za-z0-9_-]+$/.test(packed)) return refuse('bad-text');
    const bytes = packed.endsWith(END) ? toBytes(packed.slice(0, -END.length)) : undefined;
    if (!bytes || bytes.length < 3) return refuse('damaged');
    const body = bytes.slice(0, -2);
    if (crc16(body) !== bytes[bytes.length - 2] * 256 + bytes[bytes.length - 1]) return refuse('damaged');
    if (body[0] >> 4 !== VERSION) return refuse('unknown-version');
    try {
      return { ok: true, message: readBody(body) };
    } catch (e) {
      return refuse((e && e.stopped) || 'bad-contents');
    }
  }

  root.OhHeyPlanLink = {
    pack,
    unpack,
    // For the test that compares these with the app's.
    format: {
      longest: PLAN_LINK_MAX,
      mostTitleBytes: MOST.title,
      mostFromBytes: MOST.from,
      mostFromCharacters: MOST_FROM,
      mostWhereCharacters: MOST_WHERE,
      mostMinutes: MOST_MINUTES,
      mostDays: MOST_DAYS,
      mostMarks: MOST_MARKS,
      offsets: OFFSETS,
      noOffset: NO_OFFSET,
      pieces: FRAGMENTS,
      codeLengths: CODE_LENGTHS,
      spaces: SPACES.source,
      unseen: UNSEEN.source,
      tags: TAGS.source,
      blank: BLANK.source.replace(COMBINING_MARKS, '{marks}'),
      combiningMarks: COMBINING_MARKS,
      tower: TOWER.source.replace(COMBINING_MARKS, '{marks}'),
      notAName: NOT_A_NAME.source,
      underAName: UNDER_A_NAME.source.replace(COMBINING_MARKS, '{marks}'),
    },
  };

  if (!root.document) return;

  // ---- PART 3: words ----
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  /** "7pm", "12:30pm". */
  const clock = (h, m) => `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}`;
  /** "Friday 15 January", with the year when it isn't this one. */
  const dateWords = (d) =>
    `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}` +
    (d.getFullYear() !== new Date().getFullYear() ? ` ${d.getFullYear()}` : '');
  /** A calendar day as this phone's midnight. */
  const localDay = (day) => {
    const p = dayParts(day);
    return new Date(p[0], p[1] - 1, p[2]);
  };
  const daysWords = (days) =>
    days.from === days.to
      ? dateWords(localDay(days.from))
      : `${dateWords(localDay(days.from))} to ${dateWords(localDay(days.to))}`;
  const whenWords = (time, joint) => {
    if (time.allDay) return daysWords(time.days) + (joint === ', ' ? ', all day' : '');
    const at = new Date(time.at);
    return `${dateWords(at)}${joint}${clock(at.getHours(), at.getMinutes())}`;
  };
  /** The day and time where the link was written, if their clocks differ from this phone's then. */
  function theirTime(time) {
    if (time.allDay || time.offset === undefined) return '';
    const at = new Date(time.at);
    if (time.offset === -at.getTimezoneOffset()) return '';
    const theirs = new Date(at.getTime() + time.offset * 60000);
    return `For them it’s ${WEEKDAYS[theirs.getUTCDay()]}, ${clock(theirs.getUTCHours(), theirs.getUTCMinutes())}.`;
  }
  const lastsWords = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    const hours = h ? `${h} hour${h > 1 ? 's' : ''}` : '';
    const mins = m ? `${m} minute${m > 1 ? 's' : ''}` : '';
    return `For about ${[hours, mins].filter(Boolean).join(' ')}.`;
  };
  const isPast = (time, lasts) =>
    time.allDay
      ? localDay(dayAfter(time.days.to, 1)).getTime() <= Date.now()
      : new Date(time.at).getTime() + (lasts || 0) * 60000 < Date.now();

  const AGAIN = 'Ask your friend to send it again, then tap the new one.';
  const PROBLEMS = {
    empty: ['There’s no plan in this link', AGAIN],
    'too-long': ['This link is too long', `Something may have been added to it. ${AGAIN}`],
    'bad-text': ['This link didn’t arrive whole', `Part of it may be missing, or something was added to it. ${AGAIN}`],
    damaged: ['This link didn’t arrive whole', `Part of it may be missing, or something was added to it. ${AGAIN}`],
    'unknown-version': [
      'This link needs a newer version',
      'If you have OhHey, update it and try the button below. If not, reload this page later, or ask your friend to tell you the plan in a message.',
    ],
    'bad-contents': ['This link can’t be read', `Something in it isn’t right. ${AGAIN}`],
  };

  // ---- PART 4: the page ----
  const document = root.document;
  const byId = (id) => document.getElementById(id);
  const put = (id, words) => {
    byId(id).textContent = words || '';
  };
  const answerButtons = Array.from(document.querySelectorAll('[data-answer]'));

  let ask; // the ask on screen, if that's what the link is
  let written; // the reply link made for it
  let turn = 0; // goes up with each new message, so a slow share or copy can't speak for an older one

  const friend = () => shownName(ask.from) || 'your friend';
  let submitted; // the day and time "Write my reply" was last pressed with
  let picked = false; // whether the "another time" boxes have been filled for this ask
  let sharing; // the turn whose share sheet is open

  function press(answer) {
    byId('ask').setAttribute('data-said', answer);
    for (const button of answerButtons)
      button.setAttribute('aria-pressed', String(button.getAttribute('data-answer') === answer));
  }

  function clearAnswer() {
    turn++;
    written = undefined;
    byId('answer').hidden = true;
    put('said', '');
    byId('by-hand').hidden = true;
  }

  function show() {
    const hash = root.location.hash.slice(1);
    const read = unpack(hash);
    byId('waiting').hidden = true;
    for (const id of ['problem', 'ask', 'reply']) byId(id).hidden = true;
    ask = undefined;
    picked = false;
    submitted = undefined;
    clearAnswer();
    press('');
    byId('other').hidden = true;
    put('other-error', '');

    if (!read.ok) {
      byId('problem').hidden = false;
      put('problem-title', PROBLEMS[read.reason][0]);
      put('problem-text', PROBLEMS[read.reason][1]);
      byId('problem-open').hidden = read.reason !== 'unknown-version';
      if (read.reason === 'unknown-version') byId('problem-open').href = `ohhey://in#${hash}`;
      return 'problem-title';
    }
    const message = read.message;
    if (message.kind === 'reply') {
      byId('reply').hidden = false;
      const said = {
        yes: 'Your friend is in',
        no: 'Your friend can’t make it',
        other: 'Your friend suggests another time',
      };
      put('reply-title', said[message.answer]);
      put(
        'reply-when',
        (message.answer === 'other' ? 'How about ' : 'For the plan on ') +
          whenWords(message.time, ', ') +
          (message.answer === 'other' ? '?' : ''),
      );
      // Only a suggested time was written on their phone: a yes or no carries the time that was asked.
      put('reply-theirs', message.answer === 'other' ? theirTime(message.time) : '');
      byId('reply-open').href = `ohhey://in#${hash}`;
      return 'reply-title';
    }
    ask = message;
    byId('ask').hidden = false;
    put('asker', `${shownName(ask.from) || 'A friend'} asked you`);
    put('how', `Choose an answer and we’ll write a message for you to send to ${friend()}. You don’t need the app.`);
    put('title', ask.title);
    const theirs = theirTime(ask.time);
    put('when', whenWords(ask.time, ', ') + (theirs ? ', your time' : ''));
    put('theirs', theirs);
    const starts = ask.time.allDay ? localDay(ask.time.days.from) : new Date(ask.time.at);
    put('tile-month', MONTHS[starts.getMonth()].slice(0, 3));
    put('tile-day', String(starts.getDate()));
    put('lasts', ask.lasts ? lastsWords(ask.lasts) : '');
    put('where', ask.where);
    byId('past').hidden = !isPast(ask.time, ask.lasts);
    byId('ask-open').href = `ohhey://in#${hash}`;
    return 'title';
  }

  /** Makes the reply link and the message to go with it. */
  function makeReply(answer, time, words, shifted) {
    const out = pack({ kind: 'reply', id: ask.id, answer, time });
    if (!out.ok) return false;
    clearAnswer();
    written = `https://sayohhey.com/in#${out.packed}`;
    press(answer);
    byId('answer').hidden = false;
    put('send-title', `Now send it to ${friend()}`);
    put('send-note', `${shownName(ask.from) || 'Your friend'} won’t know until you send this message.`);
    put('shifted', shifted);
    byId('message').value = words;
    put('link', written);
    const canShare = !!root.navigator.share;
    byId('share').hidden = !canShare;
    put('share', `Send to ${friend()}`);
    byId('copy').className = canShare ? 'btn second' : 'btn';
    byId('send-title').focus();
    return true;
  }

  function choose(answer) {
    put('other-error', '');
    if (answer === 'other') return openOther();
    byId('other').hidden = true;
    const words = answer === 'yes' ? `Yes, I’m in for “${ask.title}”!` : `Sorry, I can’t make “${ask.title}”.`;
    // A plan that was read can always be answered: the reply carries its own time back.
    makeReply(answer, ask.time, words, '');
  }

  const two = (n) => String(n).padStart(2, '0');
  const dayValue = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

  function openOther() {
    // Already open: leave the boxes, and any reply made from them, as they are.
    if (!byId('other').hidden) return byId('other-title').focus();
    clearAnswer();
    press('other');
    const allDay = ask.time.allDay;
    const asked = allDay ? localDay(ask.time.days.from) : new Date(ask.time.at);
    const day = byId('day');
    const time = byId('time');
    day.min = dayValue(new Date());
    if (!picked) {
      day.value = dayValue(asked.getTime() > Date.now() ? asked : new Date());
      time.value = allDay ? '' : `${two(asked.getHours())}:${two(asked.getMinutes())}`;
      picked = true;
    }
    // A browser with no picker of its own gives a plain box: say how to fill it in.
    put(
      'day-label',
      (allDay && ask.time.days.from !== ask.time.days.to ? 'First day' : 'Day') +
        (day.type === 'date' ? '' : ' (like 2027-01-31)'),
    );
    put('time-label', time.type === 'time' ? 'Time' : 'Time (like 19:30)');
    time.hidden = allDay;
    byId('time-label').hidden = allDay;
    let note = allDay ? 'Pick a day.' : 'Pick a day and time. Use your own time.';
    if (allDay && ask.time.days.from !== ask.time.days.to)
      note = `Pick the first day. It stays ${daysBetween(ask.time.days.from, ask.time.days.to) + 1} days long.`;
    put('other-note', note);
    byId('other').hidden = false;
    byId('other-title').focus();
  }

  function suggest() {
    const fail = (words) => {
      clearAnswer();
      put('other-error', words);
    };
    put('other-error', '');
    const day = byId('day').value.trim();
    const allDay = ask.time.allDay;
    const missing = allDay ? 'Pick a day first.' : 'Pick a day and a time first.';
    if (!day) return fail(missing);
    // (Only a browser with no picker of its own can give another shape.)
    if (!realDay(day)) return fail('Write the day like 2027-01-31.');
    const far = 'That’s too far ahead. Pick a nearer day.';
    if (allDay) {
      const from = ask.time.days.from;
      if (day < dayValue(new Date())) return fail('That day has passed. Pick a later one.');
      if (day === from) return fail('That’s the day they asked about. Pick another, or choose “Yes, I’m in”.');
      const days = { from: day, to: dayAfter(day, daysBetween(from, ask.time.days.to)) };
      const words = `Could we do “${ask.title}” another time? How about ${daysWords(days)}?`;
      if (!makeReply('other', { allDay: true, days }, words, '')) fail(far);
      return;
    }
    const typed = byId('time').value.trim();
    if (!typed) return fail(missing);
    // The whole box, so that "7:30 pm" is never taken for half past seven in the morning. (A picker may add seconds.)
    const clockText = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(typed);
    if (!clockText || Number(clockText[1]) > 23 || Number(clockText[2]) > 59) return fail('Write the time like 19:30.');
    const h = Number(clockText[1]);
    const m = Number(clockText[2]);
    const p = dayParts(day);
    const at = new Date(p[0], p[1] - 1, p[2], h, m);
    if (at.getTime() < Date.now()) return fail('That time has passed. Pick a later one.');
    // By the clock as well as the moment: in an hour that comes twice, the time left as it was is the same time.
    const asked = new Date(ask.time.at);
    if (dayValue(asked) === day && asked.getHours() === h && asked.getMinutes() === m)
      return fail('That’s the time they asked about. Pick another, or choose “Yes, I’m in”.');
    const time = { allDay: false, at: at.toISOString() };
    const offset = -at.getTimezoneOffset();
    if (OFFSETS.includes(offset)) time.offset = offset;
    // A time the clocks jump over doesn't exist: the phone moves it on, and we say so.
    const shifted =
      at.getHours() !== h || at.getMinutes() !== m
        ? `The clocks change that day, so there’s no ${clock(h, m)}. Your reply says ${clock(at.getHours(), at.getMinutes())}.`
        : '';
    const words = `Could we do “${ask.title}” another time? How about ${whenWords(time, ' at ')}${
      theirTime(ask.time) ? ' (my time)' : ''
    }?`;
    if (!makeReply('other', time, words, shifted)) fail(far);
  }

  const fullMessage = () => {
    const words = byId('message').value.trim();
    return words ? `${words}\n${written}` : written;
  };

  const COPIED = () => `Copied. Now paste it to ${friend()} and send it.`;

  /** For browsers inside chat apps that can't copy: the message in a box, selected, and the old way tried. */
  function copyByHand(text) {
    const box = byId('by-hand');
    box.hidden = false;
    box.value = text;
    box.focus();
    box.setSelectionRange(0, text.length);
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      // Not allowed here: the words below say what to do, with the message already selected.
    }
    put('said', copied ? COPIED() : 'Couldn’t copy. The message is selected below: copy it from there.');
  }

  function copy() {
    if (!written) return;
    const mine = turn;
    const text = fullMessage();
    const still = () => mine === turn;
    put('said', '');
    byId('by-hand').hidden = true;
    const clipboard = root.navigator.clipboard;
    if (!clipboard || !clipboard.writeText) return copyByHand(text);
    clipboard.writeText(text).then(
      () => still() && put('said', COPIED()),
      () => still() && copyByHand(text),
    );
  }

  function share() {
    // The sheet is already open for this message: a second tap would only fail, and copy it behind the sheet.
    if (!written || sharing === turn) return;
    const mine = turn;
    sharing = mine;
    put('said', '');
    byId('by-hand').hidden = true;
    const closed = () => {
      if (sharing === mine) sharing = undefined;
    };
    const failed = (e) => {
      closed();
      // Closed without sending: their choice.
      if (mine !== turn || (e && e.name === 'AbortError')) return;
      copy();
    };
    try {
      root.navigator.share({ text: fullMessage() }).then(() => {
        closed();
        // The phone can't tell us it was sent, so don't say it was.
        if (mine === turn) put('said', `Check it’s sent: ${friend()} only knows once it is.`);
      }, failed);
    } catch (e) {
      failed(e);
    }
  }

  for (const button of answerButtons)
    button.addEventListener('click', () => choose(button.getAttribute('data-answer')));
  byId('other').addEventListener('submit', (e) => {
    e.preventDefault();
    suggest();
    submitted = boxes();
  });
  // A change in the boxes takes the reply away: what's on screen to send is always what was picked.
  // (Some pickers report a change late, as they close: with nothing different, the reply stays.)
  const boxes = () => `${byId('day').value} ${byId('time').value}`;
  const changed = () => {
    if (boxes() === submitted) return;
    put('other-error', '');
    clearAnswer();
  };
  byId('other').addEventListener('input', changed);
  byId('other').addEventListener('change', changed);
  byId('share').addEventListener('click', share);
  byId('copy').addEventListener('click', copy);

  /** Never a blank page, whatever goes wrong. */
  function open() {
    try {
      return show();
    } catch {
      for (const id of ['problem', 'ask', 'reply']) byId(id).hidden = true;
      byId('waiting').hidden = false;
      put('waiting', 'This page couldn’t show the plan. Ask your friend to tell you it in a message.');
      if (root.console) root.console.error('The plan page failed to open');
      return 'waiting';
    }
  }

  // A second link tapped with the page already open: start again, and go to its heading.
  root.addEventListener('hashchange', () => {
    const heading = byId(open());
    if (heading) heading.focus();
  });
  open();
})(typeof window === 'object' ? window : globalThis);
