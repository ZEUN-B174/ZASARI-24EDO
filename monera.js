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
    { index: 14, monera: 'ju',   base: 'ju',  abbr: 'J',  alt: "J",  std: 'G',   legacy: 'G',   kr: '솔',           cents: 700,  isMicro: false },
    { index: 15, monera: 'ju#',  base: 'ju',  abbr: 'J#', alt: "J'", std: 'G+¼', legacy: 'G‡',  kr: '솔 +¼',        cents: 750,  isMicro: true  },
    { index: 16, monera: 'vo',   base: 'vo',  abbr: 'V',  alt: "V",  std: 'G#',  legacy: 'G#',  kr: '솔# / 라b',    cents: 800,  isMicro: false },
    { index: 17, monera: 'vo#',  base: 'vo',  abbr: 'V#', alt: "V'", std: 'G+¾', legacy: 'G#‡', kr: '솔 +¾',        cents: 850,  isMicro: true  },
    { index: 18, monera: 'ka',   base: 'ka',  abbr: 'K',  alt: "K",  std: 'A',   legacy: 'A',   kr: '라',           cents: 900,  isMicro: false },
    { index: 19, monera: 'ka#',  base: 'ka',  abbr: 'K#', alt: "K'", std: 'A+¼', legacy: 'A‡',  kr: '라 +¼',        cents: 950,  isMicro: true  },
    { index: 20, monera: 'di',   base: 'di',  abbr: 'D',  alt: "D",  std: 'A#',  legacy: 'A#',  kr: '라# / 시b',    cents: 1000, isMicro: false },
    { index: 21, monera: 'di#',  base: 'di',  abbr: 'D#', alt: "D'", std: 'A+¾', legacy: 'A#‡', kr: '라 +¾',        cents: 1050, isMicro: true  },
    { index: 22, monera: 'ze',   base: 'ze',  abbr: 'Z',  alt: "Z",  std: 'B',   legacy: 'B',   kr: '시',           cents: 1100, isMicro: false },
    { index: 23, monera: 'ze#',  base: 'ze',  abbr: 'Z#', alt: "Z'", std: 'B+¼', legacy: 'B‡',  kr: '시 +¼ (중립)', cents: 1150, isMicro: true  }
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
    { id: 'hijaz24',      type: 'scale', steps: [0, 2, 8, 10, 14, 17, 20, 24],  name: { ko: '히자즈 (Hijaz 24)', en: 'Hijaz (24-EDO)' },     desc: { ko: '아래 Jins Hijaz(ne–pi) + 위 Jins Rast(vo# 850¢) 정석 마캄 히자즈', en: 'Classic Maqam Hijaz: Jins Hijaz (ne–pi) + Upper Jins Rast (vo# 850¢)' } }
  ];

  var MML_EXAMPLES = {
    hijaz: 'mo4 ne4 pi4 ta4 ju4 vo#4 di4 mo5 - ta4 pi4 ne4 mo4',
    rast: 'mo4 ra4 fe#4 ta4 ju4 ka4 di#4 mo5 - di#4 ju4 fe#4 mo4',
    neutral: 'mo4 fe#4 ju4 mo5 - fe#4 ju4 mo4 - pi4 ta#4 ju4 di4'
  };

  /* --------------------------------------------------------------------------
   * Interactive Guide Episodes (Extensible · Zero TTS · Live 24-EDO Audio)
   * ----------------------------------------------------------------------- */
  function makeScaleChapter(cfg) {
    var scaleSteps = cfg.steps;
    var hlSet = new Set(cfg.highlights || []);
    var notesMap = cfg.noteSubs || {};
    var noteMs = cfg.noteMs || 780;
    var lastMs = cfg.lastMs || 1200;
    var noteDur = cfg.noteDur || 1.15;
    var featureDur = cfg.featureDur || 1.45;
    var echoMs = cfg.echoMs || 680;
    var echoLastMs = cfg.echoLastMs || 1150;
    var restMs = cfg.restMs || 750;
    var repeatEach = cfg.repeatEach || 1;
    var firstHitMs = cfg.firstHitMs || 2400;
    var secondHitMs = cfg.secondHitMs || 1600;
    var firstDur = cfg.firstDur || 2.0;
    var events = [];

    scaleSteps.forEach(function (step, idx) {
      var isFeature = hlSet.has(step);
      var isLast = idx === scaleSteps.length - 1;
      var subText = notesMap[step] || (idx === 0 ? cfg.intro : null);
      if (repeatEach === 2) {
        events.push({
          type: 'note',
          step: step,
          stripIdx: idx,
          isFeature: isFeature,
          ms: firstHitMs,
          dur: firstDur,
          sub: subText
        });
        events.push({
          type: 'note',
          step: step,
          stripIdx: idx,
          isFeature: isFeature,
          ms: isLast ? lastMs : secondHitMs,
          dur: (isFeature || isLast) ? featureDur : noteDur,
          sub: subText
        });
      } else {
        events.push({
          type: 'note',
          step: step,
          stripIdx: idx,
          isFeature: isFeature,
          ms: isLast ? lastMs : noteMs,
          dur: (isFeature || isLast) ? featureDur : noteDur,
          sub: subText
        });
      }
    });

    if (cfg.echo && cfg.echo.length) {
      cfg.echo.forEach(function (step, eIdx) {
        var isFeature = hlSet.has(step);
        var sIdx = scaleSteps.indexOf(step);
        var isEchoLast = eIdx === cfg.echo.length - 1;
        events.push({
          type: 'echo',
          step: step,
          stripIdx: sIdx,
          isFeature: isFeature,
          ms: isEchoLast ? echoLastMs : echoMs,
          dur: isEchoLast ? featureDur : noteDur,
          sub: cfg.echoSub || null
        });
      });
    }

    events.push({ type: 'rest', ms: restMs, sub: cfg.outro || null });

    return {
      id: cfg.id,
      system: cfg.system || '12-EDO',
      isMicro: Boolean(cfg.isMicro),
      title: cfg.title,
      focus: cfg.focus,
      scaleSteps: scaleSteps,
      highlights: cfg.highlights || [],
      calloutType: cfg.calloutType || 'feature',
      intro: cfg.intro,
      events: events
    };
  }

  function buildMicroAbEvents(pairs, outroSub) {
    var events = [];
    pairs.forEach(function (pair, pIdx) {
      var baseIdx = pIdx * 2;
      var microIdx = baseIdx + 1;
      var isLastPair = pIdx === pairs.length - 1;
      events.push({
        type: 'note',
        step: pair.baseStep,
        stripIdx: baseIdx,
        isFeature: false,
        ms: 1200,
        dur: 1.35,
        sub: pair.baseSub
      });
      events.push({
        type: 'note',
        step: pair.microStep,
        stripIdx: microIdx,
        isFeature: true,
        ms: isLastPair ? 2000 : 1750,
        dur: 1.85,
        sub: pair.microSub
      });
    });
    events.push({ type: 'rest', ms: 900, sub: outroSub || null });
    return events;
  }

  var GUIDE_EPISODES = [
    {
      id: 'ep1',
      code: 'EP.01',
      title: { ko: '모네라 음 짚어보기', en: 'Monera Pitch Walkthrough' },
      meta: { ko: '3챕터 · CH 01만 2회 반복', en: '3 chapters · CH 01 2× repeat' },
      chapters: [
        makeScaleChapter({
          id: 'ch-chromatic',
          system: '12-EDO',
          calloutType: 'anchor',
          title: { ko: '12개 기본음 반음계', en: '12 Base Chromatic Scale' },
          focus: { ko: '모두 고유 초성 (m → z) · 2회씩', en: 'Unique initials (m → z) · 2×' },
          steps: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24],
          highlights: [0, 14, 24],
          repeatEach: 2,
          firstHitMs: 2400,
          secondHitMs: 2000,
          lastMs: 2400,
          firstDur: 2.0,
          noteDur: 1.65,
          featureDur: 1.85,
          restMs: 900,
          intro: {
            ko: '12개 기본음을 아래에서 위로 두 번씩 천천히 짚어봅니다.',
            en: 'Stepping slowly through all 12 base pitches, twice each.'
          },
          noteSubs: {
            0:  { ko: 'mo4 (C4 · 도 · 0¢) — 초성 m (기준음)', en: 'mo4 (C4 · Do · 0¢) — initial m (tonic)' },
            2:  { ko: 'ne4 (C#4 · 도# · 100¢) — 초성 n', en: 'ne4 (C#4 · 100¢) — initial n' },
            4:  { ko: 'ra4 (D4 · 레 · 200¢) — 초성 r', en: 'ra4 (D4 · Re · 200¢) — initial r' },
            6:  { ko: 'fe4 (D#4 · 레# · 300¢) — 초성 f', en: 'fe4 (D#4 · 300¢) — initial f' },
            8:  { ko: 'pi4 (E4 · 미 · 400¢) — 초성 p', en: 'pi4 (E4 · Mi · 400¢) — initial p' },
            10: { ko: 'ta4 (F4 · 파 · 500¢) — 초성 t', en: 'ta4 (F4 · Fa · 500¢) — initial t' },
            12: { ko: 'lo4 (F#4 · 파# · 600¢) — 초성 l', en: 'lo4 (F#4 · 600¢) — initial l' },
            14: { ko: 'ju4 (G4 · 솔 · 700¢) — 초성 j (완전5도)', en: 'ju4 (G4 · Sol · 700¢) — initial j (P5)' },
            16: { ko: 'vo4 (G#4 · 솔# · 800¢) — 초성 v', en: 'vo4 (G#4 · 800¢) — initial v' },
            18: { ko: 'ka4 (A4 · 라 · 900¢) — 초성 k (440 Hz)', en: 'ka4 (A4 · La · 900¢) — initial k (440 Hz)' },
            20: { ko: 'di4 (A#4 · 라# · 1000¢) — 초성 d', en: 'di4 (A#4 · 1000¢) — initial d' },
            22: { ko: 'ze4 (B4 · 시 · 1100¢) — 초성 z', en: 'ze4 (B4 · Ti · 1100¢) — initial z' },
            24: { ko: 'mo5 (C5 · 높은 도 · 1200¢) — 한 옥타브 위', en: 'mo5 (C5 · 1200¢) — one octave up' }
          }
        }),
        makeScaleChapter({
          id: 'ch-diatonic',
          system: '12-EDO',
          calloutType: 'anchor',
          title: { ko: '흰건반 7음 — 도레미파를 Monera로', en: '7 White Keys in Monera' },
          focus: { ko: 'mo · ra · pi · ta · ju · ka · ze', en: 'mo · ra · pi · ta · ju · ka · ze' },
          steps: [0, 4, 8, 10, 14, 18, 22, 24],
          highlights: [0, 8, 14, 22],
          noteMs: 1400,
          lastMs: 1900,
          noteDur: 1.55,
          featureDur: 1.8,
          restMs: 900,
          intro: {
            ko: '익숙한 도레미파솔라시도(흰건반)를 천천히 한 번씩 모네라로 확인합니다.',
            en: 'Matching each familiar white key to its Monera syllable.'
          },
          noteSubs: {
            0:  { ko: '도 = mo4 (C4 · 0¢) — 기준음', en: 'Do = mo4 (C4 · 0¢) — Tonic' },
            4:  { ko: '레 = ra4 (D4 · 200¢) — 장2도', en: 'Re = ra4 (D4 · 200¢) — Major 2nd' },
            8:  { ko: '미 = pi4 (E4 · 400¢) — 장3도', en: 'Mi = pi4 (E4 · 400¢) — Major 3rd' },
            10: { ko: '파 = ta4 (F4 · 500¢) — 완전4도', en: 'Fa = ta4 (F4 · 500¢) — Perfect 4th' },
            14: { ko: '솔 = ju4 (G4 · 700¢) — 완전5도', en: 'Sol = ju4 (G4 · 700¢) — Perfect 5th' },
            18: { ko: '라 = ka4 (A4 · 900¢) — 장6도 (440 Hz)', en: 'La = ka4 (A4 · 900¢) — Major 6th (440 Hz)' },
            22: { ko: '시 = ze4 (B4 · 1100¢) — 장7도 (이끈음)', en: 'Ti = ze4 (B4 · 1100¢) — Major 7th' },
            24: { ko: '도 = mo5 (C5 · 1200¢) — 옥타브', en: 'Do = mo5 (C5 · 1200¢) — Octave' }
          }
        }),
        {
          id: 'ch-micro-ab',
          system: '24-EDO',
          isMicro: true,
          title: { ko: '사분음 # (+50¢) A/B 짚어보기', en: 'Quarter-Tone # (+50¢) A/B' },
          focus: { ko: '기본음 → +50¢ 올림', en: 'Base → +50¢ comparison' },
          scaleSteps: [0, 1, 2, 3, 6, 7, 10, 11, 16, 17, 20, 21],
          highlights: [1, 3, 7, 11, 17, 21],
          intro: {
            ko: '이제 모네라의 핵심인 #(정확히 +50¢)을 기본음과 짝지어 여유 있게 들어봅니다.',
            en: 'Compare each base pitch with its exact +50¢ # partner at a relaxed pace.'
          },
          events: buildMicroAbEvents([
            {
              baseStep: 0, microStep: 1,
              baseSub: { ko: 'mo4 (C4 · 0¢) — 먼저 기준 기본음.', en: 'mo4 (C4 · 0¢) — Base pitch.' },
              microSub: { ko: 'mo#4 (C+¼ · 50¢) — 도보다 반의 반음 높습니다.', en: 'mo#4 (C+¼ · 50¢) — A quarter-tone above C.' }
            },
            {
              baseStep: 2, microStep: 3,
              baseSub: { ko: 'ne4 (C#4 · 100¢) — 기본 반음.', en: 'ne4 (C#4 · 100¢) — Base semitone.' },
              microSub: { ko: 'ne#4 (C+¾ · 150¢) — 바야티·히자즈의 중립 2도.', en: 'ne#4 (C+¾ · 150¢) — Neutral 2nd in Bayati/Hijaz.' }
            },
            {
              baseStep: 6, microStep: 7,
              baseSub: { ko: 'fe4 (D#4 · 300¢) — 단3도.', en: 'fe4 (D#4 · 300¢) — Minor 3rd.' },
              microSub: { ko: 'fe#4 (D+¾ · 350¢) — 단3도와 장3도 사이의 중립 3도.', en: 'fe#4 (D+¾ · 350¢) — Neutral 3rd between m3 and M3.' }
            },
            {
              baseStep: 10, microStep: 11,
              baseSub: { ko: 'ta4 (F4 · 500¢) — 완전4도.', en: 'ta4 (F4 · 500¢) — Perfect 4th.' },
              microSub: { ko: 'ta#4 (F+¼ · 550¢) — 11배음(약 551¢) 근사음.', en: 'ta#4 (F+¼ · 550¢) — Close to the 11th harmonic.' }
            },
            {
              baseStep: 16, microStep: 17,
              baseSub: { ko: 'vo4 (G#4 · 800¢) — 단6도.', en: 'vo4 (G#4 · 800¢) — Minor 6th.' },
              microSub: { ko: 'vo#4 (G+¾ · 850¢) — 중립 6도.', en: 'vo#4 (G+¾ · 850¢) — Neutral 6th.' }
            },
            {
              baseStep: 20, microStep: 21,
              baseSub: { ko: 'di4 (A#4 · 1000¢) — 단7도.', en: 'di4 (A#4 · 1000¢) — Minor 7th.' },
              microSub: { ko: 'di#4 (A+¾ · 1050¢) — 라스트의 중립 7도.', en: 'di#4 (A+¾ · 1050¢) — Neutral 7th of Rast.' }
            }
          ], { ko: 'EP.01 완료! 다음 EP.02에서 익숙한 교회선법으로 귀를 정리합니다.', en: 'EP.01 done! Next, EP.02 walks through the church modes.' })
        }
      ]
    },
    {
      id: 'ep2',
      code: 'EP.02',
      title: { ko: '교회선법 7 + 프리지안 도미넌트', en: '7 Church Modes + Phrygian Dom.' },
      meta: { ko: '8챕터 · 12-EDO 기준', en: '8 chapters · 12-EDO' },
      chapters: [
        makeScaleChapter({
          id: 'mode-ionian',
          system: '12-EDO',
          title: { ko: '이오니안 (Ionian)', en: 'Ionian' },
          focus: { ko: '특징음: ta (♮4) · ze (♮7)', en: 'Focus: ta (♮4) · ze (♮7)' },
          steps: [0, 4, 8, 10, 14, 18, 22, 24],
          highlights: [10, 22],
          intro: { ko: '표준 장음계. mo4 기준 밝고 안정적인 뼈대입니다.', en: 'The standard major scale — bright and resolved.' },
          noteSubs: {
            10: { ko: 'ta4 (500¢) — 리디안(#4)과 구별되는 완전4도.', en: 'ta4 (500¢) — Natural 4th distinguishing Ionian from Lydian.' },
            22: { ko: 'ze4 (1100¢) — 믹솔리디안(♭7)과 구별되는 장7도.', en: 'ze4 (1100¢) — Major 7th distinguishing Ionian from Mixolydian.' }
          },
          echo: [0, 8, 10, 14, 22, 24],
          echoSub: { ko: '특징음 확인: 완전4도 ta4 · 장7도 ze4.', en: 'Recap: natural 4th ta4 & major 7th ze4.' }
        }),
        makeScaleChapter({
          id: 'mode-dorian',
          system: '12-EDO',
          title: { ko: '도리안 (Dorian)', en: 'Dorian' },
          focus: { ko: '특징음: ka (♮6 · 900¢)', en: 'Focus: ka (♮6 · 900¢)' },
          steps: [0, 4, 6, 10, 14, 18, 20, 24],
          highlights: [18],
          intro: { ko: '단3도(fe)인데 6도(ka)가 열려 있어 세련되고 쓸쓸한 분위기.', en: 'Minor 3rd (fe) paired with a bright major 6th (ka).' },
          noteSubs: {
            18: { ko: 'ka4 (900¢) — 에올리안(♭6)과 구별되는 도리안의 유일한 특징음(장6도).', en: 'ka4 (900¢) — Dorian’s single characteristic major 6th.' }
          },
          echo: [0, 6, 18, 20, 24],
          echoSub: { ko: '특징음 확인: 단조 안에서 열리는 장6도 ka4.', en: 'Recap: signature raised 6th ka4.' }
        }),
        makeScaleChapter({
          id: 'mode-phrygian',
          system: '12-EDO',
          title: { ko: '프리지안 (Phrygian)', en: 'Phrygian' },
          focus: { ko: '특징음: ne (단2도 · 100¢)', en: 'Focus: ne (b2 · 100¢)' },
          steps: [0, 2, 6, 10, 14, 16, 20, 24],
          highlights: [2],
          intro: { ko: '시작부터 반음(ne4)으로 내려앉는 어둡고 긴장감 있는 선법.', en: 'Opens with an immediate half-step (ne4) for dark tension.' },
          noteSubs: {
            2: { ko: 'ne4 (100¢) — 프리지안의 상징인 단2도.', en: 'ne4 (100¢) — Signature minor 2nd.' }
          },
          echo: [0, 2, 6, 2, 0],
          echoSub: { ko: '특징음 확인: mo4 ↔ ne4 반음 왕복.', en: 'Recap: half-step pull between mo4 and ne4.' }
        }),
        makeScaleChapter({
          id: 'mode-lydian',
          system: '12-EDO',
          title: { ko: '리디안 (Lydian)', en: 'Lydian' },
          focus: { ko: '특징음: lo (증4도 · 600¢)', en: 'Focus: lo (#4 · 600¢)' },
          steps: [0, 4, 8, 12, 14, 18, 22, 24],
          highlights: [12],
          intro: { ko: '이오니안에서 4도만 반음(lo4) 올라가 붕 뜨는 신비로움을 만듭니다.', en: 'Ionian with a raised #4 (lo4) for a floating, luminous lift.' },
          noteSubs: {
            12: { ko: 'lo4 (600¢) — 리디안의 증4도.', en: 'lo4 (600¢) — Characteristic augmented 4th.' }
          },
          echo: [0, 8, 12, 14],
          echoSub: { ko: '특징음 확인: 증4도 lo4 → 완전5도 ju4 해결.', en: 'Recap: #4 lo4 resolving into P5 ju4.' }
        }),
        makeScaleChapter({
          id: 'mode-mixolydian',
          system: '12-EDO',
          title: { ko: '믹솔리디안 (Mixolydian)', en: 'Mixolydian' },
          focus: { ko: '특징음: di (단7도 · 1000¢)', en: 'Focus: di (b7 · 1000¢)' },
          steps: [0, 4, 8, 10, 14, 18, 20, 24],
          highlights: [20],
          intro: { ko: '장음계지만 7도가 단7도(di4)로 내려가 록·블루스 느낌이 납니다.', en: 'Major scale with a lowered b7 (di4) for an earthy, bluesy feel.' },
          noteSubs: {
            20: { ko: 'di4 (1000¢) — 부드럽게 풀리는 단7도.', en: 'di4 (1000¢) — Lowered minor 7th.' }
          },
          echo: [0, 8, 14, 20, 24],
          echoSub: { ko: '특징음 확인: 장3도 pi4 + 단7도 di4.', en: 'Recap: major 3rd pi4 + minor 7th di4.' }
        }),
        makeScaleChapter({
          id: 'mode-aeolian',
          system: '12-EDO',
          title: { ko: '에올리안 (Aeolian)', en: 'Aeolian' },
          focus: { ko: '특징음: vo (♭6 · 800¢)', en: 'Focus: vo (♭6 · 800¢)' },
          steps: [0, 4, 6, 10, 14, 16, 20, 24],
          highlights: [16],
          intro: { ko: '표준 자연 단음계. fe·vo·di 세 음이 차분한 단조 색깔을 만듭니다.', en: 'Natural minor — fe, vo, and di shape its calm minor color.' },
          noteSubs: {
            16: { ko: 'vo4 (800¢) — 도리안(♮6)과 구별되는 에올리안의 특징음(단6도).', en: 'vo4 (800¢) — Signature minor 6th (unlike Dorian ka).' }
          },
          echo: [0, 6, 14, 16, 20, 24],
          echoSub: { ko: '특징음 확인: 차분한 단조 색채를 결정짓는 단6도 vo4.', en: 'Recap: signature minor 6th vo4.' }
        }),
        makeScaleChapter({
          id: 'mode-locrian',
          system: '12-EDO',
          title: { ko: '로크리안 (Locrian)', en: 'Locrian' },
          focus: { ko: '특징음: ne (단2도) · lo (감5도)', en: 'Focus: ne (b2) · lo (b5)' },
          steps: [0, 2, 6, 10, 12, 16, 20, 24],
          highlights: [2, 12],
          intro: { ko: '5도까지 반음 내려간(lo4) 가장 불안정하고 어두운 교회선법.', en: 'The darkest mode — both b2 (ne4) and b5 (lo4) pull downward.' },
          noteSubs: {
            2: { ko: 'ne4 (100¢) — 단2도.', en: 'ne4 (100¢) — Minor 2nd.' },
            12: { ko: 'lo4 (600¢) — 완전5도 대신 감5도(트라이톤).', en: 'lo4 (600¢) — Diminished 5th (tritone).' }
          },
          echo: [0, 2, 6, 12, 0],
          echoSub: { ko: '특징음 확인: mo4 – fe4 – lo4 감3화음 긴장.', en: 'Recap: diminished triad mo4–fe4–lo4.' }
        }),
        makeScaleChapter({
          id: 'mode-phrygian-dom',
          system: '12-EDO',
          title: { ko: '프리지안 도미넌트 (Phrygian Dom.)', en: 'Phrygian Dominant' },
          focus: { ko: '특징음: ne (100¢) ↔ pi (400¢) 증2도', en: 'Focus: ne (100¢) ↔ pi (400¢) A2' },
          steps: [0, 2, 8, 10, 14, 16, 20, 24],
          highlights: [2, 8],
          intro: { ko: '프리지안의 3도만 장3도(pi4)로 올려 100→400¢ 증2도 도약이 생깁니다.', en: 'Phrygian with a major 3rd (pi4), creating a 300¢ augmented 2nd leap.' },
          noteSubs: {
            2: { ko: 'ne4 (100¢) — 단2도.', en: 'ne4 (100¢) — Minor 2nd.' },
            8: { ko: 'pi4 (400¢) — ne4에서 300¢ 뛰는 장3도.', en: 'pi4 (400¢) — Major 3rd, a 300¢ leap from ne4.' }
          },
          echo: [0, 2, 8, 10, 8, 2, 0],
          echoSub: { ko: '특징음 확인: 12-EDO 히자즈의 증2도(ne4 ↔ pi4).', en: 'Recap: the 12-EDO Hijaz leap (ne4 ↔ pi4).' }
        })
      ]
    },
    {
      id: 'ep3',
      code: 'EP.03',
      title: { ko: '아랍 마캄 24-EDO 선법', en: 'Arabic Maqamat · 24-EDO' },
      meta: { ko: '5챕터 · 사분음(#) 필수', en: '5 chapters · Quarter-tones' },
      chapters: [
        makeScaleChapter({
          id: 'maqam-rast',
          system: '24-EDO',
          isMicro: true,
          title: { ko: '라스트 (Maqam Rast)', en: 'Maqam Rast' },
          focus: { ko: '중립 3도 fe# (350¢) · 중립 7도 di# (1050¢)', en: 'Neutral 3rd fe# (350¢) · 7th di# (1050¢)' },
          steps: [0, 4, 7, 10, 14, 18, 21, 24],
          highlights: [7, 21],
          intro: { ko: '아랍 마캄의 대표 음계. 3도와 7도가 정확히 사분음(+50¢)으로 들어갑니다.', en: 'The cornerstone maqam — neutral 3rd (350¢) and 7th (1050¢).' },
          noteSubs: {
            7: { ko: 'fe#4 (350¢) — 단3도(fe)와 장3도(pi)의 정중앙.', en: 'fe#4 (350¢) — Dead center between minor and major 3rd.' },
            21: { ko: 'di#4 (1050¢) — 단7도(di)와 장7도(ze)의 정중앙.', en: 'di#4 (1050¢) — Dead center between m7 and M7.' }
          },
          echo: [0, 4, 7, 10, 14, 21, 24],
          echoSub: { ko: '특징음 확인: fe#4(350¢)와 di#4(1050¢)가 만드는 둥근 울림.', en: 'Recap: neutral fe#4 and di#4 color.' }
        }),
        makeScaleChapter({
          id: 'maqam-bayati',
          system: '24-EDO',
          isMicro: true,
          title: { ko: '바야티 (Maqam Bayati)', en: 'Maqam Bayati' },
          focus: { ko: '중립 2도 ne# (150¢)', en: 'Neutral 2nd ne# (150¢)' },
          steps: [0, 3, 6, 10, 14, 16, 20, 24],
          highlights: [3],
          intro: { ko: '단음계 같지만 2도가 반음도 온음도 아닌 150¢(ne#4)로 열립니다.', en: 'Minor-like, but opens with a 150¢ neutral 2nd (ne#4).' },
          noteSubs: {
            3: { ko: 'ne#4 (150¢) — ne4와 ra4 사이의 서정적 중립 2도.', en: 'ne#4 (150¢) — Lyrical neutral 2nd between ne and ra.' }
          },
          echo: [0, 3, 6, 3, 0],
          echoSub: { ko: '특징음 확인: mo4 – ne#4 – fe4 (150¢씩 등간격!).', en: 'Recap: equal 150¢ steps mo4–ne#4–fe4.' }
        }),
        makeScaleChapter({
          id: 'maqam-hijaz24',
          system: '24-EDO',
          isMicro: true,
          title: { ko: '히자즈 (Maqam Hijaz)', en: 'Maqam Hijaz (24-EDO)' },
          focus: { ko: 'ne (100¢) ↔ pi (400¢) · vo# (850¢)', en: 'ne (100¢) ↔ pi (400¢) · vo# (850¢)' },
          steps: [0, 2, 8, 10, 14, 17, 20, 24],
          highlights: [2, 8, 17],
          intro: { ko: '정석 마캄 히자즈: 아래 Jins Hijaz(ne–pi)는 그대로 두고, 위 Jins Rast의 6도만 vo#(850¢)로 올립니다.', en: 'Classic Maqam Hijaz: Jins Hijaz (ne–pi) below + Upper Jins Rast (vo# 850¢) above.' },
          noteSubs: {
            2: { ko: 'ne4 (100¢) — Jins Hijaz의 단2도.', en: 'ne4 (100¢) — Minor 2nd of Jins Hijaz.' },
            8: { ko: 'pi4 (400¢) — ne4와 300¢ 증2도 도약을 이루는 장3도.', en: 'pi4 (400¢) — Major 3rd forming the 300¢ A2 leap.' },
            17: { ko: 'vo#4 (850¢) — 프리지안 도미넌트(vo)보다 +50¢ 높은 중립 6도.', en: 'vo#4 (850¢) — Neutral 6th (+50¢ above Phrygian Dom. vo).' }
          },
          echo: [10, 8, 2, 0],
          echoSub: { ko: '특징음 확인: ta4 – pi4 – ne4 – mo4 히자즈 종지.', en: 'Recap: Hijaz cadence ta4–pi4–ne4–mo4.' }
        }),
        makeScaleChapter({
          id: 'maqam-saba',
          system: '24-EDO',
          isMicro: true,
          title: { ko: '사바 (Maqam Saba)', en: 'Maqam Saba' },
          focus: { ko: 'ne# (150¢) · pi (감4도 400¢) · ze (1100¢)', en: 'ne# (150¢) · pi (d4 400¢) · ze (1100¢)' },
          steps: [0, 3, 6, 8, 14, 16, 20, 22],
          highlights: [3, 8, 22],
          intro: { ko: '가장 애절한 마캄 중 하나. 감4도(pi4)와 1100¢로 닫히는 감8도(ze4)가 특징입니다.', en: 'Deeply poignant — features a diminished 4th (pi4) and 1100¢ top (ze4).' },
          noteSubs: {
            3: { ko: 'ne#4 (150¢) — 중립 2도.', en: 'ne#4 (150¢) — Neutral 2nd.' },
            8: { ko: 'pi4 (400¢) — fe4 바로 위 반음으로 꺾이는 감4도.', en: 'pi4 (400¢) — Diminished 4th creating Saba tension.' },
            22: { ko: 'ze4 (1100¢) — 완전옥타브(mo5)가 아니라 감8도로 끝납니다.', en: 'ze4 (1100¢) — Ends on a diminished octave instead of mo5.' }
          },
          echo: [0, 3, 6, 8, 6, 3, 0],
          echoSub: { ko: '특징음 확인: mo4 – ne#4 – fe4 – pi4 사바의 고유 색채.', en: 'Recap: Jins Saba core (mo4–ne#4–fe4–pi4).' }
        }),
        makeScaleChapter({
          id: 'maqam-sikah',
          system: '24-EDO',
          isMicro: true,
          title: { ko: '시카 (Maqam Sikah)', en: 'Maqam Sikah' },
          focus: { ko: '7음 중 5음이 사분음(#)', en: '5 of 7 degrees are #' },
          steps: [0, 3, 7, 11, 14, 17, 21, 24],
          highlights: [3, 7, 11, 17, 21],
          intro: { ko: '7음 중 5음이 #인 24-EDO 전용 느낌의 마캄. mo4 기준 인터벌로 옮겨 짚어봅니다.', en: '5 of 7 degrees carry # — transposed to mo4 to expose every 50¢ interval.' },
          noteSubs: {
            3: { ko: 'ne#4 (150¢) — 중립 2도.', en: 'ne#4 (150¢) — Neutral 2nd.' },
            7: { ko: 'fe#4 (350¢) — 중립 3도.', en: 'fe#4 (350¢) — Neutral 3rd.' },
            11: { ko: 'ta#4 (550¢) — +50¢ 4도.', en: 'ta#4 (550¢) — Raised quarter-tone 4th.' },
            17: { ko: 'vo#4 (850¢) — 중립 6도.', en: 'vo#4 (850¢) — Neutral 6th.' },
            21: { ko: 'di#4 (1050¢) — 중립 7도.', en: 'di#4 (1050¢) — Neutral 7th.' }
          },
          echo: [0, 3, 7, 11, 14],
          echoSub: { ko: '특징음 확인: 연속되는 사분음 격자의 시카 색채.', en: 'Recap: Sikah microtonal grid.' }
        })
      ]
    }
  ];

  function indexGuideEpisodes() {
    GUIDE_EPISODES.forEach(function (ep) {
      var epCursor = 0;
      ep.chapters.forEach(function (ch) {
        ch.startMs = epCursor;
        var chCursor = 0;
        ch.events.forEach(function (ev) {
          ev.startMs = chCursor;
          chCursor += ev.ms || 400;
          ev.endMs = chCursor;
        });
        ch.totalMs = chCursor;
        epCursor += chCursor;
        ch.endMs = epCursor;
      });
      ep.totalMs = epCursor;
    });
  }
  indexGuideEpisodes();

  /* --------------------------------------------------------------------------
   * Guide Song Live 24-EDO Loop Data (Monera.wav · 120 BPM · 32 bars · 64s)
   * ----------------------------------------------------------------------- */
  var SONG_TRACK_URLS = {
    vocal: './monera/Monera_vocal.wav',
    inst: './monera/Monera.wav'
  };
  var SONG_DURATION = 64.0;
  var SONG_BAR_SEC = 2.0;
  var SONG_SEC_SEC = 16.0;

  // Base 8-bar melody (7 notes/bar: ♪ ♪ ♪ ♪ ♪ ♪ ♩) in mo4 = 0 steps (pi Phrygian Dom.)
  var SONG_BASE_BARS = [
    [ 8, 22, 18, 16, 10,  8,  4], // Bar 1: pi4 ze4 ka4 vo4 ta4 pi4 ra4
    [ 8, 16, 18, 22, 18, 16, 10], // Bar 2: pi4 vo4 ka4 ze4 ka4 vo4 ta4
    [ 8, 22, 18, 16, 10,  8,  4], // Bar 3: pi4 ze4 ka4 vo4 ta4 pi4 ra4
    [28, 24, 22, 18, 16, 18, 22], // Bar 4: ra5 mo5 ze4 ka4 vo4 ka4 ze4
    [ 8, 22, 18, 16, 10,  8,  4], // Bar 5: pi4 ze4 ka4 vo4 ta4 pi4 ra4
    [ 8, 16, 18, 22, 18, 16, 10], // Bar 6: pi4 vo4 ka4 ze4 ka4 vo4 ta4
    [16, 18, 22, 32, 28, 22, 18], // Bar 7: vo4 ka4 ze4 pi5 ra5 ze4 ka4
    [16, 18, 16, 10,  4, 10,  8]  // Bar 8: vo4 ka4 vo4 ta4 ra4 ta4 pi4
  ];

  var SONG_SECTIONS = [
    {
      index: 0,
      code: 'SEC 01',
      timeRange: '0:00 – 0:16',
      shift: 0,
      isMicro: false,
      keyMonera: 'pi',
      keyStd: 'E',
      centsDelta: '0¢',
      tonicPc: 8,
      scalePcs: [8, 10, 16, 18, 22, 0, 4],
      title: { ko: 'pi (E) 프리지안 도미넌트', en: 'pi (E) Phrygian Dominant' },
      meta: { ko: '기본음 · 1–8마디', en: 'Base · Bars 1–8' },
      sub: {
        ko: '기준 조 pi(E) 프리지안 도미넌트로 시작합니다. 다음 구간에서 정확히 +50¢ 올라가 모든 음에 #이 붙습니다.',
        en: 'Opens in pi (E) Phrygian Dominant. Next section shifts +50¢ up, adding # to every pitch.'
      }
    },
    {
      index: 1,
      code: 'SEC 02',
      timeRange: '0:16 – 0:32',
      shift: 1,
      isMicro: true,
      keyMonera: 'pi#',
      keyStd: 'E+¼',
      centsDelta: '+50¢',
      tonicPc: 9,
      scalePcs: [9, 11, 17, 19, 23, 1, 5],
      title: { ko: 'pi# (E+50¢) 프리지안 도미넌트', en: 'pi# (E+50¢) Phrygian Dominant' },
      meta: { ko: '사분음 +50¢ · 9–16마디', en: 'Quarter +50¢ · Bars 9–16' },
      sub: {
        ko: '전체가 +50¢ 올라간 pi# 구간! 모네라에서 #은 오직 사분음 올림(+50¢) 전용입니다.',
        en: 'Shifted up +50¢ to pi#! In Monera, # always means exactly one quarter-tone sharp.'
      }
    },
    {
      index: 2,
      code: 'SEC 03',
      timeRange: '0:32 – 0:48',
      shift: 2,
      isMicro: false,
      keyMonera: 'ta',
      keyStd: 'F',
      centsDelta: '+100¢',
      tonicPc: 10,
      scalePcs: [10, 12, 18, 20, 0, 2, 6],
      title: { ko: 'ta (F) 프리지안 도미넌트', en: 'ta (F) Phrygian Dominant' },
      meta: { ko: '반음 +100¢ · 17–24마디', en: 'Semitone +100¢ · Bars 17–24' },
      sub: {
        ko: 'pi#에서 +50¢ 더 올라가면 ##이 아니라 새 기본음 ta(F)! 모네라 기본음 체계의 핵심 원리입니다.',
        en: 'One more +50¢ step from pi# lands on a new base name ta (F) — never double sharps!'
      }
    },
    {
      index: 3,
      code: 'SEC 04',
      timeRange: '0:48 – 1:04',
      shift: 1,
      isMicro: true,
      keyMonera: 'pi#',
      keyStd: 'E+¼',
      centsDelta: '+50¢',
      tonicPc: 9,
      scalePcs: [9, 11, 17, 19, 23, 1, 5],
      title: { ko: 'pi# (E+50¢) 프리지안 도미넌트', en: 'pi# (E+50¢) Phrygian Dominant' },
      meta: { ko: '복귀 루프 · 25–32마디', en: 'Return Loop · Bars 25–32' },
      sub: {
        ko: '다시 pi#(+50¢)로 한 스텝 내려왔다가, 1:04 끝에서 자연스럽게 SEC 01 pi로 무한 루프됩니다.',
        en: 'Steps back down to pi# (+50¢), then wraps seamlessly back into SEC 01 pi at 1:04.'
      }
    }
  ];

  // 11-white-key span covering mo4 (0) through ta#5 (35) for all 224 notes (4..34)
  var SONG_MANUALS = [
    { isUpper: true,  whites: [1, 5, 9, 11, 15, 19, 23, 25, 29, 33, 35], blacks: [[3, 1], [7, 2], [13, 4], [17, 5], [21, 6], [27, 8], [31, 9]] },
    { isUpper: false, whites: [0, 4, 8, 10, 14, 18, 22, 24, 28, 32, 34], blacks: [[2, 1], [6, 2], [12, 4], [16, 5], [20, 6], [26, 8], [30, 9]] }
  ];

  var MONERA_I18N = {
    ko: {
      'nav.concept': 'CONCEPT',
      'nav.guide': 'GUIDE',
      'nav.song': 'SONG',
      'nav.keyboard': 'KEYBOARD',
      'nav.presets': 'CHORDS & SCALES',
      'nav.trainer': 'TRAINER',
      'nav.archive': 'ARCHIVE ↩',
      'nav.archiveShort': '← HOME',
      'song.title': '모네라 가이드 송 (실시간 24-EDO 싱크)',
      'song.subTag': 'KEY FLOW',
      'song.play': '▶ 재생',
      'song.pause': '❚❚ 일시정지',
      'song.loading': '로딩 중…',
      'song.loopOn': '∞ 루프 ON',
      'song.loopOff': '∞ 루프 OFF',
      'song.engineReady': 'READY',
      'song.engineLoading': 'LOADING WAV',
      'song.engineWebAudio': 'WEB AUDIO ∞',
      'song.engineFallback': 'AUDIO TAG',
      'song.engineError': 'LOAD ERROR',
      'song.nextBar': '다음 마디 → ',
      'song.nextLoop': '루프 → BAR 01: ',
      'song.trackVocal': '보컬',
      'song.trackInst': '반주',
      'song.readySub': '▶ 재생을 누르면 모네라 가이드 송(64초 심리스 루프)에 맞춰 24-EDO 건반과 음이름이 실시간으로 따라갑니다. 재생 중에도 보컬/반주를 바로 전환할 수 있어요.',
      'song.mute': '음소거',
      'song.unmute': '음소거 해제',
      'guide.title': '인터랙티브 선법 · 음 가이드',
      'guide.subTag': 'GUIDE',
      'guide.play': '▶ 재생',
      'guide.pause': '❚❚ 일시정지',
      'guide.readySub': '▶ 재생을 누르면 음을 하나씩 짚으며 소리와 자막이 진행됩니다. 아래 음 버튼도 바로 눌러볼 수 있어요.',
      'guide.doneSub': '에피소드 끝! ▶ 재생을 다시 누르면 CH 01부터 시작합니다.',
      'guide.calloutBase': 'BASE NOTE',
      'guide.calloutAnchor': '기준음',
      'guide.calloutFeature': '★ 특징음',
      'guide.calloutMicro': '★ 사분음 +50¢',
      'guide.calloutContrast': '특징음 재확인',
      'guide.spotIdle': 'READY',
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
      'p2.desc': '모든 기본음이 m, n, r, f, p, t, l, j, v, k, d, z 서로 다른 알파벳으로 시작해 1글자 약어 충돌이 없습니다.',
      'p3.title': '인접 모음 분리',
      'p3.desc': '옥타브 경계(ze → mo)를 포함해 연속된 음끼리 모음이 겹치지 않아 발음하기 편합니다.',
      'p4.title': '단일 보조표 # (+50¢)',
      'p4.desc': '반음 개념이 기본 음이름에 흡수되었으므로, #은 오직 +50¢(사분음 올림) 전용 기호로만 씁니다.',
      'rule1.kicker': 'RULE A // OCTAVE FORMAT',
      'rule1.title': '옥타브 표기',
      'rule1.desc': '항상 음이름 + 보조표 + 옥타브 숫자 순서를 따릅니다.',
      'rule2.kicker': 'RULE B // SHORTHAND',
      'rule2.title': '1글자 약어 주의점',
      'rule2.desc': "전체 음절(fe#, di#)은 기존 12-EDO와 완전히 분리되지만, 1글자 약어(F#, D#)는 기존 샵과 모양이 겹칠 수 있습니다. 약어 위주 환경에서는 ' 또는 ^로 대체할 수 있습니다.",
      'kb.kicker': '04 // 24-EDO SOUND KEYBOARD & MAP',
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
      'mml.empty': '재생할 음을 먼저 입력하세요. (예: mo4 fe#4 ju4)',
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
      'nav.guide': 'GUIDE',
      'nav.song': 'SONG',
      'nav.keyboard': 'KEYBOARD',
      'nav.presets': 'CHORDS & SCALES',
      'nav.trainer': 'TRAINER',
      'nav.archive': 'ARCHIVE ↩',
      'nav.archiveShort': '← HOME',
      'song.title': 'Monera Guide Song (Live 24-EDO Sync)',
      'song.subTag': 'KEY FLOW',
      'song.play': '▶ Play',
      'song.pause': '❚❚ Pause',
      'song.loading': 'Loading…',
      'song.loopOn': '∞ Loop ON',
      'song.loopOff': '∞ Loop OFF',
      'song.engineReady': 'READY',
      'song.engineLoading': 'LOADING WAV',
      'song.engineWebAudio': 'WEB AUDIO ∞',
      'song.engineFallback': 'AUDIO TAG',
      'song.engineError': 'LOAD ERROR',
      'song.nextBar': 'NEXT → ',
      'song.nextLoop': 'LOOP → BAR 01: ',
      'song.trackVocal': 'VOCAL',
      'song.trackInst': 'INST',
      'song.readySub': 'Press Play to loop the 64s Monera Guide Song with live 24-EDO keyboard & note sync. Switch seamlessly between Vocal and Inst anytime.',
      'song.mute': 'Mute',
      'song.unmute': 'Unmute',
      'guide.title': 'Interactive Mode & Pitch Guide',
      'guide.subTag': 'GUIDE',
      'guide.play': '▶ Play',
      'guide.pause': '❚❚ Pause',
      'guide.readySub': 'Press Play to step through each pitch with live audio and captions. Click any note pill below to audition it.',
      'guide.doneSub': 'Episode complete! Press Play again to restart from CH 01.',
      'guide.calloutBase': 'BASE NOTE',
      'guide.calloutAnchor': 'ANCHOR NOTE',
      'guide.calloutFeature': '★ FOCUS NOTE',
      'guide.calloutMicro': '★ QUARTER +50¢',
      'guide.calloutContrast': 'RECAP',
      'guide.spotIdle': 'READY',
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
      'p2.desc': 'Every base starts with a distinct letter (m, n, r, f, p, t, l, j, v, k, d, z) for collision-free 1-letter shorthand.',
      'p3.title': 'Adjacent Vowel Separation',
      'p3.desc': 'No adjacent semitones share the same vowel — including the octave wrap from ze to mo — keeping it easy to pronounce.',
      'p4.title': 'Single Accidental # (+50¢)',
      'p4.desc': 'Because semitones live inside the 12 base names, # means strictly +50¢ (one quarter-tone sharp).',
      'rule1.kicker': 'RULE A // OCTAVE FORMAT',
      'rule1.title': 'Octave Format',
      'rule1.desc': 'Always write syllable + accidental + octave number.',
      'rule2.kicker': 'RULE B // SHORTHAND',
      'rule2.title': '1-Letter Shorthand Note',
      'rule2.desc': "Full syllables (fe#, di#) never collide with 12-EDO. In shorthand-heavy text, F#, D# may visually echo standard sharps, so ' or ^ can replace #.",
      'kb.kicker': '04 // 24-EDO SOUND KEYBOARD & MAP',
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
      'mml.empty': 'Enter at least one note first (e.g. mo4 fe#4 ju4).',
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
    // Try full syllable match first (e.g. mo4, ta#4, ka#3, ju', mo^5)
    var mFull = lower.match(/^(mo|ne|ra|fe|pi|ta|lo|ju|vo|ka|di|ze)([#'^]?)(\d?)$/);
    if (mFull) {
      var step = SYLLABLE_TO_STEP[mFull[1]] + (mFull[2] ? 1 : 0);
      var oct = mFull[3] === '' ? 4 : Number(mFull[3]);
      if (oct < 1 || oct > 7) return null;
      return { rest: false, step: step, octave: oct, raw: tok };
    }

    // Try 1-letter shorthand (e.g. M4, T'4, T^4, K#3)
    var mShort = lower.match(/^([mnrfptljvkdz])([#'^]?)(\d?)$/);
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

  var guideState = {
    epIndex: 0,
    chIndex: 0,
    evIndex: 0,
    playing: false,
    speed: 1,
    rafId: null,
    epTimeMs: 0,
    lastFrameTs: 0,
    activeEvKey: '',
    visitedStrip: new Set(),
    lastStep: null,
    lastStripIdx: -1,
    keyMap: new Map()
  };

  var songState = {
    track: 'vocal',
    playing: false,
    loading: false,
    loop: true,
    volume: 0.85,
    muted: false,
    offsetSec: 0,
    duration: SONG_DURATION,
    buffers: { vocal: null, inst: null },
    loadingPromises: { vocal: null, inst: null },
    source: null,
    gainNode: null,
    anchorCtxTime: 0,
    anchorOffset: 0,
    useFallback: false,
    fallbackAudios: { vocal: null, inst: null },
    loadToken: 0,
    rafId: null,
    secIndex: -1,
    barInSec: -1,
    noteIdx: -1,
    renderedBarKey: '',
    activeNoteKey: '',
    engineKey: 'song.engineReady',
    keyMap: new Map()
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
    stopGuide(false);
    stopSong(false);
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

    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(0.95, now + 0.004);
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
   * Interactive Guide Player (No TTS · Live 24-EDO Walkthrough)
   * ----------------------------------------------------------------------- */
  function pad2(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function getGuideEp() {
    return GUIDE_EPISODES[guideState.epIndex] || GUIDE_EPISODES[0];
  }

  function getGuideCh() {
    var ep = getGuideEp();
    return ep.chapters[guideState.chIndex] || ep.chapters[0];
  }

  function updateGuidePlayBtn() {
    var btn = document.getElementById('guide-play');
    if (!btn) return;
    btn.textContent = t(guideState.playing ? 'guide.pause' : 'guide.play');
  }

  function clearGuideActiveKeys() {
    guideState.keyMap.forEach(function (el) {
      el.classList.remove('is-current');
    });
    document.querySelectorAll('#guide-note-strip .monera-guide-pill.is-current').forEach(function (el) {
      el.classList.remove('is-current');
    });
  }

  function formatGuideTime(ms) {
    var totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
    var mins = Math.floor(totalSec / 60);
    var secs = totalSec % 60;
    return mins + ':' + (secs < 10 ? '0' + secs : secs);
  }

  function findGuidePosition(ep, timeMs) {
    var clamped = Math.max(0, Math.min(ep.totalMs, timeMs));
    for (var ci = 0; ci < ep.chapters.length; ci++) {
      var ch = ep.chapters[ci];
      if (clamped < ch.endMs || ci === ep.chapters.length - 1) {
        var rel = Math.max(0, clamped - ch.startMs);
        for (var ei = 0; ei < ch.events.length; ei++) {
          if (rel < ch.events[ei].endMs || ei === ch.events.length - 1) {
            return { chIndex: ci, evIndex: ei };
          }
        }
        return { chIndex: ci, evIndex: 0 };
      }
    }
    return { chIndex: 0, evIndex: 0 };
  }

  function stopGuide(resetVisual) {
    if (guideState.rafId !== null) {
      cancelAnimationFrame(guideState.rafId);
      guideState.rafId = null;
    }
    guideState.playing = false;
    updateGuidePlayBtn();
    if (resetVisual) {
      guideState.activeEvKey = '';
      clearGuideActiveKeys();
    }
  }

  function stopNonGuidePlayback() {
    clearSeq();
    clearHighlights();
    var pStop = document.getElementById('monera-preset-stop');
    var mStop = document.getElementById('monera-mml-stop');
    if (pStop) pStop.hidden = true;
    if (mStop) mStop.hidden = true;
  }

  function renderGuideEpisodes() {
    var wrap = document.getElementById('guide-ep-tabs');
    if (!wrap) return;
    wrap.innerHTML = '';
    GUIDE_EPISODES.forEach(function (ep, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === guideState.epIndex));
      btn.className = 'monera-guide-ep-btn' + (idx === guideState.epIndex ? ' is-active' : '');
      btn.innerHTML =
        '<span class="monera-guide-ep-num">' + ep.code + '</span>' +
        '<strong>' + ep.title[state.lang] + '</strong>' +
        '<span class="monera-guide-ep-meta">' + ep.meta[state.lang] + '</span>';
      btn.addEventListener('click', function () {
        selectGuideEpisode(idx, false);
      });
      wrap.appendChild(btn);
    });
  }

  function renderGuideChapters() {
    var wrap = document.getElementById('guide-chapter-list');
    if (!wrap) return;
    var ep = getGuideEp();
    wrap.innerHTML = '';
    ep.chapters.forEach(function (ch, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'monera-guide-ch-btn' + (idx === guideState.chIndex ? ' is-active' : '');
      btn.innerHTML =
        '<span>CH ' + pad2(idx + 1) + ' · ' + ch.system + '</span>' +
        '<strong>' + ch.title[state.lang] + '</strong>';
      btn.addEventListener('click', function () {
        selectGuideChapter(idx, true);
      });
      wrap.appendChild(btn);
    });
  }

  function syncGuideChapterHighlight() {
    var btns = document.querySelectorAll('#guide-chapter-list .monera-guide-ch-btn');
    btns.forEach(function (btn, idx) {
      btn.classList.toggle('is-active', idx === guideState.chIndex);
    });
  }

  function renderGuideTimeline() {
    var wrap = document.getElementById('guide-timeline-segs');
    if (!wrap) return;
    var ep = getGuideEp();
    wrap.innerHTML = '';
    ep.chapters.forEach(function (ch, idx) {
      var seg = document.createElement('button');
      seg.type = 'button';
      seg.style.flexGrow = String(ch.totalMs || 1);
      seg.className = 'monera-guide-seg' +
        (idx === guideState.chIndex ? ' is-active' : '') +
        (idx < guideState.chIndex ? ' is-done' : '');
      seg.title = 'CH ' + pad2(idx + 1) + ' · ' + ch.title[state.lang];
      seg.setAttribute('aria-label', seg.title);
      var fill = document.createElement('span');
      fill.className = 'monera-guide-seg-fill';
      seg.appendChild(fill);
      seg.addEventListener('click', function (e) {
        var rect = seg.getBoundingClientRect();
        var frac = rect.width > 0 ? Math.max(0, Math.min(0.999, (e.clientX - rect.left) / rect.width)) : 0;
        seekGuideToMs(ch.startMs + frac * ch.totalMs, guideState.playing);
      });
      wrap.appendChild(seg);
    });
    updateGuideProgressVisuals();
  }

  function updateGuideProgressVisuals() {
    var ep = getGuideEp();
    var segs = document.querySelectorAll('#guide-timeline-segs .monera-guide-seg');
    var tMs = guideState.epTimeMs;
    segs.forEach(function (seg, idx) {
      var ch = ep.chapters[idx];
      if (!ch) return;
      var done = tMs >= ch.endMs;
      var active = !done && idx === guideState.chIndex;
      seg.classList.toggle('is-active', active);
      seg.classList.toggle('is-done', done);
      var fill = seg.querySelector('.monera-guide-seg-fill');
      if (!fill) return;
      var ratio = 0;
      if (done) ratio = 1;
      else if (tMs > ch.startMs && ch.totalMs > 0) {
        ratio = Math.min(1, (tMs - ch.startMs) / ch.totalMs);
      }
      fill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    });
    var counter = document.getElementById('guide-counter');
    if (counter) {
      counter.textContent = formatGuideTime(tMs) + ' / ' + formatGuideTime(ep.totalMs);
    }
  }

  function renderGuideMiniKb() {
    var kb = document.getElementById('guide-mini-kb');
    if (!kb) return;
    kb.innerHTML = '';
    guideState.keyMap.clear();

    var totalWhites = 8;
    var u = 100 / totalWhites;
    var bw = (0.64 * 100) / totalWhites;

    MANUALS.forEach(function (m) {
      var row = document.createElement('div');
      row.className = 'monera-guide-kb-row';

      var badge = document.createElement('div');
      badge.className = 'monera-guide-kb-badge ' + (m.isUpper ? 'is-upper' : 'is-lower');
      badge.innerHTML = m.isUpper ? '<span>+50¢</span><span>#</span>' : '<span>BASE</span><span>Monera</span>';
      row.appendChild(badge);

      var keys = document.createElement('div');
      keys.className = 'monera-guide-kb-keys ' + (m.isUpper ? 'is-upper' : 'is-lower');

      function addMiniKey(absStep, cls, left, width) {
        var n = NOTES[absStep % 24];
        var oct = 4 + Math.floor(absStep / 24);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'monera-gpk ' + cls;
        btn.style.left = left + '%';
        btn.style.width = width + '%';
        btn.title = n.monera + oct + ' (' + n.std + oct + ', ' + n.cents + '¢)';
        var label = (n.index === 0 || n.index === 1) ? n.monera + oct : n.monera;
        btn.innerHTML = '<span class="monera-gpk-sym">' + label + '</span>';
        btn.addEventListener('click', function () {
          stopGuide(false);
          stopSong(false);
          stopNonGuidePlayback();
          var ch = getGuideCh();
          var sIdx = ch.scaleSteps.indexOf(absStep);
          var isFeature = ch.highlights.indexOf(absStep) !== -1;
          auditionGuideNote(absStep, sIdx, isFeature, null, false);
        });
        guideState.keyMap.set(absStep, btn);
        keys.appendChild(btn);
      }

      m.whites.forEach(function (step, idx) {
        addMiniKey(step, m.isUpper ? 'monera-gpk-u-white' : 'monera-gpk-l-white', idx * u, u);
      });
      m.blacks.forEach(function (pair) {
        addMiniKey(pair[0], m.isUpper ? 'monera-gpk-u-black' : 'monera-gpk-l-black', pair[1] * u - bw / 2, bw);
      });
      addMiniKey(24 + m.whites[0], m.isUpper ? 'monera-gpk-u-white' : 'monera-gpk-l-white', 7 * u, u);

      row.appendChild(keys);
      kb.appendChild(row);
    });
  }

  function applyGuideSpotlight(absStep, isFeature, isContrast) {
    var spot = document.getElementById('guide-spotlight');
    var noteEl = document.getElementById('guide-spot-note');
    var metaEl = document.getElementById('guide-spot-meta');
    var calloutEl = document.getElementById('guide-spot-callout');
    var hudPitch = document.getElementById('guide-hud-pitch');
    if (!spot || !noteEl || !metaEl || !calloutEl) return;

    if (absStep === null || absStep === undefined) {
      spot.className = 'monera-guide-spotlight';
      calloutEl.textContent = t('guide.spotIdle');
      noteEl.textContent = 'mo4';
      metaEl.textContent = 'C4 · 0¢ · 261.6 Hz';
      if (hudPitch) hudPitch.textContent = t('guide.spotIdle');
      return;
    }

    var n = NOTES[absStep % 24];
    var oct = 4 + Math.floor(absStep / 24);
    var freq = noteFreq(n.index, oct);
    var totalCents = n.cents + Math.floor(absStep / 24) * 1200;

    spot.className = 'monera-guide-spotlight ' + ((isFeature || n.isMicro) ? 'is-hit-micro' : 'is-hit');
    if (isContrast) calloutEl.textContent = t('guide.calloutContrast');
    else if (n.isMicro) calloutEl.textContent = t('guide.calloutMicro');
    else if (isFeature) {
      var curCh = getGuideCh();
      calloutEl.textContent = t(curCh.calloutType === 'anchor' ? 'guide.calloutAnchor' : 'guide.calloutFeature');
    }
    else calloutEl.textContent = t('guide.calloutBase');

    noteEl.textContent = n.monera + oct;
    metaEl.textContent = n.std + oct + ' · ' + totalCents + '¢ · ' + freq.toFixed(1) + ' Hz';
    if (hudPitch) hudPitch.textContent = n.monera + oct + ' · ' + freq.toFixed(1) + ' Hz';
  }

  function auditionGuideNote(absStep, stripIdx, isFeature, subOverride, isContrast, customDur) {
    var noteStep = absStep % 24;
    var noteOct = 4 + Math.floor(absStep / 24);
    playNote(noteStep, noteOct, customDur || 0.78);

    clearGuideActiveKeys();
    guideState.lastStep = absStep;
    guideState.lastStripIdx = stripIdx;

    if (stripIdx >= 0) {
      guideState.visitedStrip.add(stripIdx);
      var pill = document.querySelector('#guide-note-strip [data-gidx="' + stripIdx + '"]');
      if (pill) {
        pill.classList.add('is-visited');
        pill.classList.add('is-current');
      }
    }

    var kEl = guideState.keyMap.get(absStep);
    if (kEl) kEl.classList.add('is-current');

    applyGuideSpotlight(absStep, isFeature, isContrast);

    var spotNoteEl = document.getElementById('guide-spot-note');
    if (spotNoteEl) {
      spotNoteEl.classList.remove('is-rehit');
      void spotNoteEl.offsetWidth;
      spotNoteEl.classList.add('is-rehit');
    }

    var subEl = document.getElementById('guide-subtitle');
    if (subEl && subOverride) {
      subEl.textContent = typeof subOverride === 'string' ? subOverride : (subOverride[state.lang] || subOverride.ko);
    }
  }

  function renderGuideChapterView(keepSubtitle) {
    var ep = getGuideEp();
    var ch = getGuideCh();

    var hudCh = document.getElementById('guide-hud-ch');
    var hudBadge = document.getElementById('guide-hud-badge');
    var titleEl = document.getElementById('guide-ch-title');
    var focusEl = document.getElementById('guide-ch-focus');
    var strip = document.getElementById('guide-note-strip');
    var subEl = document.getElementById('guide-subtitle');

    if (hudCh) hudCh.textContent = ep.code + ' · CH ' + pad2(guideState.chIndex + 1) + ' / ' + pad2(ep.chapters.length);
    if (hudBadge) {
      hudBadge.textContent = ch.system;
      hudBadge.className = 'monera-guide-badge' + (ch.isMicro ? ' is-micro' : '');
    }
    if (titleEl) titleEl.textContent = ch.title[state.lang];
    if (focusEl) focusEl.textContent = ch.focus[state.lang];

    if (strip) {
      strip.innerHTML = '';
      ch.scaleSteps.forEach(function (absStep, idx) {
        var n = NOTES[absStep % 24];
        var oct = 4 + Math.floor(absStep / 24);
        var totalCents = n.cents + Math.floor(absStep / 24) * 1200;
        var isHl = ch.highlights.indexOf(absStep) !== -1;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.gidx = String(idx);
        btn.className = 'monera-guide-pill' +
          (isHl ? ' is-highlight' : '') +
          (guideState.visitedStrip.has(idx) ? ' is-visited' : '') +
          (guideState.lastStripIdx === idx ? ' is-current' : '');
        btn.innerHTML = '<strong>' + (n.index === 0 ? n.monera + oct : n.monera) + '</strong><small>' + totalCents + '¢</small>';
        btn.addEventListener('click', function () {
          stopGuide(false);
          stopSong(false);
          stopNonGuidePlayback();
          var evMatch = ch.events.find(function (ev) { return ev.type === 'note' && ev.step === absStep && ev.sub; });
          auditionGuideNote(absStep, idx, isHl, evMatch ? evMatch.sub : ch.intro, false);
        });
        strip.appendChild(btn);
      });
    }

    var scaleSet = new Set(ch.scaleSteps);
    var hlSet = new Set(ch.highlights);
    guideState.keyMap.forEach(function (el, absStep) {
      el.classList.toggle('is-in-scale', scaleSet.has(absStep));
      el.classList.toggle('is-feature', hlSet.has(absStep));
      el.classList.toggle('is-current', guideState.lastStep === absStep);
    });

    if (!keepSubtitle && subEl) {
      subEl.textContent = guideState.playing ? ch.intro[state.lang] : t('guide.readySub');
    }

    applyGuideSpotlight(guideState.lastStep, guideState.lastStep !== null && hlSet.has(guideState.lastStep), false);
    updateGuideProgressVisuals();
    updateGuidePlayBtn();
  }

  function triggerGuideEvent(ch, ev) {
    var subElNow = document.getElementById('guide-subtitle');
    if (ev.type === 'rest') {
      if (subElNow && ev.sub) subElNow.textContent = ev.sub[state.lang] || ev.sub.ko;
      return;
    }
    if (ev.type === 'note' || ev.type === 'echo') {
      auditionGuideNote(ev.step, ev.stripIdx, ev.isFeature, ev.sub, ev.type === 'echo', ev.dur);
    }
  }

  function tickGuideFrame(ts) {
    if (!guideState.playing) return;
    var ep = getGuideEp();
    var dt = Math.min(80, Math.max(0, ts - guideState.lastFrameTs));
    guideState.lastFrameTs = ts;
    guideState.epTimeMs += dt * guideState.speed;

    if (guideState.epTimeMs >= ep.totalMs) {
      guideState.epTimeMs = ep.totalMs;
      updateGuideProgressVisuals();
      stopGuide(false);
      guideState.activeEvKey = '';
      var doneEl = document.getElementById('guide-subtitle');
      if (doneEl) doneEl.textContent = t('guide.doneSub');
      return;
    }

    var pos = findGuidePosition(ep, guideState.epTimeMs);
    if (pos.chIndex !== guideState.chIndex) {
      guideState.chIndex = pos.chIndex;
      guideState.visitedStrip = new Set();
      guideState.lastStep = null;
      guideState.lastStripIdx = -1;
      syncGuideChapterHighlight();
      renderGuideChapterView(true);
    }

    var key = pos.chIndex + ':' + pos.evIndex;
    if (key !== guideState.activeEvKey) {
      guideState.activeEvKey = key;
      guideState.evIndex = pos.evIndex;
      triggerGuideEvent(ep.chapters[pos.chIndex], ep.chapters[pos.chIndex].events[pos.evIndex]);
    }

    updateGuideProgressVisuals();
    guideState.rafId = requestAnimationFrame(tickGuideFrame);
  }

  function seekGuideToMs(targetMs, keepPlaying) {
    var ep = getGuideEp();
    var clamped = Math.max(0, Math.min(Math.max(0, ep.totalMs - 1), targetMs));
    var pos = findGuidePosition(ep, clamped);
    var ch = ep.chapters[pos.chIndex];

    guideState.epTimeMs = clamped;
    guideState.chIndex = pos.chIndex;
    guideState.evIndex = pos.evIndex;
    guideState.visitedStrip = new Set();
    for (var i = 0; i <= pos.evIndex; i++) {
      var prevEv = ch.events[i];
      if (prevEv && prevEv.stripIdx >= 0) guideState.visitedStrip.add(prevEv.stripIdx);
    }
    guideState.lastStep = null;
    guideState.lastStripIdx = -1;
    guideState.activeEvKey = '';

    syncGuideChapterHighlight();
    renderGuideChapterView(true);

    var ev = ch.events[pos.evIndex];
    if (keepPlaying && guideState.playing) {
      guideState.lastFrameTs = performance.now();
      return;
    }

    if (ev && (ev.type === 'note' || ev.type === 'echo')) {
      stopNonGuidePlayback();
      preloadGrandOctaves([4, 5]);
      auditionGuideNote(ev.step, ev.stripIdx, ev.isFeature, ev.sub || ch.intro, ev.type === 'echo', ev.dur);
      guideState.activeEvKey = pos.chIndex + ':' + pos.evIndex;
    } else if (ev && ev.sub) {
      var subEl = document.getElementById('guide-subtitle');
      if (subEl) subEl.textContent = ev.sub[state.lang] || ev.sub.ko;
    }

    updateGuideProgressVisuals();
    if (keepPlaying && !guideState.playing) {
      startGuide();
    }
  }

  function startGuide() {
    stopSong(false);
    stopNonGuidePlayback();
    var ep = getGuideEp();
    if (guideState.epTimeMs >= ep.totalMs - 20) {
      guideState.epTimeMs = 0;
      guideState.chIndex = 0;
      guideState.evIndex = 0;
      guideState.activeEvKey = '';
      guideState.visitedStrip = new Set();
      guideState.lastStep = null;
      guideState.lastStripIdx = -1;
      syncGuideChapterHighlight();
      renderGuideChapterView(true);
    }
    preloadGrandOctaves([4, 5]);
    guideState.playing = true;
    guideState.lastFrameTs = performance.now();
    updateGuidePlayBtn();
    tickGuideFrame(guideState.lastFrameTs);
  }

  function toggleGuidePlay() {
    if (guideState.playing) stopGuide(false);
    else startGuide();
  }

  function selectGuideEpisode(epIdx, autoPlay) {
    stopGuide(true);
    guideState.epIndex = Math.max(0, Math.min(GUIDE_EPISODES.length - 1, epIdx));
    guideState.chIndex = 0;
    guideState.evIndex = 0;
    guideState.epTimeMs = 0;
    guideState.activeEvKey = '';
    guideState.visitedStrip = new Set();
    guideState.lastStep = null;
    guideState.lastStripIdx = -1;
    renderGuideEpisodes();
    renderGuideChapters();
    renderGuideTimeline();
    renderGuideChapterView(false);
    if (autoPlay) startGuide();
  }

  function selectGuideChapter(chIdx, autoPlay) {
    var ep = getGuideEp();
    stopGuide(true);
    guideState.chIndex = Math.max(0, Math.min(ep.chapters.length - 1, chIdx));
    guideState.evIndex = 0;
    guideState.epTimeMs = ep.chapters[guideState.chIndex].startMs;
    guideState.activeEvKey = '';
    guideState.visitedStrip = new Set();
    guideState.lastStep = null;
    guideState.lastStripIdx = -1;
    syncGuideChapterHighlight();
    renderGuideChapterView(false);
    updateGuideProgressVisuals();
    if (autoPlay) startGuide();
  }

  function stepGuideChapter(delta) {
    var ep = getGuideEp();
    var next = (guideState.chIndex + delta + ep.chapters.length) % ep.chapters.length;
    selectGuideChapter(next, guideState.playing);
  }

  /* --------------------------------------------------------------------------
   * Guide Song Player (Monera.wav Seamless Loop + Real-Time 24-EDO Sync)
   * ----------------------------------------------------------------------- */
  function getSongCurrentTime() {
    var dur = songState.duration || SONG_DURATION;
    if (songState.playing) {
      if (!songState.useFallback && audioCtx && songState.source) {
        var elapsed = songState.anchorOffset + (audioCtx.currentTime - songState.anchorCtxTime);
        if (songState.loop) {
          var wrapped = elapsed % dur;
          return wrapped < 0 ? wrapped + dur : wrapped;
        }
        return Math.min(dur, Math.max(0, elapsed));
      }
      var fb = songState.fallbackAudios[songState.track];
      if (songState.useFallback && fb) {
        return Math.max(0, Math.min(dur, fb.currentTime || 0));
      }
    }
    return Math.max(0, Math.min(dur, songState.offsetSec || 0));
  }

  function applySongVolume() {
    var vol = songState.muted ? 0 : songState.volume;
    if (songState.gainNode && audioCtx) {
      songState.gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
    }
    ['vocal', 'inst'].forEach(function (k) {
      if (songState.fallbackAudios[k]) songState.fallbackAudios[k].volume = vol;
    });
  }

  function updateSongControlsUI() {
    var playBtn = document.getElementById('song-play');
    if (playBtn) {
      if (songState.loading) playBtn.textContent = t('song.loading');
      else playBtn.textContent = t(songState.playing ? 'song.pause' : 'song.play');
    }

    document.querySelectorAll('[data-song-track]').forEach(function (btn) {
      var on = btn.dataset.songTrack === songState.track;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    var loopBtn = document.getElementById('song-loop-btn');
    if (loopBtn) {
      loopBtn.classList.toggle('is-active', songState.loop);
      loopBtn.setAttribute('aria-pressed', String(songState.loop));
      loopBtn.textContent = t(songState.loop ? 'song.loopOn' : 'song.loopOff');
    }

    var muteBtn = document.getElementById('song-mute-btn');
    if (muteBtn) {
      muteBtn.classList.toggle('is-muted', songState.muted);
      muteBtn.textContent = songState.muted ? '🔇' : '🔊';
      muteBtn.setAttribute('aria-label', t(songState.muted ? 'song.unmute' : 'song.mute'));
    }

    var engineEl = document.getElementById('song-hud-engine');
    if (engineEl) {
      engineEl.textContent = t(songState.engineKey);
      engineEl.classList.toggle('is-live', songState.playing);
    }
  }

  function stopSongSourceNode() {
    if (songState.source) {
      songState.source.onended = null;
      try {
        songState.source.stop();
        songState.source.disconnect();
      } catch (e) {}
      songState.source = null;
    }
  }

  function stopSong(resetOffset) {
    songState.loadToken++;
    songState.loading = false;
    if (songState.rafId !== null) {
      cancelAnimationFrame(songState.rafId);
      songState.rafId = null;
    }
    var cur = resetOffset ? 0 : getSongCurrentTime();
    stopSongSourceNode();
    ['vocal', 'inst'].forEach(function (k) {
      var fb = songState.fallbackAudios[k];
      if (!fb) return;
      try {
        fb.pause();
        if (resetOffset) fb.currentTime = 0;
      } catch (e) {}
    });
    songState.playing = false;
    songState.offsetSec = cur;
    if (songState.engineKey !== 'song.engineError') {
      if (songState.buffers[songState.track]) songState.engineKey = 'song.engineWebAudio';
      else if (songState.useFallback) songState.engineKey = 'song.engineFallback';
      else songState.engineKey = 'song.engineReady';
    }
    updateSongControlsUI();
    if (resetOffset) syncSongVisualsAt(0, true);
  }

  function initSongFallbackAudio(trackKey) {
    var existing = songState.fallbackAudios[trackKey];
    if (existing) return existing;
    var el = new Audio(SONG_TRACK_URLS[trackKey]);
    el.preload = 'auto';
    el.loop = songState.loop;
    el.volume = songState.muted ? 0 : songState.volume;
    el.addEventListener('loadedmetadata', function () {
      if (isFinite(el.duration) && el.duration > 0) songState.duration = el.duration;
    });
    el.addEventListener('ended', function () {
      if (!songState.useFallback || songState.track !== trackKey || songState.loop) return;
      stopSong(false);
      songState.offsetSec = songState.duration || SONG_DURATION;
      syncSongVisualsAt(songState.offsetSec, true);
    });
    songState.fallbackAudios[trackKey] = el;
    return el;
  }

  function loadSongBuffer(trackKey) {
    if (songState.buffers[trackKey]) return Promise.resolve('webaudio');
    if (songState.useFallback) {
      initSongFallbackAudio(trackKey);
      return Promise.resolve('fallback');
    }
    if (songState.loadingPromises[trackKey]) return songState.loadingPromises[trackKey];
    if (typeof fetch !== 'function' || !audioCtx) {
      songState.useFallback = true;
      initSongFallbackAudio(trackKey);
      return Promise.resolve('fallback');
    }
    var p = fetch(SONG_TRACK_URLS[trackKey])
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .then(function (buf) {
        return audioCtx.decodeAudioData(buf);
      })
      .then(function (decoded) {
        songState.buffers[trackKey] = decoded;
        songState.duration = decoded.duration || SONG_DURATION;
        songState.loadingPromises[trackKey] = null;
        return 'webaudio';
      })
      .catch(function () {
        songState.loadingPromises[trackKey] = null;
        songState.useFallback = true;
        initSongFallbackAudio(trackKey);
        return 'fallback';
      });
    songState.loadingPromises[trackKey] = p;
    return p;
  }

  function preloadOtherSongTrack(currentTrack) {
    if (songState.useFallback || !audioCtx) return;
    var other = currentTrack === 'vocal' ? 'inst' : 'vocal';
    if (!songState.buffers[other] && !songState.loadingPromises[other]) {
      loadSongBuffer(other);
    }
  }

  function startWebAudioSongNode(trackKey, pos, activeDur) {
    var buf = songState.buffers[trackKey];
    if (!buf || !audioCtx) return;
    stopSongSourceNode();
    var src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = songState.loop;
    src.loopStart = 0;
    src.loopEnd = buf.duration;
    src.connect(songState.gainNode);
    src.onended = function () {
      if (songState.source !== src || songState.loop) return;
      stopSong(false);
      songState.offsetSec = activeDur;
      syncSongVisualsAt(activeDur, true);
    };
    songState.source = src;
    songState.anchorOffset = pos;
    songState.anchorCtxTime = audioCtx.currentTime;
    songState.playing = true;
    songState.engineKey = 'song.engineWebAudio';
    applySongVolume();
    src.start(0, pos);
  }

  function formatSongTime(sec) {
    var total = Math.max(0, Math.floor(sec || 0));
    var mins = Math.floor(total / 60);
    var secs = total % 60;
    return mins + ':' + (secs < 10 ? '0' + secs : secs);
  }

  function renderSongSectionTabs() {
    var wrap = document.getElementById('song-sec-tabs');
    if (!wrap) return;
    wrap.innerHTML = '';
    SONG_SECTIONS.forEach(function (sec, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === Math.max(0, songState.secIndex)));
      btn.className = 'monera-song-sec-btn' +
        (sec.isMicro ? ' is-micro' : '') +
        (idx === Math.max(0, songState.secIndex) ? ' is-active' : '');
      btn.innerHTML =
        '<span class="monera-song-sec-num">' + sec.code + ' &middot; ' + sec.timeRange + '</span>' +
        '<strong>' + sec.keyMonera + ' (' + sec.keyStd + ')</strong>' +
        '<span class="monera-song-sec-meta">' + sec.centsDelta + ' &middot; ' + sec.meta[state.lang] + '</span>';
      btn.addEventListener('click', function () {
        seekSongToSec(idx * SONG_SEC_SEC, songState.playing);
      });
      wrap.appendChild(btn);
    });
  }

  function syncSongSectionTabHighlight(secIdx) {
    var btns = document.querySelectorAll('#song-sec-tabs .monera-song-sec-btn');
    btns.forEach(function (btn, idx) {
      var on = idx === secIdx;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
  }

  function renderSongTimeline() {
    var wrap = document.getElementById('song-timeline-segs');
    if (!wrap) return;
    wrap.innerHTML = '';
    SONG_SECTIONS.forEach(function (sec, idx) {
      var seg = document.createElement('button');
      seg.type = 'button';
      seg.className = 'monera-guide-seg';
      seg.title = sec.code + ' · ' + sec.title[state.lang] + ' (' + sec.timeRange + ')';
      seg.setAttribute('aria-label', seg.title);
      var fill = document.createElement('span');
      fill.className = 'monera-guide-seg-fill';
      seg.appendChild(fill);
      seg.addEventListener('click', function (e) {
        var rect = seg.getBoundingClientRect();
        var frac = rect.width > 0 ? Math.max(0, Math.min(0.999, (e.clientX - rect.left) / rect.width)) : 0;
        seekSongToSec(idx * SONG_SEC_SEC + frac * SONG_SEC_SEC, songState.playing);
      });
      wrap.appendChild(seg);
    });
    updateSongTimelineVisuals(getSongCurrentTime());
  }

  function updateSongTimelineVisuals(timeSec) {
    var dur = songState.duration || SONG_DURATION;
    var segs = document.querySelectorAll('#song-timeline-segs .monera-guide-seg');
    segs.forEach(function (seg, idx) {
      var sStart = idx * SONG_SEC_SEC;
      var sEnd = sStart + SONG_SEC_SEC;
      var done = timeSec >= sEnd;
      var active = !done && timeSec >= sStart;
      seg.classList.toggle('is-active', active);
      seg.classList.toggle('is-done', done);
      var fill = seg.querySelector('.monera-guide-seg-fill');
      if (!fill) return;
      var ratio = 0;
      if (done) ratio = 1;
      else if (timeSec > sStart) ratio = Math.min(1, (timeSec - sStart) / SONG_SEC_SEC);
      fill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    });
    var counter = document.getElementById('song-counter');
    if (counter) {
      counter.textContent = formatSongTime(timeSec) + ' / ' + formatSongTime(dur);
    }
  }

  function renderSongMiniKb() {
    var kb = document.getElementById('song-mini-kb');
    if (!kb) return;
    kb.innerHTML = '';
    songState.keyMap.clear();

    var totalWhites = 11;
    var u = 100 / totalWhites;
    var bw = (0.64 * 100) / totalWhites;

    SONG_MANUALS.forEach(function (m) {
      var row = document.createElement('div');
      row.className = 'monera-guide-kb-row';

      var badge = document.createElement('div');
      badge.className = 'monera-guide-kb-badge ' + (m.isUpper ? 'is-upper' : 'is-lower');
      badge.innerHTML = m.isUpper ? '<span>+50¢</span><span>#</span>' : '<span>BASE</span><span>Monera</span>';
      row.appendChild(badge);

      var keys = document.createElement('div');
      keys.className = 'monera-guide-kb-keys ' + (m.isUpper ? 'is-upper' : 'is-lower');

      function addSongKey(absStep, cls, left, width) {
        var n = NOTES[absStep % 24];
        var oct = 4 + Math.floor(absStep / 24);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'monera-gpk ' + cls;
        btn.style.left = left + '%';
        btn.style.width = width + '%';
        btn.title = n.monera + oct + ' (' + n.std + oct + ', ' + n.cents + '¢)';
        var label = (n.index === 0 || n.index === 1) ? n.monera + oct : n.monera;
        btn.innerHTML = '<span class="monera-gpk-sym">' + label + '</span>';
        btn.addEventListener('click', function () {
          playNote(n.index, oct, 0.72);
          if (!songState.playing) {
            songState.keyMap.forEach(function (el) { el.classList.remove('is-current'); });
            btn.classList.add('is-current');
            applySongSpotlight(absStep, n.index === SONG_SECTIONS[Math.max(0, songState.secIndex)].tonicPc);
          }
        });
        songState.keyMap.set(absStep, btn);
        keys.appendChild(btn);
      }

      m.whites.forEach(function (step, idx) {
        addSongKey(step, m.isUpper ? 'monera-gpk-u-white' : 'monera-gpk-l-white', idx * u, u);
      });
      m.blacks.forEach(function (pair) {
        addSongKey(pair[0], m.isUpper ? 'monera-gpk-u-black' : 'monera-gpk-l-black', pair[1] * u - bw / 2, bw);
      });

      row.appendChild(keys);
      kb.appendChild(row);
    });
  }

  function applySongSpotlight(absStep, isTonic) {
    var spot = document.getElementById('song-spotlight');
    var noteEl = document.getElementById('song-spot-note');
    var metaEl = document.getElementById('song-spot-meta');
    var calloutEl = document.getElementById('song-spot-callout');
    var hudPitch = document.getElementById('song-hud-pitch');
    if (!spot || !noteEl || !metaEl || !calloutEl) return;

    var n = NOTES[absStep % 24];
    var oct = 4 + Math.floor(absStep / 24);
    var freq = noteFreq(n.index, oct);
    var totalCents = n.cents + Math.floor(absStep / 24) * 1200;

    spot.className = 'monera-guide-spotlight ' + ((isTonic || n.isMicro) ? 'is-hit-micro' : 'is-hit');
    if (n.isMicro) calloutEl.textContent = t('guide.calloutMicro');
    else if (isTonic) calloutEl.textContent = t('guide.calloutAnchor');
    else calloutEl.textContent = t('guide.calloutBase');

    noteEl.textContent = n.monera + oct;
    metaEl.textContent = n.std + oct + ' · ' + totalCents + '¢ · ' + freq.toFixed(1) + ' Hz';
    if (hudPitch) hudPitch.textContent = n.monera + oct + ' · ' + freq.toFixed(1) + ' Hz';
  }

  function syncSongVisualsAt(timeSec, force) {
    var dur = songState.duration || SONG_DURATION;
    var wrapped = timeSec;
    if (wrapped >= SONG_DURATION) {
      wrapped = songState.loop ? (wrapped % SONG_DURATION) : (SONG_DURATION - 0.001);
    }
    if (wrapped < 0) wrapped = 0;

    var secIdx = Math.min(3, Math.floor(wrapped / SONG_SEC_SEC));
    var tInSec = wrapped - secIdx * SONG_SEC_SEC;
    var barInSec = Math.min(7, Math.floor(tInSec / SONG_BAR_SEC));
    var tInBar = tInSec - barInSec * SONG_BAR_SEC;
    var noteIdx = tInBar >= 1.5 ? 6 : Math.floor(tInBar / 0.25);
    var absBar = secIdx * 8 + barInSec;
    var sec = SONG_SECTIONS[secIdx];
    var barNotes = SONG_BASE_BARS[barInSec];
    var absStep = barNotes[noteIdx] + sec.shift;

    if (force || secIdx !== songState.secIndex) {
      songState.secIndex = secIdx;
      syncSongSectionTabHighlight(secIdx);

      var hudBadge = document.getElementById('song-hud-badge');
      if (hudBadge) {
        hudBadge.textContent = sec.keyMonera + ' · ' + sec.keyStd + ' · ' + sec.centsDelta;
        hudBadge.className = 'monera-guide-badge' + (sec.isMicro ? ' is-micro' : '');
      }

      var titleEl = document.getElementById('song-sec-title');
      if (titleEl) titleEl.textContent = sec.title[state.lang];

      var scaleEl = document.getElementById('song-sec-scale');
      if (scaleEl) {
        scaleEl.textContent = sec.scalePcs.map(function (pc) { return NOTES[pc].monera; }).join(' · ');
      }

      var subEl = document.getElementById('song-subtitle');
      if (subEl) {
        subEl.textContent = (songState.playing || wrapped > 0.01) ? sec.sub[state.lang] : t('song.readySub');
      }

      var scaleSet = new Set(sec.scalePcs);
      songState.keyMap.forEach(function (el, keyStep) {
        var pc = keyStep % 24;
        el.classList.toggle('is-in-scale', scaleSet.has(pc));
        el.classList.toggle('is-feature', pc === sec.tonicPc);
      });
    }

    var barKey = secIdx + ':' + barInSec;
    if (force || barKey !== songState.renderedBarKey) {
      songState.renderedBarKey = barKey;
      songState.barInSec = barInSec;

      var barLabel = document.getElementById('song-bar-label');
      if (barLabel) {
        barLabel.textContent = 'BAR ' + pad2(barInSec + 1) + ' / 08 · ♪ ♪ ♪ ♪ ♪ ♪ ♩';
      }

      var nextPreview = document.getElementById('song-next-preview');
      if (nextPreview) {
        var nextAbsBar = (absBar + 1) % 32;
        var nextSecIdx = Math.floor(nextAbsBar / 8);
        var nextBarInSec = nextAbsBar % 8;
        var nextSec = SONG_SECTIONS[nextSecIdx];
        var nextNames = SONG_BASE_BARS[nextBarInSec].map(function (b) {
          var s = b + nextSec.shift;
          return NOTES[s % 24].monera + (4 + Math.floor(s / 24));
        }).join(' ');
        nextPreview.textContent = t(nextAbsBar === 0 ? 'song.nextLoop' : 'song.nextBar') + nextNames;
      }

      var strip = document.getElementById('song-note-strip');
      if (strip) {
        strip.innerHTML = '';
        barNotes.forEach(function (baseStep, idx) {
          var stepAbs = baseStep + sec.shift;
          var n = NOTES[stepAbs % 24];
          var oct = 4 + Math.floor(stepAbs / 24);
          var isTonic = n.index === sec.tonicPc;
          var pill = document.createElement('button');
          pill.type = 'button';
          pill.dataset.sidx = String(idx);
          pill.className = 'monera-guide-pill' + (isTonic ? ' is-highlight' : '');
          pill.innerHTML = '<strong>' + n.monera + oct + '</strong><small>' + (idx === 6 ? '♩' : '♪') + '</small>';
          pill.addEventListener('click', function () {
            playNote(n.index, oct, idx === 6 ? 0.8 : 0.45);
            if (!songState.playing) {
              seekSongToSec(secIdx * SONG_SEC_SEC + barInSec * SONG_BAR_SEC + idx * 0.25, false);
            }
          });
          strip.appendChild(pill);
        });
      }
    }

    var noteKey = secIdx + ':' + barInSec + ':' + noteIdx;
    if (force || noteKey !== songState.activeNoteKey) {
      songState.activeNoteKey = noteKey;
      songState.noteIdx = noteIdx;

      var hudPos = document.getElementById('song-hud-pos');
      if (hudPos) {
        hudPos.textContent = sec.code + ' / 04 · BAR ' + pad2(absBar + 1) + ' / 32';
      }

      var pills = document.querySelectorAll('#song-note-strip .monera-guide-pill');
      pills.forEach(function (pill, idx) {
        pill.classList.toggle('is-visited', idx < noteIdx);
        pill.classList.toggle('is-current', idx === noteIdx);
      });

      songState.keyMap.forEach(function (el, keyStep) {
        el.classList.toggle('is-current', keyStep === absStep);
      });

      applySongSpotlight(absStep, (absStep % 24) === sec.tonicPc);
      var spotNoteEl = document.getElementById('song-spot-note');
      if (spotNoteEl && songState.playing) {
        spotNoteEl.classList.remove('is-rehit');
        void spotNoteEl.offsetWidth;
        spotNoteEl.classList.add('is-rehit');
      }
    }

    updateSongTimelineVisuals(Math.min(dur, timeSec));
  }

  function tickSongFrame() {
    if (!songState.playing) return;
    var cur = getSongCurrentTime();
    if (!songState.loop && cur >= (songState.duration || SONG_DURATION) - 0.01) {
      stopSong(false);
      songState.offsetSec = songState.duration || SONG_DURATION;
      syncSongVisualsAt(songState.offsetSec, true);
      return;
    }
    syncSongVisualsAt(cur, false);
    songState.rafId = requestAnimationFrame(tickSongFrame);
  }

  function startSong(seekSec) {
    stopGuide(false);
    stopNonGuidePlayback();
    var myToken = ++songState.loadToken;
    var dur = songState.duration || SONG_DURATION;
    var startPos = (typeof seekSec === 'number') ? seekSec : songState.offsetSec;
    if (startPos >= dur - 0.05) startPos = 0;
    startPos = Math.max(0, startPos);

    var ctx = ensureAudio();
    if (ctx && !songState.gainNode) {
      songState.gainNode = ctx.createGain();
      songState.gainNode.gain.setValueAtTime(songState.muted ? 0 : songState.volume, ctx.currentTime);
      songState.gainNode.connect(ctx.destination);
    }

    var trackKey = songState.track;
    songState.loading = !songState.buffers[trackKey] && !songState.useFallback;
    if (songState.loading) {
      songState.engineKey = 'song.engineLoading';
      updateSongControlsUI();
    }

    loadSongBuffer(trackKey).then(function (mode) {
      if (myToken !== songState.loadToken) return;
      songState.loading = false;
      var activeDur = songState.duration || SONG_DURATION;
      var pos = Math.max(0, Math.min(activeDur - 0.01, startPos));

      if (mode === 'webaudio' && songState.buffers[trackKey] && audioCtx) {
        startWebAudioSongNode(trackKey, pos, activeDur);
        preloadOtherSongTrack(trackKey);
      } else {
        var otherKey = trackKey === 'vocal' ? 'inst' : 'vocal';
        if (songState.fallbackAudios[otherKey]) {
          try { songState.fallbackAudios[otherKey].pause(); } catch (e) {}
        }
        var el = initSongFallbackAudio(trackKey);
        el.loop = songState.loop;
        applySongVolume();
        try { el.currentTime = pos; } catch (e) {}
        songState.playing = true;
        songState.engineKey = 'song.engineFallback';
        var p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            if (myToken !== songState.loadToken) return;
            songState.playing = false;
            songState.engineKey = 'song.engineError';
            updateSongControlsUI();
            showToast('Guide song playback failed.');
          });
        }
      }

      updateSongControlsUI();
      syncSongVisualsAt(pos, true);
      if (songState.rafId !== null) cancelAnimationFrame(songState.rafId);
      songState.rafId = requestAnimationFrame(tickSongFrame);
    });
  }

  function switchSongTrack(nextTrack) {
    if (nextTrack !== 'vocal' && nextTrack !== 'inst') return;
    if (nextTrack === songState.track) return;
    songState.track = nextTrack;
    updateSongControlsUI();

    if (!songState.playing && !songState.loading) return;
    if (songState.loading && !songState.playing) {
      startSong(songState.offsetSec);
      return;
    }

    var activeDur = songState.duration || SONG_DURATION;
    if (!songState.useFallback && audioCtx) {
      if (songState.buffers[nextTrack]) {
        var livePos = Math.max(0, Math.min(activeDur - 0.01, getSongCurrentTime()));
        startWebAudioSongNode(nextTrack, livePos, activeDur);
        updateSongControlsUI();
        return;
      }
      var myToken = ++songState.loadToken;
      loadSongBuffer(nextTrack).then(function (mode) {
        if (myToken !== songState.loadToken || !songState.playing || songState.track !== nextTrack) return;
        var swapPos = Math.max(0, Math.min(activeDur - 0.01, getSongCurrentTime()));
        if (mode === 'webaudio' && songState.buffers[nextTrack] && audioCtx) {
          startWebAudioSongNode(nextTrack, swapPos, activeDur);
          updateSongControlsUI();
        } else {
          stopSongSourceNode();
          var fb = initSongFallbackAudio(nextTrack);
          fb.loop = songState.loop;
          applySongVolume();
          try { fb.currentTime = swapPos; } catch (e) {}
          songState.engineKey = 'song.engineFallback';
          fb.play().catch(function () {});
          updateSongControlsUI();
        }
      });
      return;
    }

    var curPos = Math.max(0, Math.min(activeDur - 0.01, getSongCurrentTime()));
    var prevKey = nextTrack === 'vocal' ? 'inst' : 'vocal';
    if (songState.fallbackAudios[prevKey]) {
      try { songState.fallbackAudios[prevKey].pause(); } catch (e) {}
    }
    var nextEl = initSongFallbackAudio(nextTrack);
    nextEl.loop = songState.loop;
    applySongVolume();
    try { nextEl.currentTime = curPos; } catch (e) {}
    var np = nextEl.play();
    if (np && typeof np.catch === 'function') {
      np.catch(function () {
        songState.playing = false;
        songState.engineKey = 'song.engineError';
        updateSongControlsUI();
        showToast('Guide song playback failed.');
      });
    }
    updateSongControlsUI();
  }

  function toggleSongPlay() {
    if (songState.playing || songState.loading) stopSong(false);
    else startSong();
  }

  function seekSongToSec(targetSec, keepPlaying) {
    var dur = songState.duration || SONG_DURATION;
    var clamped = Math.max(0, Math.min(dur - 0.01, targetSec));
    songState.offsetSec = clamped;
    if (songState.playing || keepPlaying) {
      startSong(clamped);
    } else {
      syncSongVisualsAt(clamped, true);
    }
  }

  function stepSongSection(delta) {
    var curSec = Math.max(0, songState.secIndex);
    var nextSec = (curSec + delta + SONG_SECTIONS.length) % SONG_SECTIONS.length;
    seekSongToSec(nextSec * SONG_SEC_SEC, songState.playing);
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

    renderGuideEpisodes();
    renderGuideChapters();
    renderGuideTimeline();
    renderGuideChapterView(false);
    renderSongSectionTabs();
    renderSongTimeline();
    updateSongControlsUI();
    syncSongVisualsAt(getSongCurrentTime(), true);
    renderKeyboard(true);
    renderRefTable();
    renderPresets();
    renderTrainerQuestion();
  }

  function init() {
    renderHeroStrip();
    renderGuideMiniKb();
    renderSongMiniKb();
    renderMastery();
    updateTrainerStats();
    applyLang(state.lang);
    renderMmlTokens(parseTextScore(document.getElementById('monera-mml-input').value).items);
    newQuestion(false);
    preloadGrandOctaves([4, 5]);

    document.getElementById('lang-toggle').addEventListener('click', function () {
      applyLang(state.lang === 'ko' ? 'en' : 'ko');
    });

    document.getElementById('guide-play').addEventListener('click', toggleGuidePlay);
    document.getElementById('guide-prev').addEventListener('click', function () { stepGuideChapter(-1); });
    document.getElementById('guide-next').addEventListener('click', function () { stepGuideChapter(1); });
    document.getElementById('guide-restart').addEventListener('click', function () { selectGuideChapter(0, true); });
    document.querySelectorAll('[data-guide-speed]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        guideState.speed = Number(btn.dataset.guideSpeed) || 1;
        document.querySelectorAll('[data-guide-speed]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
      });
    });

    document.getElementById('song-play').addEventListener('click', toggleSongPlay);
    document.getElementById('song-prev').addEventListener('click', function () { stepSongSection(-1); });
    document.getElementById('song-next').addEventListener('click', function () { stepSongSection(1); });
    document.getElementById('song-restart').addEventListener('click', function () { seekSongToSec(0, true); });
    document.querySelectorAll('[data-song-track]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchSongTrack(btn.dataset.songTrack);
      });
    });
    document.getElementById('song-loop-btn').addEventListener('click', function () {
      songState.loop = !songState.loop;
      if (songState.playing && !songState.useFallback && audioCtx && songState.source) {
        var cur = getSongCurrentTime();
        songState.anchorOffset = cur;
        songState.anchorCtxTime = audioCtx.currentTime;
        songState.source.loop = songState.loop;
      }
      ['vocal', 'inst'].forEach(function (k) {
        if (songState.fallbackAudios[k]) songState.fallbackAudios[k].loop = songState.loop;
      });
      updateSongControlsUI();
    });
    document.getElementById('song-mute-btn').addEventListener('click', function () {
      songState.muted = !songState.muted;
      applySongVolume();
      updateSongControlsUI();
    });
    document.getElementById('song-vol-slider').addEventListener('input', function (e) {
      songState.volume = Math.max(0, Math.min(1, Number(e.target.value) || 0));
      if (songState.volume > 0 && songState.muted) songState.muted = false;
      applySongVolume();
      updateSongControlsUI();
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
