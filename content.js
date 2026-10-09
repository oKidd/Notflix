function notifyPopup(state) {
  chrome.runtime.sendMessage({ action: 'videoStateChanged', state });
}

function observeVideoState() {
  let lastState = null;
  const getState = () => {
    const video = document.querySelector('video');
    if (!video) return null;
    return video.paused ? 'paused' : 'playing';
  };
  const checkState = () => {
    const state = getState();
    if (state && state !== lastState) {
      lastState = state;
      notifyPopup(state);
    }
  };
  setInterval(checkState, 500); // Chequea cada 500ms
}

observeVideoState();

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'loaded') {

    function removeNetflixModalDiv() {
      let removed = false;
      for (let i = 0; i < 2; i++) {
        const div = document.querySelector('div.nf-modal.interstitial-full-screen');
        if (div) {
          div.remove();
          removed = true;
        }
      }
      return removed;
    }

    // Intentar eliminar de inmediato
    if (!removeNetflixModalDiv()) {
      // Si no existe, observar el DOM hasta que aparezca
      const observer = new MutationObserver(() => {
        if (removeNetflixModalDiv()) {
          observer.disconnect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    // Observar el DOM real de la página /title/id para detectar el DETAIL_MODAL
    if (window.location.pathname.startsWith('/title/')) {
      console.log('Observando aparición de DETAIL_MODAL en /title/id');
      function sendDetailModalIfExists() {
        const detailDiv = document.querySelector('div[data-uia="modal-motion-container-DETAIL_MODAL"]');
        if (detailDiv) {
          console.log('Detalle modal encontrado en DOM:', detailDiv);
          chrome.runtime.sendMessage({ action: 'dialogUpdated', html: detailDiv.outerHTML });
          return true;
        }
        return false;
      }
      // Intentar de inmediato
      if (!sendDetailModalIfExists()) {
        // Observar el DOM hasta que aparezca
        const observer = new MutationObserver(() => {
          if (sendDetailModalIfExists()) {
            observer.disconnect();
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
      }
    }
  }

  if (message.action === 'watching') {
    // Si el video aún no está en el DOM, observar hasta que aparezca
    const observer = new MutationObserver(() => {
      if (document.querySelector('video')) {
        const video = document.querySelector('video');
        if (video && video.paused) {
          video.play();
        }
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (message.action === 'togglePlay') {
    const video = document.querySelector('video');
    if (video) {
      if (video.paused) {
        video.play();
      } else {
        video.pause();
      }
    } else {
      console.log('No se encontró ningún video en la página para togglePlay.');
    }
  }

  if (message.action === 'getVideoState') {
    const video = document.querySelector('video');
    if (video) {
      if (video.paused) {
        sendResponse({ state: 'paused' });
      } else {
        sendResponse({ state: 'playing' });
      }
    }
    return true; // Para respuesta asíncrona
  }
});