(function () {
  'use strict';

  /* --------------------------------------------------------------------------
   * ZASARI — Monera 24-EDO Custom Note System Learning Studio
   * Zero dependencies · Pure Web Audio · Shares lang key with index.html
   * ----------------------------------------------------------------------- */

  var STORAGE_LANG = 'zasari_zine_lang';
  var STORAGE_MASTERY = 'zasari_monera_mastery_v1';
  var BLACK_WIDTH_RATIO = 0.66;

  var GRAND_BASE_URL = 'https://tonejs.github.io/audio/salamander/';
  var GRAND_ANCHORS = [];
  for (var gOct = 2; gOct <= 6; gOct++) {
    [
      { pc: 0,  note: 'C'  },
      { pc: 6,  note: 'Ds' },
      { pc: 12, note: 'Fs' },
      { pc: 18, note: 'A'  }
    ].forEach(function (entry) {
      GRAND_ANCHORS.push({
        octave: gOct,
        file: entry.note + gOct + '.mp3',
        freq: 440 * Math.pow(2, (entry.pc - 18) / 24 + (gOct - 4))
      });
    });
  }
  GRAND_ANCHORS.push({
    octave: 7,
    file: 'C7.mp3',
    freq: 440 * Math.pow(2, (0 - 18) / 24 + (7 - 4))
  });

  var NOTES = [
    { index: 0,  monera: 'mo',   base: 'mo',  abbr: 'M',  alt: "M",  std: 'C',   legacy: 'C',   kr: '도',           cents: 0,    isMicro: false },
    { index: 1,  monera: 'mo#',  base: 'mo',  abbr: 'M#', alt: "M'", std: 'C+¼', legacy: 'C‡',  kr: '도 +¼',        cents: 50,   isMicro: true  },
    { index: 2,  monera: 'ne',   base: 'ne',  abbr: 'N',  alt: "N",  std: 'C#',  legacy: 'C#',  kr: '도# / 레b',    cents: 100,  isMicro: false },
    { index: 3,  monera: 'ne#',  base: 'ne',  abbr: 'N#', alt: "N'", std: 'C+¾', legacy: 'C#‡', kr: '도 +¾',        cents: 150,  isMicro: true  },
    { index: 4,  monera: 'ra',   base: 'ra',  abbr: 'R',  alt: "R",  std: 'D',   legacy: 'D',   kr: '레',           cents: 200,  isMicro: false },
    { index: 5,  monera: 'ra#',  base: 'ra',  abbr: 'R#', alt: "R'", std: 'D+¼', legacy: 'D‡',  kr: '레 +¼',        cents: 250,  isMicro: true  },
    { index: 6,  monera: 'fe',   base: 'fe',  abbr: 'F',  alt: "F",  std: 'D#',  legacy: 'D#',  kr: '레# / 미b',    cents: 300,  isMicro: false },
    { index: 7,  monera: 'fe#',  base: 'fe',  abbr: 'F#', alt: "F'", std: 'D+¾', legacy: 'D#‡', kr: '레 +¾',        cents: 350,  isMicro: true  },
    { index: 8,  monera: 'pi',   base: 'pi',  abbr: 'P',  alt: "P",  std: 'E',   legacy: 'E',   kr: '미',           cents: 400,  isMicro: false },
    { index: 9,  monera: 'pi#',  base: 'pi',  abbr: 'P#', alt: "P'", std: 'E+¼', legacy: 'E‡',  kr: '미 +¼ (중립)', cents: 450,  isMicro: true  },
    { index: 10, monera: 'ta',   base: 'ta',  abbr: 'T',  alt: "T",  std: 'F',   legacy: 'F',   kr: '파',           cents: 500,  isMicro: false },
    { index: 11, monera: 'ta#',  base: 'ta',  abbr: 'T#', alt: "T'", std: 'F+¼', legacy: 'F‡',  kr: '파 +¼',        cents: 550,  isMicro: true  },
    { index: 12, monera: 'lo',   base: 'lo',  abbr: 'L',  alt: "L",  std: 'F#',  legacy: 'F#',  kr: '파# / 솔b',    cents: 600,  isMicro: false },
    { index: 13, monera: 'lo#',  base: 'lo',  abbr: 'L#', alt: "L'", std: 'F+¾', legacy: 'F#‡', kr: '파 +¾',        cents: 650,  isMicro: true  },
    { index: 14, monera: 'jen',  base: 'jen', abbr: 'J',  alt: "J",  std: 'G',   legacy: 'G',   kr: '솔',           cents: 700,  isMicro: false },
    { index: 15, monera: 'jen#', base: 'jen', abbr: 'J#', alt: "J'", std: 'G+¼', legacy: 'G‡',  kr: '솔 +¼',        cents: 750,  isMicro: true  },
    { index: 16, monera: 'vo',   base: 'vo',  abbr: 'V',  alt: "V",  std: 'G#',  legacy: 'G#',  kr: '솔# / 라b',    cents: 800,  isMicro: false },
    { index: 17, monera: 'vo#',  base: 'vo',  abbr: 'V#', alt: "V'", std: 'G+¾', legacy: 'G#‡', kr: '솔 +¾',        cents: 850,  isMicro: true  },
    { index: 18, monera: 'bel',  base: 'bel', abbr: 'B',  alt: "B",  std: 'A',   legacy: 'A',   kr: '라',           cents: 900,  isMicro: false },
    { index: 19, monera: 'bel#', base: 'bel', abbr: 'B#', alt: "B'", std: 'A+¼', legacy: 'A‡',  kr: '라 +¼',        cents: 950,  isMicro: true  },
    { index: 20, monera: 'di',   base: 'di',  abbr: 'D',  alt: "D",  std: 'A#',  legacy: 'A#',  kr: '라# / 시b',    cents: 1000, isMicro: false },
    { index: 21, monera: 'di#',  base: 'di',  abbr: 'D#', alt: "D'", std: 'A+¾', legacy: 'A#‡', kr: '라 +¾',        cents: 1050, isMicro: true  },
    { index: 22, monera: 'za',   base: 'za',  abbr: 'Z',  alt: "Z",  std: 'B',   legacy: 'B',   kr: '시',           cents: 1100, isMicro: false },
    { index: 23, monera: 'za#',  base: 'za',  abbr: 'Z#', alt: "Z'", std: 'B+¼', legacy: 'B‡',  kr: '시 +¼ (중립)', cents: 1150, isMicro: true  }
  ];

  var MANUALS = [
    { isUpper: true,  whites: [1, 5, 9, 11, 15, 19, 23], blacks: [[3, 1], [7, 2], [13, 4], [17, 5], [21, 6]], whiteCls: 'monera-pk-u-white', blackCls: 'monera-pk-u-black' },
    { isUpper: false, whites: [0, 4, 8, 10, 14, 18, 22], blacks: [[2, 1], [6, 2], [12, 4], [16, 5], [20, 6]], whiteCls: 'monera-pk-l-white', blackCls: 'monera-pk-l-black' }
  ];

  var PRESETS = [
    { id: 'major3',       type: 'chord', steps: [0, 8, 14],                     name: { ko: '장 3화음',          en: 'Major Triad' },        desc: { ko: '밝고 안정적인 표준 장3화음 (0–8–14)', en: 'Bright standard major triad (0–8–14)' } },
    { id: 'neutral3',     type: 'chord', steps: [0, 7, 14],                     name: { ko: '중립 3화음',        en: 'Neutral Triad' },      desc: { ko: '장·단 3도의 정확히 중간(350¢)이 만드는 몽환적 화음 (0–7–14)', en: 'Dreamy 350¢ neutral third triad (0–7–14)' } },
    { id: 'minor3',       type: 'chord', steps: [0, 6, 14],                     name: { ko: '단 3화음',          en: 'Minor Triad' },        desc: { ko: '어둡고 차분한 표준 단3화음 (0–6–14)', en: 'Dark standard minor triad (0–6–14)' } },
    { id: 'dom11',        type: 'chord', steps: [0, 8, 11, 14, 20],             name: { ko: '11배음 도미넌트',   en: '11th Harmonic Dom.' }, desc: { ko: '550¢(+50¢) 11배음 근사음이 들어간 미분음 도미넌트 (0–8–11–14–20)', en: 'Microtonal dominant with 550¢ 11th harmonic (0–8–11–14–20)' } },
    { id: 'rast',         type: 'scale', steps: [0, 4, 7, 10, 14, 18, 21, 24],  name: { ko: '라스트 (Rast)',     en: 'Maqam Rast' },         desc: { ko: '아랍 마캄의 대표 음계 · 3도(350¢)와 7도(1050¢)가 중립음', en: 'Classic Arabic maqam with neutral 3rd (350¢) and 7th (1050¢)' } },
    { id: 'bayati',       type: 'scale', steps: [0, 3, 6, 10, 14, 16, 20, 24],  name: { ko: '바야티 (Bayati)',   en: 'Maqam Bayati' },       desc: { ko: '2도(150¢) 중립 2도로 시작하는 서정적 마캄', en: 'Lyrical maqam opening on a 150¢ neutral 2nd' } },
    { id: 'neutralMinor', type: 'scale', steps: [0, 4, 7, 10, 14, 17, 21, 24],  name: { ko: '중립 단음계',       en: 'Neutral Minor' },      desc: { ko: '3·6·7도가 모두 중립음인 24-EDO 고유 단음계', en: '24-EDO minor scale with neutral 3rd, 6th, and 7th' } },
    { id: 'hijaz24',      type: 'scale', steps: [0, 3, 8, 10, 14, 17, 20, 24],  name: { ko: '히자즈 (Hijaz 24)', en: 'Hijaz (24-EDO)' },     desc: { ko: '150¢–400¢ 증2도 도약이 돋보이는 미분음 히자즈', en: 'Microtonal Hijaz highlighting the 150¢–400¢ leap' } }
  ];

  var MML_EXAMPLES = {
    hijaz: 'mo4 ne#4 pi4 ta4 jen4 vo#4 di4 mo5 - ta4 pi4 ne#4 mo4',
    rast: 'mo4 ra4 fe#4 ta4 jen4 bel4 di#4 mo5 - di#4 jen4 fe#4 mo4',
    neutral: 'mo4 fe#4 jen4 mo5 - fe#4 jen4 mo4 - pi4 ta#4 jen4 di4'
  };

  var MONERA_I18N = {
    ko: {
      'nav.concept': 'CONCEPT',
      'nav.keyboard': 'KEYBOARD',
      'nav.presets': 'CHORDS & SCALES',
      'nav.trainer': 'TRAINER',
      'nav.archive': 'ARCHIVE ↩',
      'nav.archiveShort': '← HOME',
      'hero.italicTag': '24-EDO Custom Note System',
      'hero.desc': '12개 반음(짝수 스텝)마다 고유한 초성·음절을 부여하고, 24-EDO 사분음(홀수 스텝, +50¢)에만 단일 보조표(#)를 붙이는 순수 ASCII 미분음 표기 체계입니다. 아래 음절을 눌러 소리를 바로 들어보세요.',
      'hero.ctaKeyboard': '건반에서 들어보기 ↓',
      'hero.ctaTrainer': '암기 트레이너 시작',
      'hero.ctaTest': '24-EDO 절대음감 테스트 ↗',
      'hero.stripTitle': '12 BASE SYLLABLES (CLICK TO HEAR)',
      'hero.stripNote': '* 각 음절은 서로 다른 초성(m~z)으로 시작하며, #을 붙이면 +50¢ 사분음이 됩니다.',
      'concept.title': '설계 원칙 & 표기 규칙',
      'p1.title': '이명동음 최소화',
      'p1.desc': '12개 기본음이 독립되어 있어 모든 24음이 최대 1개의 보조표(#)만으로 표기됩니다.',
      'p2.title': '12개 고유 초성',
      'p2.desc': '모든 기본음이 m, n, r, f, p, t, l, j, v, b, d, z 서로 다른 알파벳으로 시작해 1글자 약어 충돌이 없습니다.',
      'p3.title': '인접 모음 분리',
      'p3.desc': '옥타브 경계(za → mo)를 포함해 연속된 음끼리 모음이 겹치지 않아 발음하기 편합니다.',
      'p4.title': '단일 보조표 # (+50¢)',
      'p4.desc': '반음 개념이 기본 음이름에 흡수되었으므로, #은 오직 +50¢(사분음 올림) 전용 기호로만 씁니다.',
      'rule1.kicker': 'RULE A // OCTAVE FORMAT',
      'rule1.title': '옥타브 표기',
      'rule1.desc': '항상 음이름 + 보조표 + 옥타브 숫자 순서를 따릅니다.',
      'rule2.kicker': 'RULE B // SHORTHAND',
      'rule2.title': '1글자 약어 주의점',
      'rule2.desc': "전체 음절(fe#, bel#, di#)은 기존 12-EDO와 완전히 분리되지만, 1글자 약어(F#, B#, D#)는 기존 샵과 모양이 겹칠 수 있습니다. 약어 위주 환경에서는 ' 또는 ^로 대체할 수 있습니다.",
      'kb.kicker': '02 // 24-EDO SOUND KEYBOARD & MAP',
      'kb.timbre': '음색',
      'kb.hintToggleOn': '12-EDO 힌트: ON',
      'kb.hintToggleOff': '12-EDO 힌트: OFF',
      'kb.abBtn': 'A/B 비교 ({a} vs {b})',
      'kb.legendBase': '아래단: 12개 기본음 (Monera · 짝수 스텝)',
      'kb.legendMicro': '위단: 사분음 +50¢ (# · 홀수 스텝)',
      'ins.note': '선택 음 (Monera)',
      'ins.abbr': '약어 · 기존 12-EDO',
      'ins.freq': '주파수 (Frequency)',
      'ins.type': '음 성격',
      'ins.baseType': '기본음 (짝수 스텝)',
      'ins.microType': '사분음 +50¢ (#)',
      'ins.baseComment': '독립 초성 기본음 (기존 12-EDO 일치)',
      'ins.microComment': '{base}에서 정확히 +50¢ 올림',
      'table.title': '24-EDO 전체 대응표',
      'table.hint': '기본음 / 사분음 버튼을 클릭하면 4옥타브 피치가 바로 재생됩니다.',
      'table.colStep': '스텝',
      'table.colCents': '센트',
      'table.colLegacy': '기존 12-EDO',
      'table.colBase': '기본음 (짝수)',
      'table.colMicro': '사분음 +50¢ (홀수)',
      'table.colAbbr': '1글자 약어',
      'presets.title': '실전 화음 · 스케일 & 텍스트 악보',
      'presets.stop': '■ 정지',
      'presets.chordLabel': 'CHORDS (동시 울림 · 살짝 아르페지오)',
      'presets.scaleLabel': '24-EDO SCALES (상행 순차 재생)',
      'mml.title': '모네라(Monera) 텍스트 악보 미니 플레이어',
      'mml.exRast': '라스트 선율',
      'mml.exNeutral': '중립 화음 아르페지오',
      'mml.exHijaz': '히자즈 프레이즈',
      'mml.desc': "공백이나 쉼표로 음을 입력하세요. 전체 음절(mo4, ne#4, di#3)과 1글자 약어(M4, N'4, F^4), 쉼표(-)를 모두 지원합니다.",
      'mml.play': '▶ 재생',
      'mml.stop': '■ 정지',
      'mml.empty': '재생할 음을 먼저 입력하세요. (예: mo4 fe#4 jen4)',
      'mml.badToken': '알 수 없는 토큰이 있어 건너뜁니다: ',
      'trainer.title': '모네라(Monera) 암기 & 청음 트레이너',
      'trainer.modeToMonera': '12-EDO → Monera',
      'trainer.modeToStd': 'Monera → 12-EDO',
      'trainer.modeEar': '청음 입문 (mo4 기준)',
      'trainer.scope12': '기본 12음',
      'trainer.scope24': '전체 24음 (+#)',
      'trainer.replay': '♪ 음 다시 듣기',
      'trainer.replayEar': '♪ 기준음(mo4) → 목표음 다시 듣기',
      'trainer.next': '다음 문제 →',
      'trainer.masteryTitle': '24음 숙련도 체크 (정답 맞힌 음 자동 기록)',
      'trainer.reset': '초기화',
      'trainer.resetDone': '숙련도 기록을 초기화했습니다.',
      'trainer.promptToMonera': '이 기존 12-EDO 음을 모네라로 고르세요',
      'trainer.promptToStd': '이 모네라 음의 기존 표기를 고르세요',
      'trainer.promptEar': 'mo4(기준음) 다음에 들린 음은?',
      'trainer.earBig': '♪ ?',
      'trainer.earSub': '기준음 mo4 (261.63 Hz) → 목표음 4옥타브',
      'trainer.ok': '정답! {monera}4 = {legacy} ({cents}¢, {freq} Hz)',
      'trainer.bad': '아쉬워요! 정답은 {monera}4 = {legacy} ({cents}¢, {freq} Hz)',
      'cross.archiveTitle': 'ZASARI 디스코그래피',
      'cross.archiveDesc': '24-EDO로 작곡한 오리지널 트랙과 4개국어 싱크 가사, CC BY 심리스 루프 WAV 마스터를 직접 감상해 보세요.',
      'cross.archiveBtn': '← 자작곡 아카이브로',
      'cross.labTitle': '24-EDO 절대음감 테스트',
      'cross.labDesc': '모네라(Monera) 체계에 익숙해졌다면, 실제 1~5옥타브 미분음 청음 테스트에서 50센트 차이를 구별해 보세요.',
      'cross.labBtn': '24-EDO 테스트 도전하기 ↗',
      'footer.archive': 'ARCHIVE',
      'footer.top': 'TOP ↑'
    },
    en: {
      'nav.concept': 'CONCEPT',
      'nav.keyboard': 'KEYBOARD',
      'nav.presets': 'CHORDS & SCALES',
      'nav.trainer': 'TRAINER',
      'nav.archive': 'ARCHIVE ↩',
      'nav.archiveShort': '← HOME',
      'hero.italicTag': '24-EDO Custom Note System',
      'hero.desc': 'A pure ASCII microtonal notation assigning 12 unique initials and syllables to the semitones (even steps), reserving # strictly for +50¢ quarter-tones (odd steps). Tap any syllable below to hear it.',
      'hero.ctaKeyboard': 'Play on Keyboard ↓',
      'hero.ctaTrainer': 'Start Trainer',
      'hero.ctaTest': '24-EDO Pitch Test ↗',
      'hero.stripTitle': '12 BASE SYLLABLES (CLICK TO HEAR)',
      'hero.stripNote': '* Every syllable starts with a distinct initial (m–z), and adding # raises it by +50¢.',
      'concept.title': 'Design Principles & Rules',
      'p1.title': 'Minimal Enharmonics',
      'p1.desc': 'With 12 independent base names, every one of the 24 pitches needs at most a single accidental (#).',
      'p2.title': '12 Unique Initials',
      'p2.desc': 'Every base starts with a distinct letter (m, n, r, f, p, t, l, j, v, b, d, z) for collision-free 1-letter shorthand.',
      'p3.title': 'Adjacent Vowel Separation',
      'p3.desc': 'No adjacent semitones share the same vowel — including the octave wrap from za to mo — keeping it easy to pronounce.',
      'p4.title': 'Single Accidental # (+50¢)',
      'p4.desc': 'Because semitones live inside the 12 base names, # means strictly +50¢ (one quarter-tone sharp).',
      'rule1.kicker': 'RULE A // OCTAVE FORMAT',
      'rule1.title': 'Octave Format',
      'rule1.desc': 'Always write syllable + accidental + octave number.',
      'rule2.kicker': 'RULE B // SHORTHAND',
      'rule2.title': '1-Letter Shorthand Note',
      'rule2.desc': "Full syllables (fe#, bel#, di#) never collide with 12-EDO. In shorthand-heavy text, F#, B#, D# may visually echo standard sharps, so ' or ^ can replace #.",
      'kb.kicker': '02 // 24-EDO SOUND KEYBOARD & MAP',
      'kb.timbre': 'Timbre',
      'kb.hintToggleOn': '12-EDO Hint: ON',
      'kb.hintToggleOff': '12-EDO Hint: OFF',
      'kb.abBtn': 'A/B Compare ({a} vs {b})',
      'kb.legendBase': 'Lower: 12 base notes (Monera · even steps)',
      'kb.legendMicro': 'Upper: +50¢ quarter-tones (# · odd steps)',
      'ins.note': 'Selected Note (Monera)',
      'ins.abbr': 'Shorthand · 12-EDO',
      'ins.freq': 'Frequency',
      'ins.type': 'Pitch Role',
      'ins.baseType': 'Base Note (even step)',
      'ins.microType': 'Quarter-tone +50¢ (#)',
      'ins.baseComment': 'Unique initial base pitch (matches 12-EDO)',
      'ins.microComment': 'Exactly +50¢ above {base}',
      'table.title': 'Complete 24-EDO Mapping Table',
      'table.hint': 'Click any base or quarter-tone button to audition it in octave 4.',
      'table.colStep': 'Step',
      'table.colCents': 'Cents',
      'table.colLegacy': '12-EDO Ref',
      'table.colBase': 'Base (even)',
      'table.colMicro': 'Quarter +50¢ (odd)',
      'table.colAbbr': '1-Letter',
      'presets.title': 'Chords, Scales & Text Score Player',
      'presets.stop': '■ Stop',
      'presets.chordLabel': 'CHORDS (LIGHTLY ARPEGGIATED)',
      'presets.scaleLabel': '24-EDO SCALES (ASCENDING)',
      'mml.title': 'Monera ASCII Text Score Player',
      'mml.exRast': 'Rast Melody',
      'mml.exNeutral': 'Neutral Arpeggio',
      'mml.exHijaz': 'Hijaz Phrase',
      'mml.desc': "Enter notes separated by spaces or commas. Supports full syllables (mo4, ne#4, di#3), shorthand (M4, N'4, F^4), and rests (-).",
      'mml.play': '▶ Play',
      'mml.stop': '■ Stop',
      'mml.empty': 'Enter at least one note first (e.g. mo4 fe#4 jen4).',
      'mml.badToken': 'Skipped unrecognized token(s): ',
      'trainer.title': 'Monera Memory & Ear Trainer',
      'trainer.modeToMonera': '12-EDO → Monera',
      'trainer.modeToStd': 'Monera → 12-EDO',
      'trainer.modeEar': 'Ear Intro (from mo4)',
      'trainer.scope12': '12 Base',
      'trainer.scope24': 'All 24 (+#)',
      'trainer.replay': '♪ Replay',
      'trainer.replayEar': '♪ Replay mo4 → target',
      'trainer.next': 'Next →',
      'trainer.masteryTitle': '24-Note Mastery (auto-saved on correct answers)',
      'trainer.reset': 'Reset',
      'trainer.resetDone': 'Mastery progress cleared.',
      'trainer.promptToMonera': 'Pick the Monera name for this 12-EDO pitch',
      'trainer.promptToStd': 'Pick the 12-EDO pitch for this Monera name',
      'trainer.promptEar': 'Which note followed the reference mo4?',
      'trainer.earBig': '♪ ?',
      'trainer.earSub': 'Reference mo4 (261.63 Hz) → target in octave 4',
      'trainer.ok': 'Correct! {monera}4 = {legacy} ({cents}¢, {freq} Hz)',
      'trainer.bad': 'Not quite! Answer: {monera}4 = {legacy} ({cents}¢, {freq} Hz)',
      'cross.archiveTitle': 'ZASARI Discography',
      'cross.archiveDesc': 'Stream 24-EDO original tracks with 4-language synced lyrics and CC BY seamless-loop WAV masters.',
      'cross.archiveBtn': '← Back to Archive',
      'cross.labTitle': '24-EDO Pitch Test',
      'cross.labDesc': 'Ready to test your ear? Distinguish 50-cent quarter-tones across 1–5 octaves in the lab.',
      'cross.labBtn': 'Take 24-EDO Test ↗',
      'footer.archive': 'ARCHIVE',
      'footer.top': 'TOP ↑'
    }
  };

  /* --------------------------------------------------------------------------
   * Lookup Maps for ASCII Text Score Parser
   * ----------------------------------------------------------------------- */
  var SYLLABLE_TO_STEP = Object.create(null);
  var ABBR_TO_STEP = Object.create(null);
  NOTES.forEach(function (n) {
    if (n.index % 2 === 0) {
      SYLLABLE_TO_STEP[n.base] = n.index;
      ABBR_TO_STEP[n.abbr.toLowerCase()] = n.index;
    }
  });

  function parseScoreToken(raw) {
    var tok = String(raw || '').trim();
    if (!tok) return null;
    if (tok === '-' || tok === '_' || tok === '~') return { rest: true, raw: tok };

    var lower = tok.toLowerCase();
    // Try full syllable match first (e.g. mo4, ta#4, bel#3, jen', mo^5)
    var mFull = lower.match(/^(jen|bel|mo|ne|pi|ta|vo|di|lo|fe|ra|za)([#'^]?)(\d?)$/);
    if (mFull) {
      var step = SYLLABLE_TO_STEP[mFull[1]] + (mFull[2] ? 1 : 0);
      var oct = mFull[3] === '' ? 4 : Number(mFull[3]);
      if (oct < 1 || oct > 7) return null;
      return { rest: false, step: step, octave: oct, raw: tok };
    }

    // Try 1-letter shorthand (e.g. M4, T'4, T^4, B#3)
    var mShort = lower.match(/^([mnptjvdlfrbz])([#'^]?)(\d?)$/);
    if (mShort) {
      var sStep = ABBR_TO_STEP[mShort[1]] + (mShort[2] ? 1 : 0);
      var sOct = mShort[3] === '' ? 4 : Number(mShort[3]);
      if (sOct < 1 || sOct > 7) return null;
      return { rest: false, step: sStep, octave: sOct, raw: tok };
    }

    return null;
  }

  function parseTextScore(text) {
    var parts = String(text || '').split(/[\s,;|]+/).filter(Boolean);
    var items = [];
    var bad = [];
    parts.forEach(function (part) {
      var parsed = parseScoreToken(part);
      if (parsed) items.push(parsed);
      else bad.push(part);
    });
    return { items: items, bad: bad };
  }

  /* --------------------------------------------------------------------------
   * State
   * ----------------------------------------------------------------------- */
  var state = {
    lang: loadLang(),
    startOctave: 3,
    visibleOctaves: 2,
    userShifted: false,
    showHints: true,
    selectedStep: 0,
    selectedOctave: 4,
    activePresetId: 'neutral3',
    trainerMode: 'toMonera',
    trainerScope: 12,
    trainerTarget: null,
    trainerChoices: [],
    trainerAnswered: false,
    trainerStreak: 0,
    trainerRight: 0,
    trainerTotal: 0,
    mastery: loadMastery()
  };

  var audioCtx = null;
  var masterGain = null;
  var seqTimers = [];
  var toastTimer = null;
  var keyMap = new Map();
  var grandRawBuffers = new Map();
  var grandAudioBuffers = new Map();
  var grandDecoding = new Set();
  var grandFetching = new Set();

  function decodeGrandBuffers() {
    if (!audioCtx) return;
    grandRawBuffers.forEach(function (raw, file) {
      if (grandAudioBuffers.has(file) || grandDecoding.has(file)) return;
      grandDecoding.add(file);
      audioCtx.decodeAudioData(raw.slice(0))
        .then(function (decoded) { grandAudioBuffers.set(file, decoded); })
        .catch(function () {})
        .finally(function () { grandDecoding.delete(file); });
    });
  }

  function preloadGrandOctaves(octaves) {
    if (typeof fetch !== 'function' || !Array.isArray(octaves) || !octaves.length) return;
    var octSet = new Set(octaves);
    var maxOct = Math.max.apply(null, octaves);
    var topCFile = 'C' + (maxOct + 1) + '.mp3';
    GRAND_ANCHORS.forEach(function (a) {
      if (!octSet.has(a.octave) && a.file !== topCFile) return;
      if (grandRawBuffers.has(a.file) || grandFetching.has(a.file)) return;
      grandFetching.add(a.file);
      fetch(GRAND_BASE_URL + a.file)
        .then(function (res) { return res.ok ? res.arrayBuffer() : null; })
        .then(function (buf) {
          if (!buf) return;
          grandRawBuffers.set(a.file, buf);
          decodeGrandBuffers();
        })
        .catch(function () {})
        .finally(function () { grandFetching.delete(a.file); });
    });
  }

  /* --------------------------------------------------------------------------
   * Helpers
   * ----------------------------------------------------------------------- */
  function loadLang() {
    try {
      var s = localStorage.getItem(STORAGE_LANG);
      return s === 'en' ? 'en' : 'ko';
    } catch (e) {
      return 'ko';
    }
  }

  function saveLang(lang) {
    try { localStorage.setItem(STORAGE_LANG, lang); } catch (e) {}
  }

  function loadMastery() {
    try {
      var parsed = JSON.parse(localStorage.getItem(STORAGE_MASTERY) || '[]');
      if (Array.isArray(parsed)) return new Set(parsed.map(Number).filter(function (n) { return n >= 0 && n < 24; }));
    } catch (e) {}
    return new Set();
  }

  function saveMastery() {
    try { localStorage.setItem(STORAGE_MASTERY, JSON.stringify(Array.from(state.mastery))); } catch (e) {}
  }

  function t(key, vars) {
    var dict = MONERA_I18N[state.lang] || MONERA_I18N.ko;
    var str = dict[key] || key;
    if (vars) {
      str = str.replace(/\{([a-zA-Z0-9_]+)\}/g, function (m, k) {
        return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m;
      });
    }
    return str;
  }

  function noteFreq(step, octave) {
    return 440 * Math.pow(2, (step - 18) / 24 + (octave - 4));
  }

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2200);
  }

  function clearSeq() {
    seqTimers.forEach(function (id) { clearTimeout(id); });
    seqTimers = [];
  }

  function schedule(fn, ms) {
    var id = setTimeout(function () {
      seqTimers = seqTimers.filter(function (x) { return x !== id; });
      fn();
    }, ms);
    seqTimers.push(id);
    return id;
  }

  function clearHighlights() {
    document.querySelectorAll('.monera-pk.is-preset-note').forEach(function (el) { el.classList.remove('is-preset-note'); });
    document.querySelectorAll('.monera-note-chip.is-active').forEach(function (el) { el.classList.remove('is-active'); });
    document.querySelectorAll('.monera-mml-tok.is-active').forEach(function (el) { el.classList.remove('is-active'); });
  }

  function stopPlayback() {
    clearSeq();
    clearHighlights();
    var pStop = document.getElementById('monera-preset-stop');
    var mStop = document.getElementById('monera-mml-stop');
    if (pStop) pStop.hidden = true;
    if (mStop) mStop.hidden = true;
  }

  /* --------------------------------------------------------------------------
   * Pure Web Audio Synthesizer
   * ----------------------------------------------------------------------- */
  function ensureAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      showToast('Web Audio API is not supported in this browser.');
      return null;
    }
    if (!audioCtx) {
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.72;
      masterGain.connect(audioCtx.destination);
      decodeGrandBuffers();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    return audioCtx;
  }

  function synthWarmPiano(ctx, out, now, freq, dur) {
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(5400, freq * 7), now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(500, freq * 2.0), now + 0.4);
    lp.connect(out);
    out.gain.linearRampToValueAtTime(0.62, now + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(dur, 1.05));
    [['triangle', 1, 0.48], ['sine', 1.001, 0.42], ['sine', 2.001, 0.25], ['sine', 3.002, 0.1]].forEach(function (p) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = p[0];
      osc.frequency.setValueAtTime(freq * p[1], now);
      g.gain.value = p[2];
      osc.connect(g);
      g.connect(lp);
      osc.start(now);
      osc.stop(now + Math.max(dur, 1.1));
    });
  }

  function synthGrand(ctx, out, now, freq, dur) {
    var best = null;
    var bestDist = Infinity;
    GRAND_ANCHORS.forEach(function (a) {
      if (!grandAudioBuffers.has(a.file)) return;
      var dist = Math.abs(Math.log2(freq / a.freq));
      if (dist < bestDist) {
        bestDist = dist;
        best = a;
      }
    });
    if (!best || bestDist > 0.5) {
      synthWarmPiano(ctx, out, now, freq, dur);
      return;
    }

    var src = ctx.createBufferSource();
    src.buffer = grandAudioBuffers.get(best.file);
    src.playbackRate.setValueAtTime(freq / best.freq, now);
    src.connect(out);

    out.gain.setValueAtTime(0.95, now);
    out.gain.setValueAtTime(0.95, now + dur * 0.72);
    out.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.55);

    src.start(now);
    src.stop(now + dur + 0.6);
  }

  function playNote(step, octave, duration, gainScale) {
    var ctx = ensureAudio();
    if (!ctx) return;
    var dur = duration || 0.9;
    var scale = gainScale || 1.0;
    var freq = noteFreq(step, octave);
    var now = ctx.currentTime;
    var timbreEl = document.getElementById('monera-timbre');
    var timbre = timbreEl ? timbreEl.value : 'grand';

    var out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, now);
    var sc = ctx.createGain();
    sc.gain.value = scale;
    out.connect(sc);
    sc.connect(masterGain);

    if (timbre === 'grand') {
      synthGrand(ctx, out, now, freq, dur);
    } else if (timbre === 'sine') {
      out.gain.linearRampToValueAtTime(0.55, now + 0.025);
      out.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now);
      o.connect(out);
      o.start(now);
      o.stop(now + dur + 0.03);
    } else if (timbre === 'bell') {
      out.gain.linearRampToValueAtTime(0.55, now + 0.012);
      out.gain.exponentialRampToValueAtTime(0.0001, now + dur * 1.15);
      [['sine', 1, 0.7], ['triangle', 2, 0.25], ['sine', 3.01, 0.1]].forEach(function (p) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = p[0];
        osc.frequency.setValueAtTime(freq * p[1], now);
        g.gain.value = p[2];
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + dur * 1.2);
      });
    } else if (timbre === 'oud') {
      var flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(Math.min(6200, freq * 9), now);
      flt.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.8), now + 0.35);
      flt.connect(out);
      out.gain.linearRampToValueAtTime(0.62, now + 0.005);
      out.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.95);
      [['sawtooth', 1, 0.45], ['triangle', 1.003, 0.35], ['sine', 2, 0.18]].forEach(function (p) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = p[0];
        osc.frequency.setValueAtTime(freq * p[1], now);
        g.gain.value = p[2];
        osc.connect(g);
        g.connect(flt);
        osc.start(now);
        osc.stop(now + dur + 0.04);
      });
    } else {
      synthWarmPiano(ctx, out, now, freq, dur);
    }

    var statusEl = document.getElementById('monera-audio-status');
    if (statusEl) {
      statusEl.textContent = NOTES[step].monera + octave + ' · ' + freq.toFixed(1) + ' Hz';
    }
  }

  function flashKey(step, octave, ms) {
    var btn = keyMap.get(octave + '_' + step);
    if (!btn) return;
    btn.classList.add('is-active');
    schedule(function () { btn.classList.remove('is-active'); }, ms || 240);
  }

  /* --------------------------------------------------------------------------
   * Renderers
   * ----------------------------------------------------------------------- */
  function getDemoOctave() {
    var end = state.startOctave + state.visibleOctaves;
    return (4 >= state.startOctave && 4 < end) ? 4 : state.startOctave;
  }

  function renderHeroStrip() {
    var wrap = document.getElementById('hero-syllable-strip');
    if (!wrap) return;
    wrap.innerHTML = '';
    for (var i = 0; i < 12; i++) {
      (function (n) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'monera-syl-btn';
        btn.innerHTML = '<strong>' + n.monera + '</strong><small>' + n.std + ' · ' + n.cents + '¢</small>';
        btn.addEventListener('click', function () {
          playNote(n.index, 4, 0.85);
          updateInspector(n.index, 4);
          btn.classList.add('is-playing');
          setTimeout(function () { btn.classList.remove('is-playing'); }, 320);
        });
        wrap.appendChild(btn);
      })(NOTES[i * 2]);
    }
  }

  function updateInspector(step, octave) {
    state.selectedStep = step;
    state.selectedOctave = octave;
    var n = NOTES[step];
    var f = noteFreq(step, octave);
    var octSuffix = octave === 4 ? '' : ' + (' + octave + ' - 4)';

    document.getElementById('ins-note').textContent = n.monera + octave;
    document.getElementById('ins-step').textContent = 'STEP ' + n.index + ' · ' + n.cents + '¢';
    document.getElementById('ins-abbr').textContent = n.abbr + octave + ' / ' + n.std + octave;
    document.getElementById('ins-alt').textContent = 'Alt: ' + n.alt + octave + ' · ' + n.kr;
    document.getElementById('ins-freq').textContent = f.toFixed(2) + ' Hz';
    document.getElementById('ins-formula').textContent = '440 × 2^((' + n.index + ' - 18) / 24' + octSuffix + ')';
    document.getElementById('ins-type').textContent = n.isMicro ? t('ins.microType') : t('ins.baseType');
    document.getElementById('ins-comment').textContent = n.isMicro
      ? t('ins.microComment', { base: n.base })
      : t('ins.baseComment');
  }

  function computeVisibleOctaves() {
    var scroll = document.querySelector('.monera-kb-scroll');
    var w = (scroll && scroll.clientWidth) || window.innerWidth;
    if (w >= 960) return 3;
    if (w >= 620) return 2;
    return 1;
  }

  function renderKeyboard(force) {
    var kb = document.getElementById('monera-keyboard');
    if (!kb) return;
    var nextOct = computeVisibleOctaves();
    if (!state.userShifted) state.startOctave = nextOct === 1 ? 4 : 3;
    state.startOctave = Math.max(2, Math.min(7 - nextOct, state.startOctave));

    if (!force && nextOct === state.visibleOctaves && kb.childElementCount > 0) return;
    state.visibleOctaves = nextOct;

    kb.className = 'monera-keyboard is-oct-' + state.visibleOctaves;
    kb.innerHTML = '';
    keyMap.clear();

    var totalWhites = state.visibleOctaves * 7 + 1;
    var u = 100 / totalWhites;
    var bw = (BLACK_WIDTH_RATIO * 100) / totalWhites;

    function makeKey(step, oct, cls, left, width, showHint) {
      var n = NOTES[step];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'monera-pk ' + cls;
      btn.style.left = left + '%';
      btn.style.width = width + '%';
      btn.title = n.monera + oct + ' (' + n.std + oct + ', ' + n.cents + '¢, ' + noteFreq(step, oct).toFixed(1) + ' Hz)';
      var label = (step === 0 || step === 1) ? n.monera + oct : n.monera;
      btn.innerHTML = '<span class="monera-pk-sym">' + label + '</span>' +
        (showHint && state.showHints ? '<span class="monera-pk-hint">' + n.std + '</span>' : '');
      btn.addEventListener('click', function () {
        playNote(step, oct, 0.9);
        flashKey(step, oct, 240);
        updateInspector(step, oct);
      });
      keyMap.set(oct + '_' + step, btn);
      return btn;
    }

    MANUALS.forEach(function (m) {
      var row = document.createElement('div');
      row.className = 'monera-manual-row';

      var badge = document.createElement('div');
      badge.className = 'monera-manual-badge ' + (m.isUpper ? 'is-upper' : 'is-lower');
      badge.innerHTML = m.isUpper ? '<span>+50¢</span><span>#</span>' : '<span>BASE</span><span>Monera</span>';
      row.appendChild(badge);

      var keys = document.createElement('div');
      keys.className = 'monera-manual-keys ' + (m.isUpper ? 'is-upper' : 'is-lower');

      for (var o = 0; o < state.visibleOctaves; o++) {
        var oct = state.startOctave + o;
        m.whites.forEach(function (step, idx) {
          keys.appendChild(makeKey(step, oct, m.whiteCls, (o * 7 + idx) * u, u, true));
        });
        m.blacks.forEach(function (pair) {
          keys.appendChild(makeKey(pair[0], oct, m.blackCls, (o * 7 + pair[1]) * u - bw / 2, bw, true));
        });
      }
      var topOct = state.startOctave + state.visibleOctaves;
      keys.appendChild(makeKey(m.whites[0], topOct, m.whiteCls, state.visibleOctaves * 7 * u, u, true));

      row.appendChild(keys);
      kb.appendChild(row);
    });

    var endOct = state.startOctave + state.visibleOctaves;
    var visOcts = [];
    for (var vo = state.startOctave; vo < endOct; vo++) visOcts.push(vo);
    preloadGrandOctaves(visOcts);
    document.getElementById('monera-oct-range').textContent = 'mo' + state.startOctave + ' ~ mo' + endOct;
    document.getElementById('monera-oct-down').disabled = state.startOctave <= 2;
    document.getElementById('monera-oct-up').disabled = state.startOctave >= 7 - state.visibleOctaves;

    var dOct = getDemoOctave();
    document.getElementById('monera-ab-btn').textContent = t('kb.abBtn', { a: 'mo' + dOct, b: 'mo#' + dOct });
    updateInspector(state.selectedStep, Math.min(endOct, Math.max(state.startOctave, state.selectedOctave)));
  }

  function renderRefTable() {
    var tbody = document.getElementById('monera-ref-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (var i = 0; i < 12; i++) {
      var ev = NOTES[i * 2];
      var od = NOTES[i * 2 + 1];
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + ev.index + ' / ' + od.index + '</td>' +
        '<td>' + ev.cents + '¢ / ' + od.cents + '¢</td>' +
        '<td>' + ev.legacy + ' / ' + od.legacy + '</td>' +
        '<td><button type="button" class="monera-ref-play" data-step="' + ev.index + '">' + ev.monera + '</button></td>' +
        '<td><button type="button" class="monera-ref-play is-micro" data-step="' + od.index + '">' + od.monera + '</button></td>' +
        '<td><code>' + ev.abbr + '</code> / <code>' + od.abbr + '</code></td>';
      tbody.appendChild(tr);
    }

    tbody.querySelectorAll('.monera-ref-play').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var step = Number(btn.dataset.step);
        playNote(step, 4, 0.85);
        updateInspector(step, 4);
        btn.classList.add('is-playing');
        setTimeout(function () { btn.classList.remove('is-playing'); }, 320);
      });
    });
  }

  function renderPresets() {
    var chordWrap = document.getElementById('monera-chord-list');
    var scaleWrap = document.getElementById('monera-scale-list');
    if (!chordWrap || !scaleWrap) return;
    chordWrap.innerHTML = '';
    scaleWrap.innerHTML = '';

    PRESETS.forEach(function (p) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'monera-preset-btn' + (p.id === state.activePresetId ? ' is-active' : '');
      var preview = p.steps.slice(0, p.type === 'chord' ? p.steps.length : 5)
        .map(function (s) { return NOTES[s % 24].monera; }).join('–');
      btn.innerHTML = '<strong>' + p.name[state.lang] + '</strong><span>' + preview + (p.type === 'scale' ? '…' : '') + '</span>';
      btn.addEventListener('click', function () { playPreset(p.id); });
      (p.type === 'chord' ? chordWrap : scaleWrap).appendChild(btn);
    });
    renderPresetReadout(state.activePresetId);
  }

  function renderPresetReadout(presetId) {
    var p = PRESETS.find(function (x) { return x.id === presetId; }) || PRESETS[0];
    document.getElementById('monera-preset-name').textContent = p.name[state.lang];
    document.getElementById('monera-preset-desc').textContent = p.desc[state.lang];
    var chips = document.getElementById('monera-preset-chips');
    chips.innerHTML = '';
    var baseOct = getDemoOctave();
    p.steps.forEach(function (s, idx) {
      var step = s % 24;
      var oct = baseOct + Math.floor(s / 24);
      var n = NOTES[step];
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.dataset.chipIdx = String(idx);
      chip.className = 'monera-note-chip' + (n.isMicro ? ' is-micro' : '');
      chip.innerHTML = '<span>' + n.monera + '</span><small>' + s + '</small>';
      chip.addEventListener('click', function () {
        playNote(step, oct, 0.8);
        flashKey(step, oct, 300);
        updateInspector(step, oct);
      });
      chips.appendChild(chip);
    });
  }

  function playPreset(presetId) {
    var p = PRESETS.find(function (x) { return x.id === presetId; });
    if (!p) return;
    stopPlayback();
    state.activePresetId = presetId;
    renderPresets();
    var baseOct = getDemoOctave();
    var stopBtn = document.getElementById('monera-preset-stop');

    if (p.type === 'chord') {
      var gainScale = Math.min(0.62, 1.35 / p.steps.length);
      p.steps.forEach(function (s, idx) {
        var step = s % 24;
        var oct = baseOct + Math.floor(s / 24);
        schedule(function () {
          playNote(step, oct, 1.5, gainScale);
          var key = keyMap.get(oct + '_' + step);
          if (key) key.classList.add('is-preset-note');
          var chip = document.querySelector('#monera-preset-chips [data-chip-idx="' + idx + '"]');
          if (chip) chip.classList.add('is-active');
        }, idx * 45);
      });
      updateInspector(p.steps[0] % 24, baseOct);
      schedule(clearHighlights, 1600);
    } else {
      if (stopBtn) stopBtn.hidden = false;
      p.steps.forEach(function (s, idx) {
        var step = s % 24;
        var oct = baseOct + Math.floor(s / 24);
        var isLast = idx === p.steps.length - 1;
        schedule(function () {
          clearHighlights();
          playNote(step, oct, isLast ? 0.95 : 0.62);
          flashKey(step, oct, isLast ? 700 : 260);
          var key = keyMap.get(oct + '_' + step);
          if (key) key.classList.add('is-preset-note');
          var chip = document.querySelector('#monera-preset-chips [data-chip-idx="' + idx + '"]');
          if (chip) chip.classList.add('is-active');
          updateInspector(step, oct);
          if (isLast) {
            schedule(function () {
              clearHighlights();
              if (stopBtn) stopBtn.hidden = true;
            }, 900);
          }
        }, idx * 310);
      });
    }
  }

  /* --------------------------------------------------------------------------
   * ASCII Text Score Player
   * ----------------------------------------------------------------------- */
  function renderMmlTokens(items) {
    var wrap = document.getElementById('monera-mml-tokens');
    if (!wrap) return;
    wrap.innerHTML = '';
    items.forEach(function (it, idx) {
      var span = document.createElement('span');
      span.className = 'monera-mml-tok' + (it.rest ? ' is-rest' : '');
      span.dataset.tokIdx = String(idx);
      span.textContent = it.rest ? '·' : (NOTES[it.step].monera + it.octave);
      wrap.appendChild(span);
    });
  }

  function playMml() {
    var input = document.getElementById('monera-mml-input');
    if (!input) return;
    var parsed = parseTextScore(input.value);
    if (!parsed.items.length) {
      showToast(t('mml.empty'));
      return;
    }
    if (parsed.bad.length) {
      showToast(t('mml.badToken') + parsed.bad.join(', '));
    }

    stopPlayback();
    renderMmlTokens(parsed.items);
    var stopBtn = document.getElementById('monera-mml-stop');
    if (stopBtn) stopBtn.hidden = false;

    parsed.items.forEach(function (it, idx) {
      var isLast = idx === parsed.items.length - 1;
      schedule(function () {
        clearHighlights();
        var tokEl = document.querySelector('#monera-mml-tokens [data-tok-idx="' + idx + '"]');
        if (tokEl) tokEl.classList.add('is-active');
        if (!it.rest) {
          playNote(it.step, it.octave, 0.55);
          flashKey(it.step, it.octave, 250);
          updateInspector(it.step, it.octave);
        }
        if (isLast) {
          schedule(function () {
            clearHighlights();
            if (stopBtn) stopBtn.hidden = true;
          }, 550);
        }
      }, idx * 300);
    });
  }

  /* --------------------------------------------------------------------------
   * Trainer (12-EDO <-> Monera + Ear Intro)
   * ----------------------------------------------------------------------- */
  function renderMastery() {
    var grid = document.getElementById('trainer-mastery-grid');
    if (!grid) return;
    grid.innerHTML = '';
    NOTES.forEach(function (n) {
      var cell = document.createElement('div');
      cell.className = 'monera-mastery-cell' + (n.isMicro ? ' is-micro' : '') + (state.mastery.has(n.index) ? ' is-done' : '');
      cell.textContent = n.monera;
      grid.appendChild(cell);
    });
    document.getElementById('trainer-mastery-count').textContent = state.mastery.size + ' / 24';
  }

  function updateTrainerStats() {
    document.getElementById('trainer-streak').textContent = 'STREAK ' + state.trainerStreak;
    document.getElementById('trainer-score').textContent = state.trainerRight + ' / ' + state.trainerTotal;
  }

  function buildPool() {
    return state.trainerScope === 12
      ? NOTES.filter(function (n) { return !n.isMicro; })
      : NOTES.slice();
  }

  function playTrainerPrompt(auto) {
    if (!state.trainerTarget) return;
    if (state.trainerMode === 'ear') {
      playNote(0, 4, 0.65);
      schedule(function () {
        playNote(state.trainerTarget.index, 4, 0.9);
      }, 720);
    } else if (!auto) {
      playNote(state.trainerTarget.index, 4, 0.85);
    }
  }

  function newQuestion(autoPlay) {
    state.trainerAnswered = false;
    var pool = buildPool();
    var target = pool[Math.floor(Math.random() * pool.length)];
    if (state.trainerTarget && target.index === state.trainerTarget.index && pool.length > 1) {
      target = pool[(pool.indexOf(target) + 1) % pool.length];
    }
    state.trainerTarget = target;

    var choices = [target];
    var used = new Set([target.index]);
    while (choices.length < 4) {
      var cand = pool[Math.floor(Math.random() * pool.length)];
      if (!used.has(cand.index)) {
        used.add(cand.index);
        choices.push(cand);
      }
    }
    choices.sort(function () { return Math.random() - 0.5; });
    state.trainerChoices = choices;

    renderTrainerQuestion();
    if (autoPlay && state.trainerMode === 'ear') playTrainerPrompt(true);
  }

  function renderTrainerQuestion() {
    var tgt = state.trainerTarget;
    if (!tgt) return;

    var kicker = document.getElementById('trainer-prompt-kicker');
    var big = document.getElementById('trainer-prompt-big');
    var sub = document.getElementById('trainer-prompt-sub');
    var replay = document.getElementById('trainer-replay-btn');
    var nextBtn = document.getElementById('trainer-next-btn');
    var fb = document.getElementById('trainer-feedback');

    if (state.trainerMode === 'toMonera') {
      kicker.textContent = t('trainer.promptToMonera');
      big.textContent = tgt.legacy;
      sub.textContent = tgt.cents + '¢ · ' + tgt.kr;
      replay.textContent = t('trainer.replay');
    } else if (state.trainerMode === 'toStd') {
      kicker.textContent = t('trainer.promptToStd');
      big.textContent = tgt.monera;
      sub.textContent = 'STEP ' + tgt.index + ' · ' + tgt.abbr;
      replay.textContent = t('trainer.replay');
    } else {
      kicker.textContent = t('trainer.promptEar');
      big.textContent = state.trainerAnswered ? tgt.monera : t('trainer.earBig');
      sub.textContent = state.trainerAnswered ? (tgt.legacy + ' · ' + tgt.cents + '¢') : t('trainer.earSub');
      replay.textContent = t('trainer.replayEar');
    }

    nextBtn.hidden = !state.trainerAnswered;
    if (!state.trainerAnswered) fb.hidden = true;

    var wrap = document.getElementById('trainer-choices');
    wrap.innerHTML = '';
    state.trainerChoices.forEach(function (c) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.step = String(c.index);
      btn.className = 'monera-choice-btn';
      if (state.trainerMode === 'toStd') {
        btn.innerHTML = '<strong>' + c.legacy + '</strong><span>' + c.cents + '¢ · ' + c.kr + '</span>';
      } else {
        btn.innerHTML = '<strong>' + c.monera + '</strong><span>' + (state.trainerMode === 'ear' ? ('STEP ' + c.index) : c.abbr) + '</span>';
      }
      btn.disabled = state.trainerAnswered;
      btn.addEventListener('click', function () { answerTrainer(c); });
      wrap.appendChild(btn);
    });
  }

  function answerTrainer(choice) {
    if (state.trainerAnswered || !state.trainerTarget) return;
    state.trainerAnswered = true;
    state.trainerTotal++;
    var tgt = state.trainerTarget;
    var ok = choice.index === tgt.index;
    if (ok) {
      state.trainerRight++;
      state.trainerStreak++;
      state.mastery.add(tgt.index);
      saveMastery();
      renderMastery();
    } else {
      state.trainerStreak = 0;
    }
    updateTrainerStats();
    playNote(tgt.index, 4, 0.8);

    document.querySelectorAll('#trainer-choices .monera-choice-btn').forEach(function (b) {
      b.disabled = true;
      var s = Number(b.dataset.step);
      if (s === tgt.index) b.classList.add('is-correct');
      else if (s === choice.index && !ok) b.classList.add('is-wrong');
    });

    var fb = document.getElementById('trainer-feedback');
    fb.hidden = false;
    fb.className = 'monera-trainer-feedback ' + (ok ? 'is-ok' : 'is-bad');
    fb.textContent = t(ok ? 'trainer.ok' : 'trainer.bad', {
      monera: tgt.monera,
      legacy: tgt.legacy,
      cents: tgt.cents,
      freq: noteFreq(tgt.index, 4).toFixed(1)
    });

    if (state.trainerMode === 'ear') {
      document.getElementById('trainer-prompt-big').textContent = tgt.monera;
      document.getElementById('trainer-prompt-sub').textContent = tgt.legacy + ' · ' + tgt.cents + '¢';
    }
    document.getElementById('trainer-next-btn').hidden = false;
  }

  /* --------------------------------------------------------------------------
   * Language Application & Boot
   * ----------------------------------------------------------------------- */
  function applyLang(lang) {
    state.lang = lang === 'en' ? 'en' : 'ko';
    saveLang(state.lang);
    document.documentElement.lang = state.lang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll('[data-lang-badge]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-lang-badge') === state.lang);
    });

    var hintBtn = document.getElementById('monera-hint-toggle');
    if (hintBtn) hintBtn.textContent = t(state.showHints ? 'kb.hintToggleOn' : 'kb.hintToggleOff');

    renderKeyboard(true);
    renderRefTable();
    renderPresets();
    renderTrainerQuestion();
  }

  function init() {
    renderHeroStrip();
    renderMastery();
    updateTrainerStats();
    applyLang(state.lang);
    renderMmlTokens(parseTextScore(document.getElementById('monera-mml-input').value).items);
    newQuestion(false);
    preloadGrandOctaves([4]);

    document.getElementById('lang-toggle').addEventListener('click', function () {
      applyLang(state.lang === 'ko' ? 'en' : 'ko');
    });

    document.getElementById('monera-oct-down').addEventListener('click', function () {
      stopPlayback();
      state.userShifted = true;
      state.startOctave = Math.max(2, state.startOctave - 1);
      renderKeyboard(true);
    });
    document.getElementById('monera-oct-up').addEventListener('click', function () {
      stopPlayback();
      state.userShifted = true;
      state.startOctave = Math.min(7 - state.visibleOctaves, state.startOctave + 1);
      renderKeyboard(true);
    });
    document.getElementById('monera-hint-toggle').addEventListener('click', function (e) {
      state.showHints = !state.showHints;
      e.currentTarget.classList.toggle('is-active', state.showHints);
      e.currentTarget.setAttribute('aria-pressed', String(state.showHints));
      e.currentTarget.textContent = t(state.showHints ? 'kb.hintToggleOn' : 'kb.hintToggleOff');
      renderKeyboard(true);
    });
    document.getElementById('monera-ab-btn').addEventListener('click', function () {
      stopPlayback();
      var o = getDemoOctave();
      playNote(0, o, 0.75);
      flashKey(0, o, 650);
      updateInspector(0, o);
      schedule(function () {
        playNote(1, o, 0.9);
        flashKey(1, o, 800);
        updateInspector(1, o);
      }, 850);
    });

    document.getElementById('monera-preset-stop').addEventListener('click', stopPlayback);
    document.getElementById('monera-mml-play').addEventListener('click', playMml);
    document.getElementById('monera-mml-stop').addEventListener('click', stopPlayback);
    document.getElementById('monera-mml-input').addEventListener('input', function (e) {
      renderMmlTokens(parseTextScore(e.target.value).items);
    });
    document.querySelectorAll('[data-mml-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = MML_EXAMPLES[btn.dataset.mmlPreset] || '';
        document.getElementById('monera-mml-input').value = val;
        playMml();
      });
    });

    document.querySelectorAll('[data-tmode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.trainerMode = btn.dataset.tmode;
        document.querySelectorAll('[data-tmode]').forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        newQuestion(true);
      });
    });
    document.querySelectorAll('[data-tscope]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.trainerScope = Number(btn.dataset.tscope);
        document.querySelectorAll('[data-tscope]').forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        newQuestion(false);
      });
    });
    document.getElementById('trainer-replay-btn').addEventListener('click', function () {
      playTrainerPrompt(false);
    });
    document.getElementById('trainer-next-btn').addEventListener('click', function () {
      newQuestion(true);
    });
    document.getElementById('trainer-reset-mastery').addEventListener('click', function () {
      state.mastery.clear();
      saveMastery();
      renderMastery();
      showToast(t('trainer.resetDone'));
    });

    window.addEventListener('resize', function () {
      renderKeyboard(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
