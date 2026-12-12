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
    stageMode: 'audio', // 'audio' | 'video'
    audioPlaying: false,
    videoPlaying: false,
    stem: 'vocal', // 'vocal' | 'inst'
    loopActive: false,
    wavLoading: false,
    usingWebAudioLoop: false,
    volume: CONFIG.defaultVolume,
    muted: false,
    isSeeking: false,
    filter: 'all',
    view: 'list',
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
    startTime: 0,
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
    stageModeSwitcher: document.getElementById('stage-mode-switcher'),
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
    lyricsPanel: document.getElementById('lyrics-panel'),
    lyricsKicker: document.getElementById('lyrics-kicker'),
    lyricsLangTabs: document.getElementById('lyrics-lang-tabs'),
    lyricsDualToggle: document.getElementById('lyrics-dual-toggle'),
    lyricsScroll: document.getElementById('lyrics-scroll'),
    videoStage: document.getElementById('video-stage'),
    playerFrame: document.getElementById('player-frame'),
    videoCat: document.getElementById('video-cat'),
    videoTitle: document.getElementById('video-title'),
    backToAudioBtn: document.getElementById('back-to-audio-btn'),
    videoPrevBtn: document.getElementById('video-prev-btn'),
    videoNextBtn: document.getElementById('video-next-btn'),
    videoYtLink: document.getElementById('video-yt-link'),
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
    return Boolean(track && track.lyrics && track.lyrics.lrc);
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

  function ytThumbUrl(videoId) {
    return 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg';
  }

  function coverUrl(track) {
    if (!track) return SITE.fallbackCover;
    if (track.cover) return track.cover;
    var album = getAlbum(track);
    if (album && album.cover) return album.cover;
    if (track.albumId && albumCoverCache[track.albumId]) return albumCoverCache[track.albumId];
    if (track.youtubeId) return ytThumbUrl(track.youtubeId);
    return SITE.fallbackCover;
  }

  function ytWatchUrl(videoId) {
    return 'https://www.youtube.com/watch?v=' + videoId;
  }

  function ytEmbedUrl(videoId) {
    return 'https://www.youtube.com/embed/' + videoId + '?rel=0&modestbranding=1&autoplay=1';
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
    renderVideoFrame();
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

  function startWavLoopTick() {
    if (wavEngine.rafId) cancelAnimationFrame(wavEngine.rafId);

    function tick() {
      if (!state.usingWebAudioLoop || !state.audioPlaying || !wavEngine.buffer || !wavEngine.ctx) {
        return;
      }
      if (!state.isSeeking) {
        var dur = wavEngine.buffer.duration;
        var elapsed = (wavEngine.ctx.currentTime - wavEngine.startTime) % dur;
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
    wavEngine.startTime = ctx.currentTime - safeOffset;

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
        if (state.loopActive && state.stageMode === 'audio') {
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
        var cur = wavEngine.ctx && wavEngine.buffer
          ? (wavEngine.ctx.currentTime - wavEngine.startTime) % wavEngine.buffer.duration
          : 0;
        wavEngine.offset = cur;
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
        var curOffset = state.usingWebAudioLoop && wavEngine.ctx && wavEngine.buffer
          ? (wavEngine.ctx.currentTime - wavEngine.startTime) % wavEngine.buffer.duration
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
   * Synced Multi-Language Lyrics Engine (Runtime .lrc + .md loader)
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
        ko: m[4].trim()
      });
    }
    return out;
  }

  function parseMdSections(mdText) {
    var text = String(mdText || '');
    var out = Object.create(null);
    var langs = SITE.lyricLangs || [];

    function extract(header) {
      var re = new RegExp('##\\s+' + header + '\\r?\\n([\\s\\S]*?)(?=\\r?\\n---|\\s*$)');
      var m = text.match(re);
      if (!m) return [];
      return m[1]
        .split(/\r?\n/)
        .map(function (l) { return l.trim(); })
        .filter(function (l) { return l.length > 0; });
    }

    for (var i = 0; i < langs.length; i++) {
      if (langs[i].mdHeader) {
        out[langs[i].code] = extract(langs[i].mdHeader);
      }
    }
    return out;
  }

  function loadTrackLyrics(track) {
    if (!hasLyrics(track)) return;
    if (lyricsCache[track.id] || lyricsLoading[track.id]) return;
    lyricsLoading[track.id] = true;

    var lyr = track.lyrics;
    var reqLrc = fetch(mediaUrl(lyr.lrc)).then(function (r) {
      if (!r.ok) throw new Error('LRC HTTP ' + r.status);
      return r.text();
    });
    var reqMd = lyr.md
      ? fetch(mediaUrl(lyr.md)).then(function (r) {
          return r.ok ? r.text() : '';
        }).catch(function () { return ''; })
      : Promise.resolve('');

    Promise.all([reqLrc, reqMd])
      .then(function (res) {
        var timed = parseLrcText(res[0]);
        var trans = parseMdSections(res[1]);
        var langs = SITE.lyricLangs || [];
        var combined = [];
        for (var i = 0; i < timed.length; i++) {
          var row = { time: timed[i].time, ko: timed[i].ko };
          for (var j = 0; j < langs.length; j++) {
            var code = langs[j].code;
            if (code !== 'ko') {
              var list = trans[code] || [];
              row[code] = list[i] || timed[i].ko;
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

  function renderLyricLangTabs() {
    if (!els.lyricsLangTabs) return;
    els.lyricsLangTabs.innerHTML = '';
    var langs = SITE.lyricLangs || [];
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
        if (!state.audioPlaying && state.stageMode === 'audio') toggleAudioPlayPause();
      });
      navigator.mediaSession.setActionHandler('pause', function () {
        if (state.audioPlaying && state.stageMode === 'audio') toggleAudioPlayPause();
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

    if (els.videoCat) els.videoCat.textContent = badgeText;
    if (els.videoTitle) els.videoTitle.textContent = disp.title;

    syncMediaSession(track, disp);

    if (els.stemToggle) {
      els.stemToggle.hidden = !track.instMp3;
      updateStemButtons();
    }

    // Downloads & YouTube links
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

    if (els.videoYtLink && track.youtubeId) {
      els.videoYtLink.href = ytWatchUrl(track.youtubeId);
    }

    updateModeSwitcherAvailability(track);
    syncVinylAndStatus();
  }

  function updateModeSwitcherAvailability(track) {
    if (!els.stageModeSwitcher) return;
    var audioTab = els.stageModeSwitcher.querySelector('[data-mode="audio"]');
    var videoTab = els.stageModeSwitcher.querySelector('[data-mode="video"]');

    if (audioTab) {
      var hasAudio = Boolean(track.mp3);
      audioTab.disabled = !hasAudio;
      audioTab.classList.toggle('is-disabled', !hasAudio);
      audioTab.classList.toggle('is-active', state.stageMode === 'audio');
    }

    if (videoTab) {
      var hasVideo = Boolean(track.youtubeId);
      videoTab.disabled = !hasVideo;
      videoTab.classList.toggle('is-disabled', !hasVideo);
      videoTab.classList.toggle('is-active', state.stageMode === 'video');
    }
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
    var isSpinning = state.audioPlaying || state.videoPlaying;

    if (els.vinylStage) {
      els.vinylStage.classList.toggle('is-spinning', isSpinning);
    }

    if (els.playerStatus && track) {
      var label = t('player.statusReady');
      if (state.stageMode === 'video') {
        label = t('player.statusVideo');
      } else if (state.audioPlaying && state.loopActive && track.wavIsLoop) {
        label = t('player.statusWavLoop');
      } else if (isSpinning) {
        label = t('player.statusPlaying');
      }
      els.playerStatus.textContent = label;
    }
  }

  function setStageMode(mode, autoplayVideo) {
    var track = TRACKS[state.currentIndex] || TRACKS[0];
    if (mode === 'video' && !track.youtubeId) mode = 'audio';
    if (mode === 'audio' && !track.mp3) mode = 'video';

    state.stageMode = mode;

    if (mode === 'video') {
      stopAllAudio();
      if (els.audioStage) els.audioStage.hidden = true;
      if (els.videoStage) els.videoStage.hidden = false;
      state.videoPlaying = Boolean(autoplayVideo);
      renderVideoFrame();
    } else {
      state.videoPlaying = false;
      if (els.playerFrame) els.playerFrame.innerHTML = '';
      if (els.videoStage) els.videoStage.hidden = true;
      if (els.audioStage) els.audioStage.hidden = false;
    }

    updateModeSwitcherAvailability(track);
    syncVinylAndStatus();
    renderCatalog();
  }

  function renderVideoFrame() {
    if (!els.playerFrame) return;
    var track = TRACKS[state.currentIndex];
    if (!track || !track.youtubeId || state.stageMode !== 'video') {
      els.playerFrame.innerHTML = '';
      return;
    }

    els.playerFrame.innerHTML = '';

    if (state.videoPlaying) {
      var iframe = document.createElement('iframe');
      iframe.src = ytEmbedUrl(track.youtubeId);
      iframe.title = trackSubtitle(track);
      iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      els.playerFrame.appendChild(iframe);
      return;
    }

    var posterBtn = document.createElement('button');
    posterBtn.type = 'button';
    posterBtn.className = 'player-poster';
    posterBtn.setAttribute('aria-label', trackTitle(track) + ' — ' + t('player.spin'));

    var img = document.createElement('img');
    img.className = 'player-poster-img';
    img.src = ytThumbUrl(track.youtubeId);
    img.alt = trackSubtitle(track);

    var overlay = document.createElement('span');
    overlay.className = 'player-poster-overlay';

    var playStamp = document.createElement('span');
    playStamp.className = 'play-stamp-btn';
    playStamp.innerHTML =
      '<svg class="icon-sm" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>' +
      '<span></span>';
    playStamp.querySelector('span').textContent = t('player.spin');

    var subHint = document.createElement('span');
    subHint.className = 'poster-subhint';
    subHint.textContent = formatTrackBadge(track) + ' · ' + t('player.spinSub');

    overlay.appendChild(playStamp);
    overlay.appendChild(subHint);
    posterBtn.appendChild(img);
    posterBtn.appendChild(overlay);

    posterBtn.addEventListener('click', function () {
      state.videoPlaying = true;
      renderVideoFrame();
      syncVinylAndStatus();
      renderCatalog();
    });

    els.playerFrame.appendChild(posterBtn);
  }

  function findAdjacentPlayableIndex(direction) {
    var total = TRACKS.length;
    if (!total) return -1;
    var wantVideo = state.stageMode === 'video';
    for (var step = 1; step <= total; step++) {
      var idx = (((state.currentIndex + direction * step) % total) + total) % total;
      var tr = TRACKS[idx];
      if (wantVideo ? tr.youtubeId : tr.mp3) return idx;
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
    state.videoPlaying = false;

    if (!track.mp3 && track.youtubeId) {
      state.stageMode = 'video';
      state.videoPlaying = Boolean(autoplay);
    } else if (state.stageMode === 'video' && !track.youtubeId) {
      state.stageMode = 'audio';
    }

    updateDeckMetadata();
    renderLyricsPanel();

    if (state.stageMode === 'video') {
      if (els.audioStage) els.audioStage.hidden = true;
      if (els.videoStage) els.videoStage.hidden = false;
      loadTrackAudioSource(track, false);
      renderVideoFrame();
    } else {
      if (els.videoStage) els.videoStage.hidden = true;
      if (els.audioStage) els.audioStage.hidden = false;
      if (els.playerFrame) els.playerFrame.innerHTML = '';
      loadTrackAudioSource(track, Boolean(autoplay));
    }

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

  function getFilteredEntries() {
    var list = [];
    for (var i = 0; i < TRACKS.length; i++) {
      var tr = TRACKS[i];
      if (state.filter === 'all' || tr.albumId === state.filter) {
        list.push({ track: tr, index: i });
      }
    }
    return list;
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

    if (tr.youtubeId) {
      var tMv = document.createElement('span');
      tMv.className = 'stamp';
      tMv.textContent = t('tag.mv');
      tags.appendChild(tMv);
    }

    return tags;
  }

  function renderCatalog() {
    if (!els.trackCatalog) return;
    var entries = getFilteredEntries();
    els.trackCatalog.innerHTML = '';

    var anyPlaying = state.audioPlaying || state.videoPlaying;

    if (state.view === 'sleeves') {
      var grid = document.createElement('div');
      grid.className = 'catalog-sleeves';

      for (var i = 0; i < entries.length; i++) {
        (function (entry) {
          var tr = entry.track;
          var isActive = entry.index === state.currentIndex;
          var trTitle = trackTitle(tr);
          var trSubtitle = trackSubtitle(tr);
          var trAlbum = albumTitle(tr);
          var trYear = trackYear(tr);

          var card = document.createElement('article');
          card.className = 'sleeve-card' + (isActive ? ' is-active' : '');
          card.tabIndex = 0;
          card.setAttribute('role', 'button');
          card.setAttribute('aria-label', trTitle + ' (' + tr.duration + ')');

          var cover = document.createElement('div');
          cover.className = 'sleeve-cover';

          var img = document.createElement('img');
          img.src = coverUrl(tr);
          img.alt = trSubtitle;
          img.loading = 'lazy';

          var catTag = document.createElement('span');
          catTag.className = 'sleeve-cat-tag';
          catTag.textContent = trYear + ' · #' + formatTrackNum(tr.trackNumber);

          var durTag = document.createElement('span');
          durTag.className = 'sleeve-dur-tag';
          durTag.textContent = tr.duration;

          cover.appendChild(img);
          cover.appendChild(catTag);
          cover.appendChild(durTag);

          var body = document.createElement('div');
          body.className = 'sleeve-body';

          var title = document.createElement('h3');
          title.className = 'sleeve-title';
          title.textContent = trTitle;

          var note = document.createElement('p');
          note.className = 'sleeve-note';
          note.textContent = trAlbum + ' (' + trYear + ') · ' + (tr.genre || '');

          var foot = document.createElement('div');
          foot.className = 'sleeve-foot';

          var tags = buildTrackFeatureTags(tr);

          var playBtn = document.createElement('button');
          playBtn.type = 'button';
          playBtn.className = 'row-play-btn';
          playBtn.textContent = isActive && anyPlaying ? t('disco.playingBtn') : t('disco.playBtn');
          playBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            selectTrack(entry.index, true);
            scrollToPlayer();
          });

          foot.appendChild(tags);
          foot.appendChild(playBtn);

          body.appendChild(title);
          body.appendChild(note);
          body.appendChild(foot);

          card.appendChild(cover);
          card.appendChild(body);

          card.addEventListener('click', function () {
            selectTrack(entry.index, true);
            scrollToPlayer();
          });

          card.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              selectTrack(entry.index, true);
              scrollToPlayer();
            }
          });

          grid.appendChild(card);
        })(entries[i]);
      }

      els.trackCatalog.appendChild(grid);
      return;
    }

    // Default LIST view
    var listEl = document.createElement('div');
    listEl.className = 'catalog-list';

    for (var j = 0; j < entries.length; j++) {
      (function (entry) {
        var tr = entry.track;
        var isActive = entry.index === state.currentIndex;
        var trTitle = trackTitle(tr);
        var trSubtitle = trackSubtitle(tr);
        var trAlbum = albumTitle(tr);
        var trYear = trackYear(tr);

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

        var thumbCol = document.createElement('div');
        thumbCol.className = 'row-thumb';
        var img = document.createElement('img');
        img.src = coverUrl(tr);
        img.alt = trSubtitle;
        img.loading = 'lazy';
        thumbCol.appendChild(img);

        var titleCol = document.createElement('div');
        titleCol.className = 'row-title-col';
        var titleEl = document.createElement('div');
        titleEl.className = 'row-title';
        titleEl.textContent = trTitle;
        var subEl = document.createElement('div');
        subEl.className = 'row-sub';
        subEl.textContent = trAlbum + ' (' + trYear + ') · ' + (tr.genre || '');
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
        row.appendChild(thumbCol);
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

        listEl.appendChild(row);
      })(entries[j]);
    }

    els.trackCatalog.appendChild(listEl);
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

    if (els.stageModeSwitcher) {
      els.stageModeSwitcher.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-mode]');
        if (!btn || btn.disabled) return;
        setStageMode(btn.getAttribute('data-mode'), false);
      });
    }

    if (els.backToAudioBtn) {
      els.backToAudioBtn.addEventListener('click', function () {
        setStageMode('audio', false);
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
    if (els.videoPrevBtn) {
      els.videoPrevBtn.addEventListener('click', function () {
        stepTrack(-1);
      });
    }
    if (els.videoNextBtn) {
      els.videoNextBtn.addEventListener('click', function () {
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
        state.view = btn.getAttribute('data-view') || 'list';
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
      } else if (e.key === ' ' && state.stageMode === 'audio') {
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        toggleAudioPlayPause();
      } else if (e.key === 'ArrowLeft' && state.stageMode === 'audio') {
        if (state.usingWebAudioLoop && wavEngine.buffer && wavEngine.ctx) {
          var curL = (wavEngine.ctx.currentTime - wavEngine.startTime) % wavEngine.buffer.duration;
          playWavBufferAt(wavEngine.buffer, Math.max(0, curL - CONFIG.seekStepSec));
        } else if (isFinite(audioEl.duration)) {
          audioEl.currentTime = Math.max(0, audioEl.currentTime - CONFIG.seekStepSec);
        }
      } else if (e.key === 'ArrowRight' && state.stageMode === 'audio') {
        if (state.usingWebAudioLoop && wavEngine.buffer && wavEngine.ctx) {
          var curR = (wavEngine.ctx.currentTime - wavEngine.startTime) % wavEngine.buffer.duration;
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
