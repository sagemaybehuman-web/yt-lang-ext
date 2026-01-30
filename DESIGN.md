# YouTube Language Learning Extension

## Overview
Chrome extension that helps users learn English by watching YouTube videos with enhanced subtitles.

## MVP Features

### 1. Subtitle Extraction
- Extract YouTube's auto-generated or manual captions
- Support English captions initially

### 2. Dual-Language Display
- Show original English sentence
- Show Chinese translation below
- Sync with video playback

### 3. Word/Phrase Analysis (on click)
- Click any sentence to expand
- Show word-by-word definitions
- Identify and underline common phrases/idioms
- Show phrase meanings

## Technical Stack
- **Manifest V3** (Chrome extension)
- **Content Script** - inject into YouTube pages
- **Translation API** - Google Translate or DeepL for Chinese
- **Dictionary API** - for word definitions

## UI Design

```
┌─────────────────────────────────┐
│  YouTube Video Player           │
├─────────────────────────────────┤
│  📝 Enhanced Subtitles Panel    │
│  ─────────────────────────────  │
│  "I want to learn programming"  │
│  "我想学习编程"                  │
│                                 │
│  [Click to expand ▼]            │
│  ─────────────────────────────  │
│  I - 我                         │
│  want to - 想要 (phrase)        │
│  learn - 学习                   │
│  programming - 编程             │
└─────────────────────────────────┘
```

## File Structure
```
yt-lang-ext/
├── manifest.json
├── src/
│   ├── content/
│   │   ├── content.js      # Main content script
│   │   ├── subtitle.js     # Subtitle extraction
│   │   └── ui.js           # UI rendering
│   ├── background/
│   │   └── background.js   # Service worker
│   ├── popup/
│   │   ├── popup.html
│   │   ├── popup.js
│   │   └── popup.css
│   └── utils/
│       ├── translate.js    # Translation API
│       └── dictionary.js   # Word definitions
├── styles/
│   └── content.css
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── README.md
└── DESIGN.md
```

## MVP Milestones

### Phase 1: Basic Setup
- [ ] Chrome extension scaffold (Manifest V3)
- [ ] Content script injection on YouTube
- [ ] Basic popup UI

### Phase 2: Subtitle Extraction
- [ ] Extract captions from YouTube player
- [ ] Parse and segment by sentence
- [ ] Display in overlay/sidebar

### Phase 3: Translation
- [ ] Integrate translation API
- [ ] Show Chinese translation per sentence
- [ ] Sync with video timestamp

### Phase 4: Word Analysis
- [ ] Click-to-expand sentence
- [ ] Word-by-word definitions
- [ ] Phrase detection and highlighting

## API Options

### Translation
1. **Google Translate API** - reliable, costs money
2. **DeepL API** - high quality, free tier available
3. **LibreTranslate** - free, self-hostable

### Dictionary
1. **Free Dictionary API** - free, English definitions
2. **Wordnik API** - comprehensive, free tier
3. **Custom dictionary** - offline, bundled

## Notes
- Start with free APIs for MVP
- Consider caching translations locally
- Respect YouTube's ToS
