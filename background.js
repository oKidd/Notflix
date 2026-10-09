chrome.runtime.onInstalled.addListener(() => {
  console.log('Notflix Extension instalada.');
});


chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.url && tab.url.startsWith('https://www.netflix.com')) {
    if (changeInfo.status === 'complete') {
      chrome.tabs.sendMessage(tabId, { action: 'loaded' }, (response) => {
        if (chrome.runtime.lastError) {
          // Si no hay content script, lo inyecta
          chrome.scripting.executeScript({
            target: { tabId },
            files: ['content.js']
          }, () => {
            chrome.tabs.sendMessage(tabId, { action: 'loaded' });
          });
        }
      });
    }
    if (changeInfo.status === 'loading' && tab.url.startsWith('https://www.netflix.com/watch/')) {
      chrome.tabs.sendMessage(tabId, { action: 'watching' }, (response) => {
        if (chrome.runtime.lastError) {
          chrome.scripting.executeScript({
            target: { tabId },
            files: ['content.js']
          }, () => {
            chrome.tabs.sendMessage(tabId, { action: 'watching' });
          });
        }
      });
    }
  }
});