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

/** Le temps que les projecteurs se rejoignent sur le titre. */
const INTRO_MS = 2100;

/** Efface l'écran de chargement de `public/index.html`, une fois l'app prête et l'animation finie. */
export function endIntro() {
  const intro = document.getElementById('intro');
  if (!intro) return;
  const leave = () => {
    intro.classList.add('fini');
    setTimeout(() => intro.remove(), 500);
  };
  // `performance.now()` compte depuis l'ouverture de la page, donc un chargement lent n'ajoute pas d'attente.
  const timer = setTimeout(leave, Math.max(0, INTRO_MS - performance.now()));
  // Toucher l'écran passe l'animation.
  intro.addEventListener('pointerdown', () => {
    clearTimeout(timer);
    leave();
  });
}
