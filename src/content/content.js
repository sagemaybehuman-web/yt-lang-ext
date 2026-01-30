// YouTube Language Learning Extension - Content Script
console.log('🎓 YouTube Language Learning Extension loaded!');

class YouTubeLangLearner {
  constructor() {
    this.panel = null;
    this.currentSubtitles = [];
    this.isEnabled = true;
    this.targetLang = 'zh'; // Chinese
    this.init();
  }

  init() {
    this.createPanel();
    this.observeVideo();
    this.setupSubtitleObserver();
  }

  createPanel() {
    // Remove existing panel if any
    const existing = document.getElementById('yt-lang-panel');
    if (existing) existing.remove();

    this.panel = document.createElement('div');
    this.panel.id = 'yt-lang-panel';
    this.panel.innerHTML = `
      <div class="yt-lang-header">
        <span class="yt-lang-title">📚 Language Learning</span>
        <button class="yt-lang-toggle" id="yt-lang-toggle">▼</button>
      </div>
      <div class="yt-lang-content" id="yt-lang-content">
        <div class="yt-lang-subtitle" id="yt-lang-subtitle">
          <div class="yt-lang-original">Waiting for subtitles...</div>
          <div class="yt-lang-translation"></div>
        </div>
        <div class="yt-lang-analysis" id="yt-lang-analysis" style="display:none;">
        </div>
      </div>
    `;
    document.body.appendChild(this.panel);

    // Toggle panel
    document.getElementById('yt-lang-toggle').addEventListener('click', () => {
      const content = document.getElementById('yt-lang-content');
      content.style.display = content.style.display === 'none' ? 'block' : 'none';
    });

    // Click to analyze
    document.getElementById('yt-lang-subtitle').addEventListener('click', () => {
      this.showAnalysis();
    });
  }

  observeVideo() {
    // Wait for video player
    const checkVideo = setInterval(() => {
      const video = document.querySelector('video');
      if (video) {
        clearInterval(checkVideo);
        this.attachToVideo(video);
      }
    }, 1000);
  }

  attachToVideo(video) {
    console.log('🎬 Video found, attaching...');
    
    // Position panel near video
    const player = document.querySelector('#movie_player');
    if (player) {
      this.panel.style.position = 'fixed';
      this.panel.style.bottom = '100px';
      this.panel.style.right = '20px';
    }
  }

  setupSubtitleObserver() {
    // Observe YouTube's caption container
    const observer = new MutationObserver((mutations) => {
      const captionWindow = document.querySelector('.ytp-caption-window-container');
      if (captionWindow) {
        const text = captionWindow.innerText.trim();
        if (text && text !== this.lastSubtitle) {
          this.lastSubtitle = text;
          this.handleSubtitle(text);
        }
      }
    });

    // Start observing
    const startObserving = () => {
      const container = document.querySelector('#movie_player');
      if (container) {
        observer.observe(container, { 
          childList: true, 
          subtree: true,
          characterData: true 
        });
        console.log('👀 Subtitle observer started');
      } else {
        setTimeout(startObserving, 1000);
      }
    };
    startObserving();

    // Also poll for captions (backup method)
    setInterval(() => {
      const captionWindow = document.querySelector('.ytp-caption-window-container');
      if (captionWindow) {
        const text = captionWindow.innerText.trim();
        if (text && text !== this.lastSubtitle) {
          this.lastSubtitle = text;
          this.handleSubtitle(text);
        }
      }
    }, 500);
  }

  async handleSubtitle(text) {
    if (!this.isEnabled || !text) return;

    // Update original text
    const originalEl = document.querySelector('.yt-lang-original');
    if (originalEl) {
      originalEl.textContent = text;
    }

    // Translate
    const translation = await this.translate(text, this.targetLang);
    const translationEl = document.querySelector('.yt-lang-translation');
    if (translationEl) {
      translationEl.textContent = translation;
    }

    // Store for analysis
    this.currentText = text;
    this.currentTranslation = translation;
  }

  async translate(text, targetLang) {
    try {
      // Using MyMemory free translation API
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`;
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.responseStatus === 200 && data.responseData) {
        return data.responseData.translatedText;
      }
      return '翻译中...';
    } catch (error) {
      console.error('Translation error:', error);
      return '翻译失败';
    }
  }

  showAnalysis() {
    if (!this.currentText) return;

    const analysisEl = document.getElementById('yt-lang-analysis');
    analysisEl.style.display = 'block';

    // Word-by-word breakdown
    const words = this.currentText.split(/\s+/);
    let html = '<div class="yt-lang-words">';
    
    words.forEach(word => {
      // Clean word
      const cleanWord = word.replace(/[.,!?;:'"]/g, '');
      if (cleanWord) {
        html += `
          <div class="yt-lang-word" data-word="${cleanWord}">
            <span class="word-text">${word}</span>
            <span class="word-meaning" id="meaning-${cleanWord}">...</span>
          </div>
        `;
      }
    });
    html += '</div>';
    
    // Common phrases detection
    html += '<div class="yt-lang-phrases">';
    const phrases = this.detectPhrases(this.currentText);
    phrases.forEach(phrase => {
      html += `<span class="yt-lang-phrase">${phrase}</span>`;
    });
    html += '</div>';

    analysisEl.innerHTML = html;

    // Fetch word meanings
    words.forEach(word => {
      const cleanWord = word.replace(/[.,!?;:'"]/g, '');
      if (cleanWord) {
        this.getWordMeaning(cleanWord);
      }
    });
  }

  detectPhrases(text) {
    // Common English phrases to detect
    const commonPhrases = [
      'want to', 'going to', 'have to', 'need to', 'used to',
      'kind of', 'sort of', 'a lot of', 'lots of',
      'in order to', 'as well as', 'such as',
      'by the way', 'on the other hand', 'in fact',
      'at least', 'at most', 'more or less',
      'look forward to', 'take care of', 'get rid of'
    ];

    const found = [];
    const lowerText = text.toLowerCase();
    
    commonPhrases.forEach(phrase => {
      if (lowerText.includes(phrase)) {
        found.push(phrase);
      }
    });

    return found;
  }

  async getWordMeaning(word) {
    try {
      // Use free dictionary API
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
      const data = await response.json();
      
      const meaningEl = document.getElementById(`meaning-${word}`);
      if (meaningEl && data[0] && data[0].meanings) {
        const meaning = data[0].meanings[0].definitions[0].definition;
        meaningEl.textContent = meaning.substring(0, 50) + (meaning.length > 50 ? '...' : '');
      }
    } catch (error) {
      // Word not found, try translation instead
      const translation = await this.translate(word, this.targetLang);
      const meaningEl = document.getElementById(`meaning-${word}`);
      if (meaningEl) {
        meaningEl.textContent = translation;
      }
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new YouTubeLangLearner());
} else {
  new YouTubeLangLearner();
}
