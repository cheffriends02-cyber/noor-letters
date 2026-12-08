// How-to-say-it guides: articulation points, short written instructions (EN + UR),
// and a side-view head diagram that highlights where the sound is made.
//
// Diagram zones: throat, palate, back, mid, tip, teeth-up, teeth-low, lips-up, lips-low, nose.

export const GUIDES = {
  1:  { zones: ['throat', 'lips-up', 'lips-low'], en: "Open the mouth wide and make a long “aa” from the throat.", ur: 'منہ کھول کر حلق سے لمبی "آ" آواز نکالیں۔' },
  2:  { zones: ['lips-up', 'lips-low'], en: "Press both lips together, then release with “b”.", ur: 'دونوں ہونٹ ملائیں، پھر "ب" کی آواز کے ساتھ کھولیں۔' },
  3:  { zones: ['tip', 'teeth-up'], en: "Tongue tip touches the base of the top front teeth.", ur: 'زبان کی نوک اوپر کے اگلے دانتوں کی جڑ سے لگائیں۔' },
  4:  { zones: ['tip', 'teeth-up'], en: "Tongue tip between the front teeth, soft “th”.", ur: 'زبان کی نوک اگلے دانتوں کے درمیان رکھیں، ہلکی "ث"۔' },
  5:  { zones: ['mid', 'palate'], en: "Middle of the tongue presses the roof of the mouth.", ur: 'زبان کے بیچ کو تالو سے لگائیں۔' },
  6:  { zones: ['throat'], en: "A soft, breathy “h” from the middle of the throat.", ur: 'حلق کے بیچ سے ہلکی سانس کی "ح" نکالیں۔' },
  7:  { zones: ['throat'], en: "A rough “kh” from the top of the throat.", ur: 'حلق کے اوپری حصے سے کھردری "خ" نکالیں۔' },
  8:  { zones: ['tip', 'teeth-up'], en: "Tongue tip touches the base of the top front teeth.", ur: 'زبان کی نوک اوپر کے دانتوں کی جڑ سے لگائیں۔' },
  9:  { zones: ['tip', 'teeth-up'], en: "Tongue tip between the front teeth, voiced “dh”.", ur: 'زبان کی نوک دانتوں کے درمیان، آواز کے ساتھ "ذ"۔' },
  10: { zones: ['tip'], en: "Tongue tip taps the gum lightly, like a soft trill.", ur: 'زبان کی نوک مسوڑھے پر ہلکا سا ٹکرائیں۔' },
  11: { zones: ['tip', 'teeth-low'], en: "Tongue tip behind the lower teeth, buzzing “z”.", ur: 'زبان کی نوک نیچے کے دانتوں کے پیچھے، "ز" کی گونج۔' },
  12: { zones: ['tip', 'teeth-low'], en: "Tongue tip behind the lower teeth; air hisses out.", ur: 'زبان کی نوک نیچے کے دانتوں کے پیچھے، ہوا "س" کی طرح۔' },
  13: { zones: ['mid', 'palate'], en: "Middle of the tongue to the roof, spread “shh”.", ur: 'زبان کے بیچ سے تالو کو چھوئیں، "ش" کی آواز۔' },
  14: { zones: ['tip', 'teeth-low'], en: "Like “Seen”, but with a heavy, full mouth.", ur: '"س" کی طرح، لیکن منہ بھر کر موٹی آواز۔' },
  15: { zones: ['mid', 'teeth-up'], en: "Side of the tongue presses the upper back teeth.", ur: 'زبان کا کنارہ اوپر کے پچھلے دانتوں سے دبائیں۔' },
  16: { zones: ['tip', 'teeth-up'], en: "Like “Taa”, but with a heavy, full mouth.", ur: '"ت" کی طرح، لیکن منہ بھر کر موٹی آواز۔' },
  17: { zones: ['tip', 'teeth-up'], en: "Tongue tip between the teeth, heavy and full.", ur: 'زبان کی نوک دانتوں کے درمیان، موٹی "ظ"۔' },
  18: { zones: ['throat'], en: "Squeeze the sound out of the middle of the throat.", ur: 'حلق کے بیچ سے ہلکے دباؤ سے آواز نکالیں۔' },
  19: { zones: ['throat'], en: "A soft gargle from the top of the throat.", ur: 'حلق کے اوپر سے ہلکا غرغرہ، "غ" کی آواز۔' },
  20: { zones: ['lips-low', 'teeth-up'], en: "Lower lip touches the top front teeth, soft blow.", ur: 'نچلا ہونٹ اوپر کے دانتوں سے لگا کر ہلکی پھونک۔' },
  21: { zones: ['back', 'palate'], en: "Back of the tongue touches the soft palate — deep “q”.", ur: 'زبان کا پچھلا حصہ دور تالو سے لگائیں، گہری "ق"۔' },
  22: { zones: ['back', 'palate'], en: "Back of the tongue touches the roof, like “k”.", ur: 'زبان کا پچھلا حصہ تالو سے لگائیں، "ک"۔' },
  23: { zones: ['tip', 'teeth-up'], en: "Tongue tip touches the gum behind the top teeth.", ur: 'زبان کی نوک اوپر کے دانتوں کے پیچھے مسوڑھے پر۔' },
  24: { zones: ['lips-up', 'lips-low', 'nose'], en: "Lips together, hum through the nose, then open.", ur: 'ہونٹ ملیں، ناک سے گونج نکالیں، پھر کھولیں۔' },
  25: { zones: ['tip', 'nose'], en: "Tongue tip on the gum; air flows through the nose.", ur: 'زبان کی نوک مسوڑھے پر، ہوا ناک سے گزرے۔' },
  26: { zones: ['throat'], en: "A gentle “h” from the deepest part of the throat.", ur: 'حلق کے گہرے حصے سے نرم "ہ" کی پھونک۔' },
  27: { zones: ['lips-up', 'lips-low'], en: "Round both lips forward into a small circle.", ur: 'دونوں ہونٹ گول کر کے آگے نکالیں۔' },
  28: { zones: ['mid', 'palate'], en: "Middle of the tongue up, lips slightly spread.", ur: 'زبان کے بیچ کو تالو کی طرف اٹھائیں، ہونٹ پھیلائیں۔' },
};

