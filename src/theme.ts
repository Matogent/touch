export const colors = {
  night: '#2A1A5E',
  dusk: '#3D2A80',
  mist: '#C9BDF0',
  paper: '#FFFFFF',
  ink: '#1C1042',
};

/** Une couleur par doigt, dans l'ordre d'arrivée. Toutes lisibles sous un texte `ink`. */
const palette = [
  '#FF7A5C', // corail
  '#FFD23F', // jaune
  '#3DDBB0', // menthe
  '#5CB8FF', // ciel
  '#FF8AD0', // rose
  '#B5E550', // anis
  '#FFA63D', // mandarine
  '#D3B0FF', // lilas
  '#5FE3F0', // lagon
  '#F3E9D8', // sable
];

/** Au-delà de la palette, l'angle d'or donne des teintes toujours différentes. */
export const fingerColor = (index: number) =>
  palette[index] ?? `hsl(${Math.round(index * 137.5) % 360}, 85%, 72%)`;

export const fonts = {
  title: 'Unbounded_700Bold',
  text: 'Unbounded_400Regular',
};
