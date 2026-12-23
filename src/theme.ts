export const colors = {
  /** Rideau : du pli le plus sombre au plus clair. */
  shade: '#4D0713',
  curtain: '#7D0F22',
  fold: '#A51C33',
  /** Salle éteinte. */
  dark: '#120205',
  /** Textes et boutons. */
  light: '#FFF1CF',
  glow: '#F6CFAE',
  /** Cœur d'un projecteur. */
  bulb: '#FFFDF2',
};

/** Le filtre de couleur de chaque projecteur, dans l'ordre d'arrivée des doigts. */
const palette = [
  '#FFD45E', // ambre
  '#FF8FC4', // rose
  '#8FD2FF', // ciel
  '#A4EC94', // vert tendre
  '#CFA8FF', // lilas
  '#FFAB66', // orange
  '#7DF0DC', // lagon
  '#FFFFFF', // blanc
  '#FF8A7A', // corail
  '#DDF26B', // anis
];

/** Au-delà de la palette, l'angle d'or donne des teintes toujours différentes. */
export const fingerColor = (index: number) =>
  palette[index] ?? `hsl(${Math.round(index * 137.5) % 360}, 90%, 76%)`;

export const fonts = {
  title: 'Limelight_400Regular',
  text: 'Figtree_500Medium',
  bold: 'Figtree_700Bold',
};
