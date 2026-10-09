document.addEventListener('DOMContentLoaded', () => {
  const playBtn = document.getElementById('play');
  if (playBtn) {
    // Al abrir el popup, consulta el estado del video
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'getVideoState' }, (response) => {
        if (response && response.state === 'playing') {
          playBtn.src = './pause.webp'; // play
        } else if (response && response.state === 'paused') {
          playBtn.src = './play.webp'; // pausa
        }
      });
    });

    playBtn.addEventListener('click', () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'togglePlay' });
      });
    });
  }
});

// Listener para mensajes en tiempo real desde el content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const playBtn = document.getElementById('play');
  if (message.action === 'videoStateChanged' && playBtn) {
    if (message.state === 'playing') {
      playBtn.src = './pause.webp';
    } else if (message.state === 'paused') {
      playBtn.src = './play.webp';
    }
  } else if (message.action === 'dialogUpdated' && message.html) {
    document.getElementById('dialog-container').innerHTML = message.html;
  }
});