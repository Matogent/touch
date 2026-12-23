/** Réglages propres au navigateur, à appeler une fois au démarrage. */
export function setUpWeb() {
  // Un appui long ne doit pas ouvrir de menu, ni un pincement zoomer dans la page.
  for (const name of ['contextmenu', 'gesturestart']) {
    document.addEventListener(name, (event) => event.preventDefault());
  }
  if (!__DEV__ && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sans service worker, l'app marche quand même tant qu'il y a du réseau.
    });
  }
}

export const isIPhone = /iPhone|iPod/.test(navigator.userAgent);