const PINS = {
  throat: [104, 104],
  nose: [150, 56],
  palate: [146, 72],
  back: [120, 100],
  mid: [148, 100],
  tip: [176, 104],
  'teeth-up': [190, 86],
  'teeth-low': [190, 108],
  'lips-up': [203, 77],
  'lips-low': [203, 117],
};

export function mouthDiagram(zones) {
  const on = new Set(zones);
  const z = (id, extra, d) =>
    `<g class="zone${on.has(id) ? ' active' : ''} ${extra}"><path class="base" d="${d}"/><path class="hl" d="${d}"/></g>`;
  const rect = (id, extra, x, y, w, h) =>
    `<g class="zone${on.has(id) ? ' active' : ''} ${extra}"><rect class="base" x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5"/><rect class="hl" x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5"/></g>`;
  const pins = [...on].map((id) => {
    const p = PINS[id];
    if (!p) return '';
    return `<g class="pin"><circle cx="${p[0]}" cy="${p[1]}" r="6.5"/><circle class="pin-dot" cx="${p[0]}" cy="${p[1]}" r="2.2"/></g>`;
  }).join('');
  return `
  <svg class="mouth-svg" viewBox="0 0 240 170" role="img" aria-label="Side view of the head showing where the sound is made">
    <!-- neck -->
    <path class="skin" d="M 88 128 C 96 136 114 140 128 138 L 134 170 L 80 170 Z"/>
    <!-- head -->
    <ellipse class="skin" cx="118" cy="86" rx="80" ry="70"/>
    <!-- ear, brow, closed eye, nostril -->
    <path class="face-line" d="M 62 70 C 52 66 44 74 47 86 C 50 96 60 100 66 93"/>
    <path class="face-line" d="M 142 30 Q 157 23 171 30"/>
    <path class="face-line" d="M 147 43 Q 156 36 165 43"/>
    <!-- nose -->
    <path class="skin" d="M 194 42 C 206 46 214 56 208 64 C 204 68 197 66 195 62 Z"/>
    <path class="face-line" d="M 194 63 Q 199 67 203 65"/>
    <!-- throat -->
    ${z('throat', 'z-throat', 'M 110 70 C 101 84 98 106 104 126 C 107 135 114 140 122 142 L 128 124 C 117 121 113 110 113 96 C 113 86 115 78 118 73 Z')}
    <!-- nasal cavity -->
    ${z('nose', 'z-nasal', 'M 198 66 C 181 53 156 47 129 49 C 119 49 116 59 126 61 C 152 63 176 68 198 73 Z')}
    <!-- palate + soft palate -->
    ${z('palate', 'z-palate', 'M 198 74 C 175 66 147 63 125 65 C 117 66 116 75 124 76 C 148 77 175 83 198 82 Z')}
    <!-- oral cavity -->
    <path class="cavity" d="M 198 80 C 176 85 148 87 127 85 C 114 84 108 93 112 105 C 118 116 146 121 171 119 C 186 118 196 112 198 106 Z"/>
    <!-- tongue -->
    ${z('back', 'z-tongue', 'M 112 102 C 113 94 124 90 136 92 L 136 110 C 124 110 114 108 112 102 Z')}
    ${z('mid', 'z-tongue', 'M 136 92 C 148 92 160 96 170 100 L 170 112 C 156 112 144 112 136 110 Z')}
    ${z('tip', 'z-tongue', 'M 170 100 C 176 102 181 104 184 106 C 186 109 185 113 180 114 C 175 115 172 113 170 112 Z')}
    <path class="outline" d="M 112 102 C 112 92 124 88 138 90 C 152 92 171 98 182 104 C 188 108 188 115 180 115 C 164 117 136 113 122 109 C 114 107 110 106 112 102 Z"/>
    <!-- teeth -->
    ${rect('teeth-up', 'z-teeth', 184, 82, 13, 8)}
    ${rect('teeth-low', 'z-teeth', 184, 105, 12, 7)}
    <!-- lips -->
    ${z('lips-up', 'z-lips', 'M 193 72 C 201 66 213 68 213 77 C 213 84 203 88 195 85 C 191 83 191 76 193 72 Z')}
    ${z('lips-low', 'z-lips', 'M 193 112 C 201 108 213 110 213 119 C 213 127 203 129 195 123 C 191 119 191 114 193 112 Z')}
    ${pins}
  </svg>`;
}
