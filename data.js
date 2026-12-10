/* --------------------------------------------------------------------------
 * ZASARI Discography & Site Content Data
 *
 * 새 자작곡을 추가하는 방법:
 * 1) 아래 `tracks` 배열에 새 곡 객체를 추가하세요 (파일명은 `site.mediaBase` 기준).
 * 2) 새 앨범(싱글/EP/정규)이면 `albums` 배열에도 앨범 정보를 추가하고 `albumId`로 연결하세요.
 * 3) 히어로 영역 대표곡을 바꾸려면 `site.featuredTrackId` 값을 변경하세요.
 * ----------------------------------------------------------------------- */
window.ZASARI_DATA = {
  site: {
    brand: 'ZASARI',
    artist: '자살이',
    featuredTrackId: 'lullaby-of-jannah',
    defaultTuning: '24EDO',
    mediaBase: './music/',
    fallbackCover: './profile.png',
    lyricLangs: [
      { code: 'ko', label: 'KO' },
      { code: 'en', label: 'EN', mdHeader: 'English' },
      { code: 'ja', label: 'JA', mdHeader: '日本語' },
      { code: 'ar', label: 'AR', mdHeader: 'العربية', rtl: true }
    ]
  },

  channels: [
    {
      id: 'youtube',
      name: 'YOUTUBE',
      url: 'https://www.youtube.com/@ZASARI_24EDO',
      handle: '@ZASARI_24EDO',
      copy: '@ZASARI_24EDO',
      desc: 'Full Tracks & Visualizers',
      main: true
    },
    {
      id: 'soundcloud',
      name: 'SOUNDCLOUD',
      url: 'https://soundcloud.com/zasari-24edo',
      handle: '@zasari-24edo',
      copy: 'zasari-24edo',
      desc: 'Audio Stream & Sketches'
    },
    {
      id: 'tiktok',
      name: 'TIKTOK',
      url: 'https://www.tiktok.com/@zasari_24edo',
      handle: '@zasari_24edo',
      copy: '@zasari_24edo',
      desc: 'Short Clips & Snippets'
    },
    {
      id: 'instagram',
      name: 'INSTAGRAM',
      url: 'https://www.instagram.com/zasari.24edo',
      handle: '@zasari.24edo',
      copy: '@zasari.24edo',
      desc: 'Reels & Visual Log'
    }
  ],

  albums: [
    {
      id: 'jannah',
      title: { ko: '낙원의 자장가', en: 'Lullaby of Jannah' },
      year: '2026'
    },
    {
      id: 'cipher',
      title: { ko: 'Cipher', en: 'Cipher' },
      year: '2026'
    },
    {
      id: 'charon',
      title: { ko: '카론의 뱃노래', en: 'Shanty of Charon' },
      year: '2026'
    },
    {
      id: 'afterlife',
      title: { ko: 'AFTERLIFE', en: 'AFTERLIFE' },
      year: '2025'
    }
  ],

  tracks: [
    {
      id: 'lullaby-of-jannah',
      albumId: 'jannah',
      title: '낙원의 자장가 [feat. 백한설]',
      titleEn: 'Lullaby of Jannah [feat. Kitane Sno]',
      instTitle: '낙원의 자장가 [Inst.]',
      instTrackNumber: '2',
      genre: 'IDM',
      trackNumber: '1',
      duration: '3:33',
      type: 'original',
      mp3: 'Lullaby of Jannah.mp3',
      instMp3: 'Lullaby of Jannah [Inst.].mp3',
      wav: 'Lullaby of Jannah.wav',
      wavIsLoop: false,
      youtubeId: null,
      lyrics: {
        lrc: 'Lullaby of Jannah.lrc',
        md: '가사 번역 (EN _ JA _ AR) v6.md'
      },
      cover: null,
      note: {
        ko: '보컬·Inst 전환 및 4개국어 실시간 싱크 가사를 지원하는 미분음 자장가',
        en: 'Microtonal lullaby with live Vocal/Inst switch & 4-language synced lyrics'
      }
    },
    {
      id: 'cipher',
      albumId: 'cipher',
      title: 'Cipher',
      genre: 'Psytrance',
      trackNumber: '1',
      duration: '2:44',
      type: 'original',
      mp3: 'Cipher.mp3',
      instMp3: null,
      wav: 'Cipher.wav',
      wavIsLoop: true,
      youtubeId: 'X8qBK72DAa4',
      lyrics: null,
      cover: null,
      note: {
        ko: '미니멀한 질감의 24평균율 오리지널 트랙',
        en: 'Minimalist 24-EDO original composition (supports ∞ WAV seamless loop)'
      }
    },
    {
      id: 'cipher-daycore',
      albumId: 'cipher',
      title: 'Cipher [DAYCORE]',
      genre: 'Deep House',
      trackNumber: '2',
      duration: '1:45',
      type: 'daycore',
      mp3: 'Cipher_daycore.mp3',
      instMp3: null,
      wav: 'Cipher_daycore.wav',
      wavIsLoop: true,
      youtubeId: '7HSY2fQRM4Y',
      lyrics: null,
      cover: null,
      note: {
        ko: 'Cipher의 느리고 몽환적인 데이코어 버전',
        en: 'Slowed, hazy daycore rendition of Cipher (supports ∞ WAV loop)'
      }
    },
    {
      id: 'shanty-of-charon',
      albumId: 'charon',
      title: '카론의 뱃노래',
      titleEn: 'Shanty of Charon',
      genre: 'Breakbeat Drumstep',
      trackNumber: '1',
      duration: '2:56',
      type: 'original',
      mp3: 'Shanty of Charon (Album version).mp3',
      instMp3: null,
      wav: 'Shanty of Charon.wav',
      wavIsLoop: true,
      youtubeId: '7eTq9U7U4wM',
      lyrics: null,
      cover: null,
      note: {
        ko: '24평균율로 빚어낸 미분음 뱃노래 · Shanty of Charon',
        en: 'Shanty of Charon — microtonal 24-EDO original (supports ∞ WAV loop)'
      }
    },
    {
      id: 'shanty-of-charon-daycore',
      albumId: 'charon',
      title: '카론의 뱃노래 [데이코어]',
      titleEn: 'Shanty of Charon [Daycore]',
      genre: 'Breakbeat',
      trackNumber: '2',
      duration: '3:49',
      tuning: '12EDO',
      type: 'daycore',
      mp3: 'Shanty of Charon_daycore.mp3',
      instMp3: null,
      wav: 'Shanty of Charon_daycore.wav',
      wavIsLoop: true,
      youtubeId: 'mNW4bAo49_Q',
      lyrics: null,
      cover: null,
      note: {
        ko: '12평균율 데이코어 어레인지 버전',
        en: '12-EDO daycore arrangement (supports ∞ WAV seamless loop)'
      }
    },
    {
      id: 'afterlife-genesis',
      albumId: 'afterlife',
      title: 'Genesis',
      genre: 'Electronic',
      trackNumber: '1',
      duration: '1:19',
      type: 'original',
      mp3: 'Genesis (Album version).mp3',
      instMp3: null,
      wav: 'Genesis.wav',
      wavIsLoop: true,
      youtubeId: 'OKmWbKDq31E',
      lyrics: null,
      cover: null,
      note: {
        ko: 'AFTERLIFE 수록 앨범 오디오(1:19)',
        en: 'AFTERLIFE album audio (1:19) & 8:49 YouTube Extended MV'
      }
    },
    {
      id: 'afterlife-inception',
      albumId: 'afterlife',
      title: 'Inception',
      genre: 'Psytrance House',
      trackNumber: '2',
      duration: '1:19',
      type: 'original',
      mp3: 'Inception (Album version).mp3',
      instMp3: null,
      wav: 'Inception.wav',
      wavIsLoop: true,
      youtubeId: '2L6HPjELowU',
      lyrics: null,
      cover: null,
      note: {
        ko: '서서히 고조되는 앨범 오디오(1:19)',
        en: 'Slow-burn album audio (1:19) & 8:49 YouTube Extended MV'
      }
    },
    {
      id: 'afterlife-backroom',
      albumId: 'afterlife',
      title: 'BackRoom',
      genre: 'Experimental Electronic',
      trackNumber: '3',
      duration: '1:52',
      type: 'original',
      mp3: 'BackRoom (Album version).mp3',
      instMp3: null,
      wav: 'BackRoom.wav',
      wavIsLoop: true,
      youtubeId: 'hVv2sSyf4vc',
      lyrics: null,
      cover: null,
      note: {
        ko: '기묘한 공간감의 앨범 오디오(1:52)',
        en: 'Liminal album audio (1:52) & 9:27 YouTube Extended MV'
      }
    },
    {
      id: 'afterlife-euthanize',
      albumId: 'afterlife',
      title: 'Euthanize',
      genre: 'Trance',
      trackNumber: '4',
      duration: '1:51',
      type: 'original',
      mp3: 'Euthanize (Album version).mp3',
      instMp3: null,
      wav: 'Euthanize.wav',
      wavIsLoop: true,
      youtubeId: 'LCRt4bbmR-E',
      lyrics: null,
      cover: null,
      note: {
        ko: '앨범/심리스 루프 오디오(1:51)',
        en: 'Album/seamless loop audio (1:51) & 8:02 YouTube Extended MV'
      }
    },
    {
      id: 'afterlife-full',
      albumId: 'afterlife',
      title: 'AFTERLIFE (Full Album)',
      genre: '24-EDO Album',
      trackNumber: 'FULL',
      duration: '5:54',
      type: 'album',
      mp3: null,
      instMp3: null,
      wav: null,
      wavIsLoop: false,
      youtubeId: 'xmPUxbxfeMs',
      lyrics: null,
      cover: null,
      note: {
        ko: '24-EDO 풀 앨범 스트림 (YouTube 전용)',
        en: '24-EDO full album listening stream (YouTube MV mode)'
      }
    }
  ]
};
