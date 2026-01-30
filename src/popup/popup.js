// Popup Script - Settings Management

document.addEventListener('DOMContentLoaded', async () => {
  // Load saved settings
  const settings = await chrome.storage.sync.get({
    enabled: true,
    targetLang: 'zh',
    showDefs: true,
    detectPhrases: true
  });

  // Apply settings to UI
  document.getElementById('enabled').checked = settings.enabled;
  document.getElementById('targetLang').value = settings.targetLang;
  document.getElementById('showDefs').checked = settings.showDefs;
  document.getElementById('detectPhrases').checked = settings.detectPhrases;

  // Save settings on change
  document.getElementById('enabled').addEventListener('change', saveSettings);
  document.getElementById('targetLang').addEventListener('change', saveSettings);
  document.getElementById('showDefs').addEventListener('change', saveSettings);
  document.getElementById('detectPhrases').addEventListener('change', saveSettings);
});

async function saveSettings() {
  const settings = {
    enabled: document.getElementById('enabled').checked,
    targetLang: document.getElementById('targetLang').value,
    showDefs: document.getElementById('showDefs').checked,
    detectPhrases: document.getElementById('detectPhrases').checked
  };

  await chrome.storage.sync.set(settings);

  // Notify content script of settings change
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.url && tab.url.includes('youtube.com')) {
    chrome.tabs.sendMessage(tab.id, { type: 'SETTINGS_UPDATED', settings });
  }

  // Visual feedback
  showSavedFeedback();
}

function showSavedFeedback() {
  const footer = document.querySelector('.popup-footer p');
  const originalText = footer.textContent;
  footer.textContent = '✓ Settings saved!';
  footer.style.color = '#6ee7b7';
  
  setTimeout(() => {
    footer.textContent = originalText;
    footer.style.color = '#94a3b8';
  }, 1500);
}
