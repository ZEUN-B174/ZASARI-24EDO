(function () {
  'use strict';

  /* --------------------------------------------------------------------------
   * ZASARI Audio Archive Runtime
   * 콘텐츠(곡·앨범·채널·사이트 메타)는 data.js, UI 문구는 i18n.js에서 불러옵니다.
   * ----------------------------------------------------------------------- */
  if (!window.ZASARI_DATA || !window.ZASARI_I18N) {
    console.error('ZASARI_DATA or ZASARI_I18N is missing. Ensure data.js and i18n.js load before app.js.');
    return;
  }

  var DATA = window.ZASARI_DATA;
  var SITE = DATA.site;
  var ALBUMS = DATA.albums || [];
  var TRACKS = DATA.tracks || [];
  var CHANNELS = DATA.channels || [];
  var I18N = window.ZASARI_I18N;

  var CONFIG = {
    defaultVolume: 0.85,
    defaultLang: 'ko',
    supportedLangs: ['ko', 'en'],
    storageKeyLang: 'zasari_zine_lang',
    toastMs: 2400,
    lyricsUserScrollHoldMs: 3500,
    lyricsLeadSec: 0.15,
    seekStepSec: 5,
    id3ProbeBytes: 655360
  };

  var ALBUM_BY_ID = Object.create(null);
  for (var ai = 0; ai < ALBUMS.length; ai++) {
    ALBUM_BY_ID[ALBUMS[ai].id] = ALBUMS[ai];
  }

  function findTrackIndexById(id) {
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id === id) return i;
    }
    return -1;
  }

  function validateData() {
    var seen = Object.create(null);
    for (var i = 0; i < TRACKS.length; i++) {
      var tr = TRACKS[i];
      if (!tr.id || seen[tr.id]) {
        console.warn('Duplicate or missing track id:', tr.id);
      }
      seen[tr.id] = true;
      if (!ALBUM_BY_ID[tr.albumId]) {
        console.warn('Unknown albumId on track:', tr.id, tr.albumId);
      }
    }
    if (SITE.featuredTrackId && findTrackIndexById(SITE.featuredTrackId) === -1) {
      console.warn('featuredTrackId not found in tracks:', SITE.featuredTrackId);
    }
  }

  var rawFeaturedIdx = findTrackIndexById(SITE.featuredTrackId);
  var FEATURED_INDEX = rawFeaturedIdx >= 0 ? rawFeaturedIdx : 0;

  /* --------------------------------------------------------------------------
   * State & Audio Engines
   * ----------------------------------------------------------------------- */
  var state = {
    lang: CONFIG.defaultLang,
    currentIndex: FEATURED_INDEX,
    audioPlaying: false,
    stem: 'vocal', // 'vocal' | 'inst'
    loopActive: false,
    wavLoading: false,
    usingWebAudioLoop: false,
    volume: CONFIG.defaultVolume,
    muted: false,
    isSeeking: false,
    filter: 'all',
    view: 'sleeves',
    lyricLang: (SITE.lyricLangs && SITE.lyricLangs[0] && SITE.lyricLangs[0].code) || CONFIG.defaultLang,
    lyricDual: true,
    activeLyricIdx: -1,
    lyricsUserScrollUntil: 0,
    toastTimer: null
  };

  var audioEl = new Audio();
  audioEl.preload = 'metadata';
  audioEl.volume = state.volume;

  var wavEngine = {
    ctx: null,
    gainNode: null,
    source: null,
    buffer: null,
    anchorCtxTime: 0,
    anchorOffset: 0,
    offset: 0,
    rafId: null,
    cache: Object.create(null),
    loadToken: 0
  };

  /* --------------------------------------------------------------------------
   * DOM References
   * ----------------------------------------------------------------------- */
  var els = {
    langToggle: document.getElementById('lang-toggle'),
    vinylStage: document.getElementById('vinyl-stage'),
    heroPlayBtn: document.getElementById('hero-play-btn'),
    heroPlayLabel: document.getElementById('hero-play-label'),
    heroYtLink: document.getElementById('hero-yt-link'),
    heroYtLabel: document.getElementById('hero-yt-label'),
    playerStatus: document.getElementById('player-status'),
    audioStage: document.getElementById('audio-stage'),
    audioDeckLayout: document.getElementById('audio-deck-layout'),
    deckCoverImg: document.getElementById('deck-cover-img'),
    nowCat: document.getElementById('now-cat'),
    nowTuning: document.getElementById('now-tuning'),
    nowTitle: document.getElementById('now-title'),
    nowAlbum: document.getElementById('now-album'),
    nowYear: document.getElementById('now-year'),
    nowGenre: document.getElementById('now-genre'),
    nowTrackNum: document.getElementById('now-track-num'),
    nowNote: document.getElementById('now-note'),
    audioPlayBtn: document.getElementById('audio-play-btn'),
    audioPlayLabel: document.getElementById('audio-play-label'),
    prevTrackBtn: document.getElementById('prev-track-btn'),
    nextTrackBtn: document.getElementById('next-track-btn'),
    muteBtn: document.getElementById('mute-btn'),
    volumeSlider: document.getElementById('volume-slider'),
    seekBar: document.getElementById('seek-bar'),
    timeCurrent: document.getElementById('time-current'),
    timeTotal: document.getElementById('time-total'),
    stemToggle: document.getElementById('stem-toggle'),
    loopToggleBtn: document.getElementById('loop-toggle-btn'),
    loopBtnLabel: document.getElementById('loop-btn-label'),
    dlMp3Link: document.getElementById('dl-mp3-link'),
    dlInstLink: document.getElementById('dl-inst-link'),
    dlWavLink: document.getElementById('dl-wav-link'),
    dlLrcLink: document.getElementById('dl-lrc-link'),
    dlLrcLabel: document.getElementById('dl-lrc-label'),
    lyricsPanel: document.getElementById('lyrics-panel'),
    lyricsKicker: document.getElementById('lyrics-kicker'),
    lyricsLangTabs: document.getElementById('lyrics-lang-tabs'),
    lyricsDualToggle: document.getElementById('lyrics-dual-toggle'),
    lyricsDlLink: document.getElementById('lyrics-dl-link'),
    lyricsScroll: document.getElementById('lyrics-scroll'),
    discoKicker: document.getElementById('disco-kicker'),
    filterTabs: document.getElementById('filter-tabs'),
    viewSwitcher: document.getElementById('view-switcher'),
    trackCatalog: document.getElementById('track-catalog'),
    channelDirectory: document.getElementById('channel-directory'),
    toast: document.getElementById('toast')
  };

  var lyricRowEls = [];
  var albumCoverCache = Object.create(null);

  /* --------------------------------------------------------------------------
   * Helpers
   * ----------------------------------------------------------------------- */
  function localized(v) {
    if (v && typeof v === 'object') {
      return v[state.lang] || v[CONFIG.defaultLang] || '';
    }
    return v || '';
  }

  function getAlbum(track) {
    return track && track.albumId ? ALBUM_BY_ID[track.albumId] : null;
  }

  function albumTitle(track) {
    var album = getAlbum(track);
    return album ? localized(album.title) : '';
  }

  function trackYear(track) {
    var album = getAlbum(track);
    return (track && track.year) || (album && album.year) || '';
  }

  function trackArtist(track) {
    return (track && track.artist) || SITE.artist;
  }

  function trackTitle(track) {
    if (!track) return '';
    if (state.lang === 'en' && track.titleEn) return track.titleEn;
    return track.title || '';
  }

  function trackTuning(track) {
    return (track && track.tuning) || SITE.defaultTuning;
  }

  function trackSubtitle(track) {
    return trackArtist(track) + ' — ' + albumTitle(track) + ' (' + trackYear(track) + ')';
  }

  function trackNote(track) {
    return track ? localized(track.note) : '';
  }

  function hasLyrics(track) {
    return Boolean(track && track.lyrics && Object.keys(track.lyrics).length > 0);
  }

  function getTrackLyricLangs(track) {
    var langs = SITE.lyricLangs || [];
    if (!hasLyrics(track)) return langs;
    var out = [];
    for (var i = 0; i < langs.length; i++) {
      if (track.lyrics[langs[i].code]) out.push(langs[i]);
    }
    return out;
  }

  function getActiveLyricFile(track) {
    if (!hasLyrics(track)) return null;
    if (track.lyrics[state.lyricLang]) {
      return { code: state.lyricLang, file: track.lyrics[state.lyricLang] };
    }
    var available = getTrackLyricLangs(track);
    if (available.length) {
      return { code: available[0].code, file: track.lyrics[available[0].code] };
    }
    return null;
  }

  function findLyricLang(code) {
    var langs = SITE.lyricLangs || [];
    for (var i = 0; i < langs.length; i++) {
      if (langs[i].code === code) return langs[i];
    }
    return null;
  }

  function mediaUrl(filename) {
    return (SITE.mediaBase || './music/') + encodeURIComponent(filename);
  }

  function coverUrl(track) {
    if (!track) return SITE.fallbackCover;
    if (track.cover) return track.cover;
    var album = getAlbum(track);
    if (album && album.cover) return album.cover;
    if (track.albumId && albumCoverCache[track.albumId]) return albumCoverCache[track.albumId];
    return SITE.fallbackCover;
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    var total = Math.floor(sec);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function formatLyricTimestamp(sec) {
    var total = Math.floor(sec);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function t(key, vars) {
    var dict = I18N[state.lang] || I18N[CONFIG.defaultLang];
    var str = (dict && dict[key]) || key;
    if (vars) {
      str = str.replace(/\{([a-zA-Z0-9_]+)\}/g, function (match, name) {
        return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match;
      });
    }
    return str;
  }

  function loadSavedLang() {
    try {
      var saved = localStorage.getItem(CONFIG.storageKeyLang);
      if (CONFIG.supportedLangs.indexOf(saved) >= 0) return saved;
    } catch (e) {
      // Ignore storage errors under file://
    }
    return CONFIG.defaultLang;
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(CONFIG.storageKeyLang, lang);
    } catch (e) {
      // Ignore storage errors
    }
  }

  function setRangeVisual(input, ratio) {
    if (!input) return;
    var pct = Math.max(0, Math.min(100, ratio * 100));
    input.style.setProperty('--progress', pct.toFixed(2) + '%');
  }

  /* --------------------------------------------------------------------------
   * i18n
   * ----------------------------------------------------------------------- */
  function applyLanguage(lang) {
    state.lang = lang;
    document.documentElement.lang = lang;

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    }

    var titleNodes = document.querySelectorAll('[data-i18n-title]');
    for (var k = 0; k < titleNodes.length; k++) {
      var tel = titleNodes[k];
      var tkey = tel.getAttribute('data-i18n-title');
      if (tkey) tel.setAttribute('title', t(tkey));
    }

    if (els.langToggle) {
      var badges = els.langToggle.querySelectorAll('[data-lang-badge]');
      for (var j = 0; j < badges.length; j++) {
        badges[j].classList.toggle('is-active', badges[j].getAttribute('data-lang-badge') === lang);
      }
    }

    saveLang(lang);
    renderHero();
    renderDiscoKicker();
    renderFilterTabs();
    renderChannels();
    updateDeckMetadata();
    updateTransportUI();
    renderLyricsPanel();
    renderCatalog();
  }

  /* --------------------------------------------------------------------------
   * Dual Audio Playback Engine (MP3 <audio> + Gapless WAV Web Audio Loop)
   * ----------------------------------------------------------------------- */
  function ensureWavAudioContext() {
    if (!wavEngine.ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      var ctx = new AudioCtx();
      var gain = ctx.createGain();
      gain.gain.setValueAtTime(state.muted ? 0 : state.volume, ctx.currentTime);
      gain.connect(ctx.destination);
      wavEngine.ctx = ctx;
      wavEngine.gainNode = gain;
    }
    if (wavEngine.ctx && wavEngine.ctx.state === 'suspended') {
      wavEngine.ctx.resume();
    }
    return wavEngine.ctx;
  }

  function stopWavLoopNode() {
    if (wavEngine.rafId) {
      cancelAnimationFrame(wavEngine.rafId);
      wavEngine.rafId = null;
    }
    if (wavEngine.source) {
      try {
        wavEngine.source.stop();
        wavEngine.source.disconnect();
      } catch (e) {
        // Ignore already stopped source
      }
      wavEngine.source = null;
    }
    state.usingWebAudioLoop = false;
  }

  function stopAllAudio() {
    wavEngine.loadToken++;
    state.wavLoading = false;
    stopWavLoopNode();
    audioEl.pause();
    audioEl.loop = false;
    state.audioPlaying = false;
    updateTransportUI();
    syncVinylAndStatus();
  }

  function getActiveAudioFile(track) {
    if (track.instMp3 && state.stem === 'inst') {
      return track.instMp3;
    }
    return track.mp3;
  }

  function getWavCurrentTime() {
    if (!wavEngine.ctx || !wavEngine.buffer) return wavEngine.offset || 0;
    var dur = wavEngine.buffer.duration || 1;
    var dt = wavEngine.ctx.currentTime - wavEngine.anchorCtxTime;
    var pos = (wavEngine.anchorOffset + dt) % dur;
    return pos < 0 ? pos + dur : pos;
  }

  function startWavLoopTick() {
    if (wavEngine.rafId) cancelAnimationFrame(wavEngine.rafId);

    function tick() {
      if (!state.usingWebAudioLoop || !state.audioPlaying || !wavEngine.buffer || !wavEngine.ctx) {
        return;
      }
      if (!state.isSeeking) {
        var dur = wavEngine.buffer.duration;
        var elapsed = getWavCurrentTime();
        if (elapsed < 0) elapsed = 0;
        if (els.timeCurrent) els.timeCurrent.textContent = formatTime(elapsed);
        if (els.timeTotal) els.timeTotal.textContent = formatTime(dur);
        if (els.seekBar && dur > 0) {
          els.seekBar.max = String(dur);
          els.seekBar.value = String(elapsed);
          setRangeVisual(els.seekBar, elapsed / dur);
        }
      }
      wavEngine.rafId = requestAnimationFrame(tick);
    }

    wavEngine.rafId = requestAnimationFrame(tick);
  }

  function playWavBufferAt(buffer, offsetSec) {
    var ctx = ensureWavAudioContext();
    if (!ctx) return false;
    stopWavLoopNode();

    var dur = buffer.duration || 1;
    var safeOffset = Math.max(0, Math.min(offsetSec || 0, dur - 0.01));

    var source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = 0;
    source.loopEnd = dur;
    source.connect(wavEngine.gainNode);
    source.start(0, safeOffset);

    wavEngine.source = source;
    wavEngine.buffer = buffer;
    wavEngine.offset = safeOffset;
    wavEngine.anchorCtxTime = ctx.currentTime;
    wavEngine.anchorOffset = safeOffset;

    state.usingWebAudioLoop = true;
    state.audioPlaying = true;
    updateTransportUI();
    syncVinylAndStatus();
    renderCatalog();
    startWavLoopTick();
    return true;
  }

  function startGaplessWavLoop(track, offsetSec) {
    var token = ++wavEngine.loadToken;
    var cached = wavEngine.cache[track.id];

    audioEl.pause();

    if (cached) {
      state.wavLoading = false;
      playWavBufferAt(cached, offsetSec || 0);
      return;
    }

    var ctx = ensureWavAudioContext();
    if (!ctx || typeof window.fetch !== 'function') {
      fallbackAudioElementWavLoop(track, offsetSec);
      return;
    }

    state.wavLoading = true;
    updateTransportUI();

    fetch(mediaUrl(track.wav))
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .then(function (arrBuf) {
        return ctx.decodeAudioData(arrBuf);
      })
      .then(function (decoded) {
        if (token !== wavEngine.loadToken) return;
        wavEngine.cache[track.id] = decoded;
        state.wavLoading = false;
        if (state.loopActive) {
          playWavBufferAt(decoded, offsetSec || 0);
        } else {
          updateTransportUI();
        }
      })
      .catch(function () {
        if (token !== wavEngine.loadToken) return;
        state.wavLoading = false;
        fallbackAudioElementWavLoop(track, offsetSec);
      });
  }

  function fallbackAudioElementWavLoop(track, offsetSec) {
    stopWavLoopNode();
    audioEl.src = mediaUrl(track.wav);
    audioEl.loop = true;

    function playWhenReady() {
      if (offsetSec && isFinite(audioEl.duration) && audioEl.duration > 0) {
        audioEl.currentTime = Math.min(offsetSec, audioEl.duration - 0.1);
      }
      var p = audioEl.play();
      if (p && p.catch) p.catch(function () {});
    }

    if (audioEl.readyState >= 1) {
      playWhenReady();
    } else {
      audioEl.addEventListener('loadedmetadata', playWhenReady, { once: true });
    }
    state.audioPlaying = true;
    updateTransportUI();
    syncVinylAndStatus();
  }

  function loadTrackAudioSource(track, autoplay) {
    stopWavLoopNode();
    audioEl.loop = false;

    if (!track.mp3) {
      audioEl.removeAttribute('src');
      audioEl.load();
      state.audioPlaying = false;
      updateTransportUI();
      return;
    }

    var file = getActiveAudioFile(track);
    audioEl.src = mediaUrl(file);
    audioEl.load();

    if (els.timeCurrent) els.timeCurrent.textContent = '0:00';
    if (els.timeTotal) els.timeTotal.textContent = track.duration;
    if (els.seekBar) {
      els.seekBar.value = '0';
      setRangeVisual(els.seekBar, 0);
    }

    if (autoplay) {
      if (state.loopActive && track.wavIsLoop && track.wav) {
        startGaplessWavLoop(track, 0);
      } else {
        audioEl.loop = Boolean(state.loopActive && !track.wavIsLoop);
        var playPromise = audioEl.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(function () {
            state.audioPlaying = false;
            updateTransportUI();
            syncVinylAndStatus();
          });
        }
      }
    }
  }

  function toggleAudioPlayPause() {
    var track = TRACKS[state.currentIndex];
    if (!track || !track.mp3) return;

    if (state.usingWebAudioLoop) {
      if (state.audioPlaying) {
        wavEngine.offset = getWavCurrentTime();
        stopWavLoopNode();
        state.audioPlaying = false;
      } else {
        startGaplessWavLoop(track, wavEngine.offset || 0);
      }
      updateTransportUI();
      syncVinylAndStatus();
      renderCatalog();
      return;
    }

    if (audioEl.paused) {
      if (state.loopActive && track.wavIsLoop && track.wav) {
        startGaplessWavLoop(track, audioEl.currentTime || 0);
      } else {
        audioEl.loop = Boolean(state.loopActive && !track.wavIsLoop);
        var p = audioEl.play();
        if (p && p.catch) p.catch(function () {});
      }
    } else {
      audioEl.pause();
    }
  }

  function switchStem(newStem) {
    var track = TRACKS[state.currentIndex];
    if (!track || !track.instMp3 || state.stem === newStem) return;

    var wasPlaying = state.audioPlaying;
    var prevTime = audioEl.currentTime || 0;

    state.stem = newStem;
    updateStemButtons();
    updateDeckMetadata();
    syncVinylAndStatus();

    audioEl.src = mediaUrl(getActiveAudioFile(track));
    audioEl.addEventListener('loadedmetadata', function onMeta() {
      if (isFinite(audioEl.duration) && prevTime < audioEl.duration) {
        audioEl.currentTime = prevTime;
      }
      if (wasPlaying) {
        var p = audioEl.play();
        if (p && p.catch) p.catch(function () {});
      }
    }, { once: true });
    audioEl.load();
  }

  function toggleLoopMode() {
    var track = TRACKS[state.currentIndex];
    if (!track || !track.mp3) return;

    state.loopActive = !state.loopActive;

    if (track.wavIsLoop && track.wav) {
      if (state.loopActive) {
        var offset = audioEl.currentTime || 0;
        if (state.audioPlaying) {
          startGaplessWavLoop(track, offset);
        }
        showToast(t('toast.wavLoopOn'));
      } else {
        var wasPlaying = state.audioPlaying;
        var curOffset = state.usingWebAudioLoop
          ? getWavCurrentTime()
          : audioEl.currentTime || 0;

        wavEngine.loadToken++;
        state.wavLoading = false;
        stopWavLoopNode();
        audioEl.src = mediaUrl(getActiveAudioFile(track));
        audioEl.loop = false;

        audioEl.addEventListener('loadedmetadata', function () {
          if (isFinite(audioEl.duration) && curOffset < audioEl.duration) {
            audioEl.currentTime = curOffset;
          }
          if (wasPlaying) {
            var p = audioEl.play();
            if (p && p.catch) p.catch(function () {});
          }
        }, { once: true });
        audioEl.load();
      }
    } else {
      audioEl.loop = state.loopActive;
    }

    updateTransportUI();
    syncVinylAndStatus();
  }

  /* --------------------------------------------------------------------------
   * Synced Multi-Language Lyrics Engine (Runtime per-language .lrc loader)
   * ----------------------------------------------------------------------- */
  var lyricsCache = Object.create(null);
  var lyricsLoading = Object.create(null);

  function parseLrcText(lrcText) {
    var lines = String(lrcText || '').split(/\r?\n/);
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^\[(\d{2}):(\d{2})\.(\d+)\](.*)$/);
      if (!m) continue;
      var min = parseInt(m[1], 10);
      var sec = parseInt(m[2], 10);
      var frac = parseFloat('0.' + m[3]);
      out.push({
        time: Math.round((min * 60 + sec + frac) * 1000) / 1000,
        text: m[4].trim()
      });
    }
    return out;
  }

  function loadTrackLyrics(track) {
    if (!hasLyrics(track)) return;
    if (lyricsCache[track.id] || lyricsLoading[track.id]) return;
    lyricsLoading[track.id] = true;

    var langs = getTrackLyricLangs(track);
    var reqs = langs.map(function (langMeta) {
      var filename = track.lyrics[langMeta.code];
      return fetch(mediaUrl(filename))
        .then(function (r) {
          return r.ok ? r.text() : '';
        })
        .catch(function () { return ''; })
        .then(function (txt) {
          return { code: langMeta.code, lines: parseLrcText(txt) };
        });
    });

    Promise.all(reqs)
      .then(function (results) {
        var byCode = Object.create(null);
        var baseLines = null;
        for (var i = 0; i < results.length; i++) {
          var res = results[i];
          if (res.lines.length) {
            byCode[res.code] = res.lines;
            if (!baseLines || res.code === 'ko') {
              baseLines = res.lines;
            }
          }
        }
        if (!baseLines || !baseLines.length) {
          lyricsLoading[track.id] = false;
          return;
        }

        var combined = [];
        for (var j = 0; j < baseLines.length; j++) {
          var row = {
            time: baseLines[j].time,
            ko: (byCode.ko && byCode.ko[j]) ? byCode.ko[j].text : baseLines[j].text
          };
          for (var k = 0; k < langs.length; k++) {
            var code = langs[k].code;
            if (code !== 'ko') {
              var langList = byCode[code];
              row[code] = (langList && langList[j]) ? langList[j].text : row.ko;
            }
          }
          combined.push(row);
        }

        lyricsCache[track.id] = combined;
        lyricsLoading[track.id] = false;
        if (TRACKS[state.currentIndex] && TRACKS[state.currentIndex].id === track.id) {
          renderLyricsPanel();
        }
      })
      .catch(function () {
        lyricsLoading[track.id] = false;
      });
  }

  function getTrackLyrics(track) {
    if (!hasLyrics(track)) return null;
    if (!lyricsCache[track.id]) {
      loadTrackLyrics(track);
      return null;
    }
    return lyricsCache[track.id];
  }

  function updateLyricDownloadLinks(track) {
    var active = getActiveLyricFile(track);
    if (!active) {
      if (els.dlLrcLink) els.dlLrcLink.hidden = true;
      if (els.lyricsDlLink) els.lyricsDlLink.hidden = true;
      return;
    }

    var langMeta = findLyricLang(active.code);
    var langLabel = langMeta ? langMeta.label : active.code.toUpperCase();
    var href = mediaUrl(active.file);
    var titleText = t('dl.lrcTitle', { lang: langLabel });

    if (els.dlLrcLink) {
      els.dlLrcLink.hidden = false;
      els.dlLrcLink.href = href;
      els.dlLrcLink.setAttribute('download', active.file);
      els.dlLrcLink.title = titleText;
      if (els.dlLrcLabel) els.dlLrcLabel.textContent = 'LRC \u00B7 ' + langLabel;
    }

    if (els.lyricsDlLink) {
      els.lyricsDlLink.hidden = false;
      els.lyricsDlLink.href = href;
      els.lyricsDlLink.setAttribute('download', active.file);
      els.lyricsDlLink.title = titleText;
    }
  }

  function renderLyricLangTabs() {
    if (!els.lyricsLangTabs) return;
    var track = TRACKS[state.currentIndex];
    var langs = getTrackLyricLangs(track);
    if (langs.length && (!track || !hasLyrics(track) || !track.lyrics[state.lyricLang])) {
      state.lyricLang = langs[0].code;
    }
    els.lyricsLangTabs.innerHTML = '';
    for (var i = 0; i < langs.length; i++) {
      var item = langs[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lyric-lang-btn' + (state.lyricLang === item.code ? ' is-active' : '');
      btn.setAttribute('data-lyric-lang', item.code);
      btn.textContent = item.label;
      els.lyricsLangTabs.appendChild(btn);
    }
  }

  function renderLyricsPanel() {
    var track = TRACKS[state.currentIndex];
    updateLyricDownloadLinks(track);
    var entries = getTrackLyrics(track);

    if (!entries || !entries.length) {
      if (els.lyricsPanel) els.lyricsPanel.hidden = true;
      if (els.audioDeckLayout) els.audioDeckLayout.classList.remove('has-lyrics');
      lyricRowEls = [];
      return;
    }

    if (els.lyricsPanel) els.lyricsPanel.hidden = false;
    if (els.audioDeckLayout) els.audioDeckLayout.classList.add('has-lyrics');
    if (els.lyricsKicker) {
      els.lyricsKicker.textContent = t('lyrics.kicker');
    }
    if (!els.lyricsScroll) return;

    els.lyricsScroll.innerHTML = '';
    lyricRowEls = [];
    state.activeLyricIdx = -1;

    var langMeta = findLyricLang(state.lyricLang);
    var isRtl = Boolean(langMeta && langMeta.rtl);

    for (var i = 0; i < entries.length; i++) {
      (function (idx, item) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lyric-line';
        if (isRtl) {
          btn.setAttribute('dir', 'rtl');
        }

        var timeSpan = document.createElement('span');
        timeSpan.className = 'lyric-time';
        timeSpan.textContent = formatLyricTimestamp(item.time);

        var bodySpan = document.createElement('span');
        bodySpan.className = 'lyric-body';

        var primaryText = document.createElement('span');
        primaryText.className = 'lyric-text';
        primaryText.textContent = item[state.lyricLang] || item.ko;
        bodySpan.appendChild(primaryText);

        if (state.lyricDual && state.lyricLang !== 'ko') {
          var subText = document.createElement('span');
          subText.className = 'lyric-sub';
          subText.setAttribute('dir', 'ltr');
          subText.textContent = item.ko;
          bodySpan.appendChild(subText);
        }

        btn.appendChild(timeSpan);
        btn.appendChild(bodySpan);

        btn.addEventListener('click', function () {
          jumpToLyricTime(item.time);
        });

        els.lyricsScroll.appendChild(btn);
        lyricRowEls[idx] = btn;
      })(i, entries[i]);
    }

    syncLyricsToTime(audioEl.currentTime || 0, true);
  }

  function jumpToLyricTime(targetTime) {
    var track = TRACKS[state.currentIndex];
    if (!track || !track.mp3) return;
    state.lyricsUserScrollUntil = 0;

    if (audioEl.readyState >= 1) {
      audioEl.currentTime = targetTime;
    } else {
      audioEl.addEventListener('loadedmetadata', function () {
        if (isFinite(audioEl.duration) && targetTime < audioEl.duration) {
          audioEl.currentTime = targetTime;
        }
      }, { once: true });
    }

    if (audioEl.paused) {
      var p = audioEl.play();
      if (p && p.catch) p.catch(function () {});
    }
    syncLyricsToTime(targetTime, true);
  }

  function syncLyricsToTime(currentTime, forceScroll) {
    var track = TRACKS[state.currentIndex];
    var entries = getTrackLyrics(track);
    if (!entries || !lyricRowEls.length) return;

    var found = -1;
    for (var i = 0; i < entries.length; i++) {
      if (currentTime + CONFIG.lyricsLeadSec >= entries[i].time) {
        found = i;
      } else {
        break;
      }
    }

    if (found === state.activeLyricIdx && !forceScroll) return;

    if (state.activeLyricIdx >= 0 && lyricRowEls[state.activeLyricIdx]) {
      lyricRowEls[state.activeLyricIdx].classList.remove('is-current');
    }
    state.activeLyricIdx = found;

    if (found >= 0 && lyricRowEls[found]) {
      var activeEl = lyricRowEls[found];
      activeEl.classList.add('is-current');

      if (els.lyricsScroll && Date.now() > state.lyricsUserScrollUntil) {
        var container = els.lyricsScroll;
        var containerRect = container.getBoundingClientRect();
        var activeRect = activeEl.getBoundingClientRect();
        var relativeTop = (activeRect.top - containerRect.top) + container.scrollTop;
        var targetTop = relativeTop - (container.clientHeight / 2) + (activeRect.height / 2);
        var maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
        var clampedTop = Math.max(0, Math.min(maxScroll, targetTop));
        container.scrollTo({
          top: clampedTop,
          behavior: forceScroll ? 'auto' : 'smooth'
        });
      }
    } else if (found === -1 && els.lyricsScroll && Date.now() > state.lyricsUserScrollUntil) {
      els.lyricsScroll.scrollTo({
        top: 0,
        behavior: forceScroll ? 'auto' : 'smooth'
      });
    }
  }

  /* --------------------------------------------------------------------------
   * Runtime ID3v2 Embedded Cover Loader + OS MediaSession
   * ----------------------------------------------------------------------- */
  function parseId3v2HeaderSize(b) {
    if (b.length < 10 || b[0] !== 73 || b[1] !== 68 || b[2] !== 51) return 0;
    return ((b[6] & 0x7f) << 21) | ((b[7] & 0x7f) << 14) | ((b[8] & 0x7f) << 7) | (b[9] & 0x7f);
  }

  function parseId3v2Cover(buf) {
    var b = new Uint8Array(buf);
    var tagSize = parseId3v2HeaderSize(b);
    if (!tagSize) return null;
    var ver = b[3];
    var end = Math.min(b.length, 10 + tagSize);
    var pos = 10;

    // Skip extended header if present
    if ((b[5] & 0x40) !== 0 && pos + 4 <= end) {
      var extSize = ver === 4
        ? ((b[pos] & 0x7f) << 21) | ((b[pos + 1] & 0x7f) << 14) | ((b[pos + 2] & 0x7f) << 7) | (b[pos + 3] & 0x7f)
        : (b[pos] << 24) | (b[pos + 1] << 16) | (b[pos + 2] << 8) | b[pos + 3];
      pos += ver === 4 ? extSize : 4 + extSize;
    }

    while (pos + 10 <= end) {
      var fid = String.fromCharCode(b[pos], b[pos + 1], b[pos + 2], b[pos + 3]);
      if (!/^[A-Z0-9]{4}$/.test(fid)) break;
      var fsize = ver === 4
        ? ((b[pos + 4] & 0x7f) << 21) | ((b[pos + 5] & 0x7f) << 14) | ((b[pos + 6] & 0x7f) << 7) | (b[pos + 7] & 0x7f)
        : (b[pos + 4] << 24) | (b[pos + 5] << 16) | (b[pos + 6] << 8) | b[pos + 7];
      if (fsize <= 0 || pos + 10 + fsize > end) break;

      if (fid === 'APIC' && fsize > 8) {
        var data = b.subarray(pos + 10, pos + 10 + fsize);
        var apicEnc = data[0];
        var p = 1;
        var mimeStart = p;
        while (p < data.length && data[p] !== 0) p++;
        var mime = String.fromCharCode.apply(null, data.subarray(mimeStart, p)) || 'image/png';
        p += 2;
        if (apicEnc === 1 || apicEnc === 2) {
          while (p + 1 < data.length && !(data[p] === 0 && data[p + 1] === 0)) p += 2;
          p += 2;
        } else {
          while (p < data.length && data[p] !== 0) p++;
          p++;
        }
        if (p < data.length) {
          return { coverBlob: new Blob([data.subarray(p)], { type: mime }) };
        }
      }
      pos += 10 + fsize;
    }
    return null;
  }

  function fetchId3CoverForFile(filename) {
    var url = mediaUrl(filename);
    var probeEnd = CONFIG.id3ProbeBytes - 1;
    return fetch(url, { headers: { Range: 'bytes=0-' + probeEnd } })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .then(function (buf) {
        var b = new Uint8Array(buf);
        var tagSize = parseId3v2HeaderSize(b);
        if (tagSize > 0 && 10 + tagSize > b.length) {
          return fetch(url, { headers: { Range: 'bytes=0-' + (10 + tagSize - 1) } })
            .then(function (res2) { return res2.arrayBuffer(); });
        }
        return buf;
      })
      .then(function (fullBuf) {
        return parseId3v2Cover(fullBuf);
      });
  }

  function loadAlbumCovers() {
    if (typeof window.fetch !== 'function') return;

    ALBUMS.forEach(function (album) {
      if (album.cover) return;
      var repTrack = null;
      for (var i = 0; i < TRACKS.length; i++) {
        var tr = TRACKS[i];
        if (tr.albumId === album.id && tr.mp3 && !tr.cover) {
          repTrack = tr;
          break;
        }
      }
      if (!repTrack) return;

      fetchId3CoverForFile(repTrack.mp3)
        .then(function (parsed) {
          if (!parsed || !parsed.coverBlob) return;
          albumCoverCache[album.id] = URL.createObjectURL(parsed.coverBlob);
          updateDeckMetadata();
          renderCatalog();
        })
        .catch(function () {
          // Keep fallback cover if fetch fails
        });
    });
  }

  function displayMeta(track) {
    if (!track) return null;
    var isInst = state.stem === 'inst' && Boolean(track.instMp3);
    return {
      title: isInst ? (track.instTitle || trackTitle(track)) : trackTitle(track),
      album: albumTitle(track),
      artist: trackArtist(track),
      year: trackYear(track),
      genre: track.genre,
      trackNumber: isInst ? (track.instTrackNumber || track.trackNumber) : track.trackNumber
    };
  }

  function formatTrackNum(num) {
    if (!num) return '--';
    var n = String(num).split('/')[0].trim();
    return /^\d$/.test(n) ? '0' + n : n;
  }

  function syncMediaSession(track, disp) {
    if (!('mediaSession' in navigator) || typeof window.MediaMetadata !== 'function') return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: disp.title || trackTitle(track),
        artist: disp.artist || trackArtist(track),
        album: disp.album || SITE.brand,
        artwork: [{ src: coverUrl(track), sizes: '512x512', type: 'image/png' }]
      });
      navigator.mediaSession.setActionHandler('play', function () {
        if (!state.audioPlaying) toggleAudioPlayPause();
      });
      navigator.mediaSession.setActionHandler('pause', function () {
        if (state.audioPlaying) toggleAudioPlayPause();
      });
      navigator.mediaSession.setActionHandler('previoustrack', function () {
        stepTrack(-1);
      });
      navigator.mediaSession.setActionHandler('nexttrack', function () {
        stepTrack(1);
      });
    } catch (e) {
      // Ignore MediaSession errors on unsupported platforms
    }
  }

  /* --------------------------------------------------------------------------
   * UI Sync & Video Stage
   * ----------------------------------------------------------------------- */
  function renderHero() {
    var featured = TRACKS[FEATURED_INDEX] || TRACKS[0];
    if (els.heroPlayLabel && featured) {
      els.heroPlayLabel.textContent = t('hero.playFeatured', { title: trackTitle(featured) });
    }

    var mainChannel = null;
    for (var i = 0; i < CHANNELS.length; i++) {
      if (CHANNELS[i].main) {
        mainChannel = CHANNELS[i];
        break;
      }
    }
    if (!mainChannel && CHANNELS.length) mainChannel = CHANNELS[0];

    if (mainChannel) {
      if (els.heroYtLink) els.heroYtLink.href = mainChannel.url;
      if (els.heroYtLabel) {
        els.heroYtLabel.textContent = t('hero.ytButton', { handle: mainChannel.handle });
      }
    }
  }

  function renderChannels() {
    if (!els.channelDirectory) return;
    els.channelDirectory.innerHTML = '';

    for (var i = 0; i < CHANNELS.length; i++) {
      var ch = CHANNELS[i];
      var row = document.createElement('a');
      row.href = ch.url;
      row.target = '_blank';
      row.rel = 'noopener noreferrer';
      row.className = 'dir-row' + (ch.main ? ' is-main' : '');

      var left = document.createElement('div');
      left.className = 'dir-left';

      var num = document.createElement('span');
      num.className = 'dir-num';
      num.textContent = (i + 1 < 10 ? '0' : '') + (i + 1);

      var info = document.createElement('div');
      info.className = 'dir-info';

      var nameLine = document.createElement('div');
      nameLine.className = 'dir-name-line';

      var nameSpan = document.createElement('span');
      nameSpan.className = 'dir-name';
      nameSpan.textContent = ch.name;
      nameLine.appendChild(nameSpan);

      if (ch.main) {
        var badge = document.createElement('span');
        badge.className = 'dir-main-badge';
        badge.textContent = t('channels.main');
        nameLine.appendChild(badge);
      }

      var handleSpan = document.createElement('span');
      handleSpan.className = 'dir-handle';
      handleSpan.textContent = ch.handle + ' — ' + ch.desc;

      info.appendChild(nameLine);
      info.appendChild(handleSpan);
      left.appendChild(num);
      left.appendChild(info);

      var right = document.createElement('div');
      right.className = 'dir-right';

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'copy-btn';
      copyBtn.setAttribute('data-copy', ch.copy || ch.handle);
      copyBtn.setAttribute('aria-label', t('a11y.copyHandleAria', { name: ch.name }));
      copyBtn.setAttribute('title', t('a11y.copyHandle'));
      copyBtn.innerHTML =
        '<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>' +
          '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>' +
        '</svg>';

      var arrow = document.createElement('span');
      arrow.className = 'dir-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '\u2197';

      right.appendChild(copyBtn);
      right.appendChild(arrow);

      row.appendChild(left);
      row.appendChild(right);
      els.channelDirectory.appendChild(row);
    }
  }

  function updateStemButtons() {
    if (!els.stemToggle) return;
    var btns = els.stemToggle.querySelectorAll('[data-stem]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('is-active', btns[i].getAttribute('data-stem') === state.stem);
    }
  }

  function formatTrackBadge(track, disp) {
    var album = (disp && disp.album) || albumTitle(track) || SITE.brand;
    var num = formatTrackNum((disp && disp.trackNumber) || track.trackNumber);
    return album + ' · ' + num;
  }

  function updateDeckMetadata() {
    var track = TRACKS[state.currentIndex] || TRACKS[0];
    if (!track) return;
    var disp = displayMeta(track);
    var badgeText = formatTrackBadge(track, disp);

    if (els.deckCoverImg) {
      els.deckCoverImg.src = coverUrl(track);
      els.deckCoverImg.alt = (disp.album || disp.title) + ' cover';
    }
    if (els.nowCat) els.nowCat.textContent = badgeText;
    if (els.nowTuning) els.nowTuning.textContent = trackTuning(track);
    if (els.nowTitle) els.nowTitle.textContent = disp.title;
    if (els.nowAlbum) els.nowAlbum.textContent = disp.album || '-';
    if (els.nowYear) els.nowYear.textContent = disp.year || '-';
    if (els.nowGenre) els.nowGenre.textContent = disp.genre || '-';
    if (els.nowTrackNum) els.nowTrackNum.textContent = formatTrackNum(disp.trackNumber);
    if (els.nowNote) els.nowNote.textContent = trackNote(track);

    syncMediaSession(track, disp);

    if (els.stemToggle) {
      els.stemToggle.hidden = !track.instMp3;
      updateStemButtons();
    }

    // Downloads
    if (els.dlMp3Link) {
      els.dlMp3Link.hidden = !track.mp3;
      if (track.mp3) {
        els.dlMp3Link.href = mediaUrl(track.mp3);
        els.dlMp3Link.setAttribute('download', track.mp3);
      }
    }

    if (els.dlInstLink) {
      els.dlInstLink.hidden = !track.instMp3;
      if (track.instMp3) {
        els.dlInstLink.href = mediaUrl(track.instMp3);
        els.dlInstLink.setAttribute('download', track.instMp3);
      }
    }

    if (els.dlWavLink) {
      els.dlWavLink.hidden = !track.wav;
      if (track.wav) {
        els.dlWavLink.href = mediaUrl(track.wav);
        els.dlWavLink.setAttribute('download', track.wav);
        els.dlWavLink.title = track.wavIsLoop
          ? t('dl.wavLoopTitle')
          : t('dl.wavMasterTitle');
      }
    }

    updateLyricDownloadLinks(track);
    syncVinylAndStatus();
  }

  function updateTransportUI() {
    var track = TRACKS[state.currentIndex] || TRACKS[0];

    if (els.audioPlayBtn) {
      els.audioPlayBtn.classList.toggle('is-playing', state.audioPlaying);
    }
    if (els.audioPlayLabel) {
      els.audioPlayLabel.textContent = state.audioPlaying ? t('player.pause') : t('player.play');
    }
    if (els.muteBtn) {
      els.muteBtn.classList.toggle('is-muted', state.muted || state.volume === 0);
    }
    if (els.volumeSlider) {
      var effectiveVol = state.muted ? 0 : state.volume;
      els.volumeSlider.value = String(effectiveVol);
      setRangeVisual(els.volumeSlider, effectiveVol);
    }

    if (els.loopToggleBtn && els.loopBtnLabel) {
      els.loopToggleBtn.classList.toggle('is-active', state.loopActive);
      els.loopToggleBtn.classList.toggle('is-loading', state.wavLoading);
      els.loopToggleBtn.setAttribute('aria-pressed', String(state.loopActive));

      if (state.wavLoading) {
        els.loopBtnLabel.textContent = t('player.loopWavLoading');
      } else if (track && track.wavIsLoop) {
        els.loopBtnLabel.textContent = t('player.loopWav');
      } else {
        els.loopBtnLabel.textContent = t('player.loopRepeat');
      }
    }
  }

  function syncVinylAndStatus() {
    var track = TRACKS[state.currentIndex] || TRACKS[0];
    var isSpinning = state.audioPlaying;

    if (els.vinylStage) {
      els.vinylStage.classList.toggle('is-spinning', isSpinning);
    }

    if (els.playerStatus && track) {
      var label = t('player.statusReady');
      if (state.audioPlaying && state.loopActive && track.wavIsLoop) {
        label = t('player.statusWavLoop');
      } else if (isSpinning) {
        label = t('player.statusPlaying');
      }
      els.playerStatus.textContent = label;
    }
  }

  function findAdjacentPlayableIndex(direction) {
    var total = TRACKS.length;
    if (!total) return -1;
    for (var step = 1; step <= total; step++) {
      var idx = (((state.currentIndex + direction * step) % total) + total) % total;
      if (TRACKS[idx].mp3) return idx;
    }
    return -1;
  }

  function stepTrack(direction) {
    var idx = findAdjacentPlayableIndex(direction);
    if (idx >= 0) selectTrack(idx, true);
  }

  function selectTrack(index, autoplay) {
    var total = TRACKS.length;
    if (!total) return;

    var normalized = ((index % total) + total) % total;
    var track = TRACKS[normalized];

    stopAllAudio();
    state.currentIndex = normalized;
    state.stem = 'vocal';

    renderLyricLangTabs();
    updateDeckMetadata();
    renderLyricsPanel();
    loadTrackAudioSource(track, Boolean(autoplay));

    updateTransportUI();
    syncVinylAndStatus();
    renderCatalog();
  }

  function scrollToPlayer() {
    var playerSection = document.getElementById('player');
    if (playerSection) {
      playerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* --------------------------------------------------------------------------
   * Discography Renderer
   * ----------------------------------------------------------------------- */
  function getActiveAlbums() {
    var used = Object.create(null);
    for (var i = 0; i < TRACKS.length; i++) {
      used[TRACKS[i].albumId] = true;
    }
    var active = [];
    for (var j = 0; j < ALBUMS.length; j++) {
      if (used[ALBUMS[j].id]) active.push(ALBUMS[j]);
    }
    return active;
  }

  function renderDiscoKicker() {
    if (!els.discoKicker) return;
    els.discoKicker.textContent = t('disco.kicker', {
      albums: getActiveAlbums().length,
      tracks: TRACKS.length
    });
  }

  function renderFilterTabs() {
    if (!els.filterTabs) return;
    els.filterTabs.innerHTML = '';

    var allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'filter-tab' + (state.filter === 'all' ? ' is-active' : '');
    allBtn.setAttribute('data-filter', 'all');
    allBtn.textContent = t('disco.filterAll', { n: TRACKS.length });
    els.filterTabs.appendChild(allBtn);

    var albums = getActiveAlbums();
    for (var i = 0; i < albums.length; i++) {
      var album = albums[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-tab' + (state.filter === album.id ? ' is-active' : '');
      btn.setAttribute('data-filter', album.id);
      btn.textContent = localized(album.title);
      els.filterTabs.appendChild(btn);
    }
  }

  function getFilteredAlbums() {
    var albums = getActiveAlbums();
    var out = [];
    for (var a = 0; a < albums.length; a++) {
      var album = albums[a];
      if (state.filter !== 'all' && album.id !== state.filter) continue;
      var albumTracks = [];
      for (var i = 0; i < TRACKS.length; i++) {
        if (TRACKS[i].albumId === album.id) {
          albumTracks.push({ track: TRACKS[i], index: i });
        }
      }
      if (albumTracks.length) {
        out.push({ album: album, tracks: albumTracks });
      }
    }
    return out;
  }

  function formatAlbumTrackCount(n) {
    return n === 1 ? t('disco.trackSingle') : t('disco.tracksCount', { n: n });
  }

  function createEqBars() {
    var wrap = document.createElement('span');
    wrap.className = 'eq-bars';
    wrap.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 3; i++) {
      wrap.appendChild(document.createElement('span'));
    }
    return wrap;
  }

  function buildTrackFeatureTags(tr) {
    var tags = document.createElement('div');
    tags.className = 'row-tags';

    var tuning = trackTuning(tr);
    if (tuning && tuning !== SITE.defaultTuning) {
      var t1 = document.createElement('span');
      t1.className = 'stamp';
      t1.textContent = tuning;
      tags.appendChild(t1);
    }

    if (hasLyrics(tr)) {
      var tLyr = document.createElement('span');
      tLyr.className = 'stamp stamp--feature';
      tLyr.textContent = t('tag.lyrics');
      tags.appendChild(tLyr);
    }

    if (tr.wavIsLoop) {
      var tWav = document.createElement('span');
      tWav.className = 'stamp stamp--feature';
      tWav.textContent = t('tag.wavLoop');
      tags.appendChild(tWav);
    }

    return tags;
  }

  function collectAlbumGenres(entries) {
    var seen = Object.create(null);
    var list = [];
    for (var i = 0; i < entries.length; i++) {
      var g = entries[i].track.genre;
      if (g && !seen[g]) {
        seen[g] = true;
        list.push(g);
      }
    }
    return list.slice(0, 2).join(' · ');
  }

  function renderCatalog() {
    if (!els.trackCatalog) return;
    var albumEntries = getFilteredAlbums();
    els.trackCatalog.innerHTML = '';

    var anyPlaying = state.audioPlaying;

    if (state.view === 'sleeves') {
      var grid = document.createElement('div');
      grid.className = 'catalog-albums-sleeves';

      for (var i = 0; i < albumEntries.length; i++) {
        (function (group) {
          var album = group.album;
          var tracks = group.tracks;
          var firstEntry = tracks[0];
          var albumCover = coverUrl(firstEntry.track);
          var albTitle = localized(album.title);
          var albYear = album.year || '';
          var albumHasActive = false;
          for (var c = 0; c < tracks.length; c++) {
            if (tracks[c].index === state.currentIndex) {
              albumHasActive = true;
              break;
            }
          }

          var card = document.createElement('article');
          card.className = 'album-sleeve-card' + (albumHasActive ? ' is-active-album' : '');

          var head = document.createElement('div');
          head.className = 'album-sleeve-head';

          var coverBtn = document.createElement('button');
          coverBtn.type = 'button';
          coverBtn.className = 'album-sleeve-cover';
          coverBtn.setAttribute('aria-label', albTitle + ' — ' + t('disco.playAlbum'));

          var img = document.createElement('img');
          img.src = albumCover;
          img.alt = albTitle;
          img.loading = 'lazy';

          var yearTag = document.createElement('span');
          yearTag.className = 'sleeve-cat-tag';
          yearTag.textContent = albYear;

          var countTag = document.createElement('span');
          countTag.className = 'sleeve-dur-tag';
          countTag.textContent = formatAlbumTrackCount(tracks.length);

          coverBtn.appendChild(img);
          coverBtn.appendChild(yearTag);
          coverBtn.appendChild(countTag);
          coverBtn.addEventListener('click', function () {
            selectTrack(firstEntry.index, true);
            scrollToPlayer();
          });

          var info = document.createElement('div');
          info.className = 'album-sleeve-info';

          var titleEl = document.createElement('h3');
          titleEl.className = 'album-sleeve-title';
          titleEl.textContent = albTitle;

          var metaEl = document.createElement('p');
          metaEl.className = 'album-sleeve-meta';
          var genres = collectAlbumGenres(tracks);
          metaEl.textContent = albYear + ' · ' + formatAlbumTrackCount(tracks.length) + (genres ? ' · ' + genres : '');

          var playBtn = document.createElement('button');
          playBtn.type = 'button';
          playBtn.className = 'row-play-btn album-play-btn';
          playBtn.textContent = albumHasActive && anyPlaying ? t('disco.playingBtn') : t('disco.playAlbum');
          playBtn.addEventListener('click', function () {
            selectTrack(firstEntry.index, true);
            scrollToPlayer();
          });

          info.appendChild(titleEl);
          info.appendChild(metaEl);
          info.appendChild(playBtn);

          head.appendChild(coverBtn);
          head.appendChild(info);

          var tracklist = document.createElement('div');
          tracklist.className = 'album-tracklist';

          for (var k = 0; k < tracks.length; k++) {
            (function (entry) {
              var tr = entry.track;
              var isActive = entry.index === state.currentIndex;

              var btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'album-track-item' + (isActive ? ' is-active' : '');

              var numCol = document.createElement('span');
              numCol.className = 'album-track-num';
              var numText = document.createElement('span');
              numText.textContent = formatTrackNum(tr.trackNumber);
              numCol.appendChild(numText);
              if (isActive && anyPlaying) {
                numCol.appendChild(createEqBars());
              }

              var nameCol = document.createElement('span');
              nameCol.className = 'album-track-main';
              var nameText = document.createElement('span');
              nameText.className = 'album-track-title';
              nameText.textContent = trackTitle(tr);
              nameCol.appendChild(nameText);

              var tags = buildTrackFeatureTags(tr);
              var durEl = document.createElement('span');
              durEl.className = 'album-track-dur';
              durEl.textContent = tr.duration;

              btn.appendChild(numCol);
              btn.appendChild(nameCol);
              btn.appendChild(tags);
              btn.appendChild(durEl);

              btn.addEventListener('click', function () {
                selectTrack(entry.index, true);
                scrollToPlayer();
              });

              tracklist.appendChild(btn);
            })(tracks[k]);
          }

          card.appendChild(head);
          card.appendChild(tracklist);
          grid.appendChild(card);
        })(albumEntries[i]);
      }

      els.trackCatalog.appendChild(grid);
      return;
    }

    // Album-grouped LIST view
    var listWrap = document.createElement('div');
    listWrap.className = 'catalog-albums-list';

    for (var j = 0; j < albumEntries.length; j++) {
      (function (group) {
        var album = group.album;
        var tracks = group.tracks;
        var firstEntry = tracks[0];
        var albTitle = localized(album.title);
        var albYear = album.year || '';
        var albumHasActive = false;
        for (var c = 0; c < tracks.length; c++) {
          if (tracks[c].index === state.currentIndex) {
            albumHasActive = true;
            break;
          }
        }

        var section = document.createElement('section');
        section.className = 'album-group' + (albumHasActive ? ' is-active-album' : '');

        var head = document.createElement('div');
        head.className = 'album-group-head';

        var headLeft = document.createElement('div');
        headLeft.className = 'album-group-left';

        var thumb = document.createElement('div');
        thumb.className = 'album-group-thumb';
        var img = document.createElement('img');
        img.src = coverUrl(firstEntry.track);
        img.alt = albTitle;
        img.loading = 'lazy';
        thumb.appendChild(img);

        var headInfo = document.createElement('div');
        headInfo.className = 'album-group-info';
        var headTitle = document.createElement('h3');
        headTitle.className = 'album-group-title';
        headTitle.textContent = albTitle;
        var headMeta = document.createElement('div');
        headMeta.className = 'album-group-meta';
        headMeta.textContent = albYear + ' · ' + formatAlbumTrackCount(tracks.length);
        headInfo.appendChild(headTitle);
        headInfo.appendChild(headMeta);

        headLeft.appendChild(thumb);
        headLeft.appendChild(headInfo);

        var albPlayBtn = document.createElement('button');
        albPlayBtn.type = 'button';
        albPlayBtn.className = 'row-play-btn';
        albPlayBtn.textContent = albumHasActive && anyPlaying ? t('disco.playingBtn') : t('disco.playAlbum');
        albPlayBtn.addEventListener('click', function () {
          selectTrack(firstEntry.index, true);
          scrollToPlayer();
        });

        head.appendChild(headLeft);
        head.appendChild(albPlayBtn);

        var trackWrap = document.createElement('div');
        trackWrap.className = 'album-group-tracks';

        for (var m = 0; m < tracks.length; m++) {
          (function (entry) {
            var tr = entry.track;
            var isActive = entry.index === state.currentIndex;
            var trTitle = trackTitle(tr);

            var row = document.createElement('div');
            row.className = 'track-row' + (isActive ? ' is-active' : '');
            row.tabIndex = 0;
            row.setAttribute('role', 'button');
            row.setAttribute('aria-label', formatTrackNum(tr.trackNumber) + ' ' + trTitle);

            var catCol = document.createElement('div');
            catCol.className = 'row-cat';
            var catText = document.createElement('span');
            catText.textContent = formatTrackNum(tr.trackNumber);
            catCol.appendChild(catText);
            if (isActive && anyPlaying) {
              catCol.appendChild(createEqBars());
            }

            var titleCol = document.createElement('div');
            titleCol.className = 'row-title-col';
            var titleEl = document.createElement('div');
            titleEl.className = 'row-title';
            titleEl.textContent = trTitle;
            var subEl = document.createElement('div');
            subEl.className = 'row-sub';
            subEl.textContent = (tr.genre || '') + (trackNote(tr) ? ' · ' + trackNote(tr) : '');
            titleCol.appendChild(titleEl);
            titleCol.appendChild(subEl);

            var tagsCol = buildTrackFeatureTags(tr);

            var durCol = document.createElement('div');
            durCol.className = 'row-dur';
            durCol.textContent = tr.duration;

            var actionsCol = document.createElement('div');
            actionsCol.className = 'row-actions';

            var playBtn = document.createElement('button');
            playBtn.type = 'button';
            playBtn.className = 'row-play-btn';
            playBtn.textContent = isActive && anyPlaying ? t('disco.playingBtn') : t('disco.playBtn');
            playBtn.addEventListener('click', function (e) {
              e.stopPropagation();
              selectTrack(entry.index, true);
              scrollToPlayer();
            });
            actionsCol.appendChild(playBtn);

            row.appendChild(catCol);
            row.appendChild(titleCol);
            row.appendChild(tagsCol);
            row.appendChild(durCol);
            row.appendChild(actionsCol);

            row.addEventListener('click', function () {
              selectTrack(entry.index, true);
              scrollToPlayer();
            });

            row.addEventListener('keydown', function (e) {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectTrack(entry.index, true);
                scrollToPlayer();
              }
            });

            trackWrap.appendChild(row);
          })(tracks[m]);
        }

        section.appendChild(head);
        section.appendChild(trackWrap);
        listWrap.appendChild(section);
      })(albumEntries[j]);
    }

    els.trackCatalog.appendChild(listWrap);
  }

  /* --------------------------------------------------------------------------
   * Utilities: Clipboard Toast
   * ----------------------------------------------------------------------- */
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add('is-visible');
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, CONFIG.toastMs);
  }

  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(t('toast.copied') + text);
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(t('toast.copied') + text);
    } catch (e) {
      showToast(text);
    }
    document.body.removeChild(area);
  }

  /* --------------------------------------------------------------------------
   * Event Bindings
   * ----------------------------------------------------------------------- */
  function bindEvents() {
    if (els.langToggle) {
      els.langToggle.addEventListener('click', function () {
        applyLanguage(state.lang === 'ko' ? 'en' : 'ko');
      });
    }

    if (els.heroPlayBtn) {
      els.heroPlayBtn.addEventListener('click', function () {
        selectTrack(FEATURED_INDEX, true);
        scrollToPlayer();
      });
    }

    if (els.audioPlayBtn) {
      els.audioPlayBtn.addEventListener('click', toggleAudioPlayPause);
    }

    if (els.prevTrackBtn) {
      els.prevTrackBtn.addEventListener('click', function () {
        stepTrack(-1);
      });
    }
    if (els.nextTrackBtn) {
      els.nextTrackBtn.addEventListener('click', function () {
        stepTrack(1);
      });
    }

    // Volume & Mute
    if (els.volumeSlider) {
      els.volumeSlider.addEventListener('input', function () {
        var val = Number(this.value);
        state.volume = val;
        state.muted = val === 0;
        audioEl.volume = val;
        audioEl.muted = state.muted;
        if (wavEngine.gainNode && wavEngine.ctx) {
          wavEngine.gainNode.gain.setValueAtTime(state.muted ? 0 : val, wavEngine.ctx.currentTime);
        }
        updateTransportUI();
      });
    }

    if (els.muteBtn) {
      els.muteBtn.addEventListener('click', function () {
        state.muted = !state.muted;
        audioEl.muted = state.muted;
        if (wavEngine.gainNode && wavEngine.ctx) {
          wavEngine.gainNode.gain.setValueAtTime(state.muted ? 0 : state.volume, wavEngine.ctx.currentTime);
        }
        updateTransportUI();
      });
    }

    // Seek Bar
    if (els.seekBar) {
      els.seekBar.addEventListener('pointerdown', function () {
        state.isSeeking = true;
      });
      els.seekBar.addEventListener('input', function () {
        var val = Number(this.value);
        var max = Number(this.max) || 1;
        setRangeVisual(this, val / max);
        if (els.timeCurrent) els.timeCurrent.textContent = formatTime(val);
        syncLyricsToTime(val, false);
      });
      els.seekBar.addEventListener('change', function () {
        var val = Number(this.value);
        state.isSeeking = false;
        if (state.usingWebAudioLoop && wavEngine.buffer) {
          playWavBufferAt(wavEngine.buffer, val);
        } else if (isFinite(audioEl.duration)) {
          audioEl.currentTime = val;
        }
      });
      els.seekBar.addEventListener('pointerup', function () {
        state.isSeeking = false;
      });
    }

    // Stem Toggle (VOCAL / INST.)
    if (els.stemToggle) {
      els.stemToggle.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-stem]');
        if (!btn) return;
        switchStem(btn.getAttribute('data-stem'));
      });
    }

    // Loop Toggle (∞ WAV LOOP / REPEAT)
    if (els.loopToggleBtn) {
      els.loopToggleBtn.addEventListener('click', toggleLoopMode);
    }

    // Lyrics Controls
    if (els.lyricsLangTabs) {
      els.lyricsLangTabs.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-lyric-lang]');
        if (!btn) return;
        state.lyricLang = btn.getAttribute('data-lyric-lang') || CONFIG.defaultLang;
        renderLyricLangTabs();
        renderLyricsPanel();
        updateLyricDownloadLinks(TRACKS[state.currentIndex]);
      });
    }

    if (els.lyricsDualToggle) {
      els.lyricsDualToggle.classList.toggle('is-active', state.lyricDual);
      els.lyricsDualToggle.addEventListener('click', function () {
        state.lyricDual = !state.lyricDual;
        this.classList.toggle('is-active', state.lyricDual);
        this.setAttribute('aria-pressed', String(state.lyricDual));
        renderLyricsPanel();
      });
    }

    if (els.lyricsScroll) {
      els.lyricsScroll.addEventListener('wheel', function () {
        state.lyricsUserScrollUntil = Date.now() + CONFIG.lyricsUserScrollHoldMs;
      }, { passive: true });
      els.lyricsScroll.addEventListener('touchstart', function () {
        state.lyricsUserScrollUntil = Date.now() + CONFIG.lyricsUserScrollHoldMs;
      }, { passive: true });
    }

    // Native Audio Element Events
    audioEl.addEventListener('play', function () {
      state.audioPlaying = true;
      updateTransportUI();
      syncVinylAndStatus();
      renderCatalog();
    });

    audioEl.addEventListener('pause', function () {
      if (!state.usingWebAudioLoop) {
        state.audioPlaying = false;
        updateTransportUI();
        syncVinylAndStatus();
        renderCatalog();
      }
    });

    audioEl.addEventListener('loadedmetadata', function () {
      if (!isFinite(audioEl.duration)) return;
      if (els.timeTotal) els.timeTotal.textContent = formatTime(audioEl.duration);
      if (els.seekBar) {
        els.seekBar.max = String(audioEl.duration);
      }
    });

    audioEl.addEventListener('timeupdate', function () {
      if (state.usingWebAudioLoop || state.isSeeking) return;
      var cur = audioEl.currentTime || 0;
      var dur = isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
      if (els.timeCurrent) els.timeCurrent.textContent = formatTime(cur);
      if (els.seekBar && dur > 0) {
        els.seekBar.max = String(dur);
        els.seekBar.value = String(cur);
        setRangeVisual(els.seekBar, cur / dur);
      }
      syncLyricsToTime(cur, false);
    });

    audioEl.addEventListener('ended', function () {
      if (audioEl.loop || state.usingWebAudioLoop || !TRACKS.length) return;
      // Advance to next track that has local audio
      var foundIdx = findAdjacentPlayableIndex(1);
      if (foundIdx >= 0) {
        selectTrack(foundIdx, true);
      } else {
        stopAllAudio();
      }
    });

    // Catalog Filter & View Mode
    if (els.filterTabs) {
      els.filterTabs.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-filter]');
        if (!btn) return;
        state.filter = btn.getAttribute('data-filter') || 'all';
        renderFilterTabs();
        renderCatalog();
      });
    }

    if (els.viewSwitcher) {
      els.viewSwitcher.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-view]');
        if (!btn) return;
        state.view = btn.getAttribute('data-view') || 'sleeves';
        var all = els.viewSwitcher.querySelectorAll('.view-btn');
        for (var i = 0; i < all.length; i++) {
          all[i].classList.toggle('is-active', all[i] === btn);
        }
        renderCatalog();
      });
    }

    // Smooth Back-to-Top (#top)
    var topLinks = document.querySelectorAll('a[href="#top"]');
    for (var j = 0; j < topLinks.length; j++) {
      topLinks[j].addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Copy Handle Buttons (delegated)
    if (els.channelDirectory) {
      els.channelDirectory.addEventListener('click', function (e) {
        var btn = e.target.closest('.copy-btn');
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        copyText(btn.getAttribute('data-copy') || '');
      });
    }

    // Keyboard Shortcuts
    window.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === '[') {
        stepTrack(-1);
      } else if (e.key === ']') {
        stepTrack(1);
      } else if (e.key === ' ') {
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        toggleAudioPlayPause();
      } else if (e.key === 'ArrowLeft') {
        if (state.usingWebAudioLoop && wavEngine.buffer && wavEngine.ctx) {
          var curL = getWavCurrentTime();
          playWavBufferAt(wavEngine.buffer, Math.max(0, curL - CONFIG.seekStepSec));
        } else if (isFinite(audioEl.duration)) {
          audioEl.currentTime = Math.max(0, audioEl.currentTime - CONFIG.seekStepSec);
        }
      } else if (e.key === 'ArrowRight') {
        if (state.usingWebAudioLoop && wavEngine.buffer && wavEngine.ctx) {
          var curR = getWavCurrentTime();
          playWavBufferAt(wavEngine.buffer, (curR + CONFIG.seekStepSec) % wavEngine.buffer.duration);
        } else if (isFinite(audioEl.duration)) {
          audioEl.currentTime = Math.min(audioEl.duration - 0.5, audioEl.currentTime + CONFIG.seekStepSec);
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
   * Init
   * ----------------------------------------------------------------------- */
  function init() {
    validateData();
    renderLyricLangTabs();
    bindEvents();
    applyLanguage(loadSavedLang());
    selectTrack(FEATURED_INDEX, false);
    loadAlbumCovers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
