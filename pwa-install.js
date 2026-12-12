(() => {
  const standalone = window.matchMedia('(display-mode: standalone)');
  const android = navigator.userAgentData?.platform === 'Android' ||
    /Android/i.test(navigator.userAgent);
  let installPrompt = null;
  let installed = false;

  function updateInstallUI() {
    document.documentElement.toggleAttribute('data-can-install',
      !installed && !standalone.matches && !navigator.standalone &&
      Boolean(installPrompt || (android && window.isSecureContext)));
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    updateInstallUI();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    installPrompt = null;
    updateInstallUI();
  });
  standalone.addEventListener('change', updateInstallUI);

  // Delegation keeps the buttons working when the tracker renders a page again.
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-install-app]');
    if (!button) return;
    const help = document.getElementById(button.getAttribute('aria-controls'));
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      button.disabled = true;
      try {
        await prompt.prompt();
        return;
      } catch {
        // If the native prompt is unavailable, show the browser-menu route.
      } finally {
        button.disabled = false;
        updateInstallUI();
      }
    }
    help.hidden = !help.hidden;
    button.setAttribute('aria-expanded', String(!help.hidden));
  });

  updateInstallUI();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./service-worker.js').catch(error => {
      console.warn('Sanctum could not enable its install service worker:', error);
    });
  }
})();
