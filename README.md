# Touch

Chaque joueur pose un doigt sur l'écran, l'app tire au sort un ou plusieurs gagnants.

**Jouer : [touch-phi.vercel.app](https://touch-phi.vercel.app)**, sur un téléphone ou une tablette. Le menu du navigateur permet de l'ajouter à l'écran d'accueil, et elle marche ensuite sans réseau.

![Réglages, compte à rebours, deux gagnants, un gagnant](docs/ecrans.png)

## Comment ça marche

1. Choisissez les règles dans **Réglages**.
2. Posez un doigt chacun. Un projecteur se braque sur chaque doigt et le compte à rebours démarre. Il repart à zéro si un doigt arrive ou s'en va.
3. La salle s'éteint : seuls les gagnants restent dans la lumière.
4. Levez tous les doigts, puis reposez-les pour rejouer.

### À 6 joueurs ou plus

Le bouton **6 joueurs ou +** évite de garder les doigts posés :

1. Chaque toucher pose un joueur, avec son numéro au milieu du projecteur. **Annuler** retire le dernier.
2. **GO** lance le compte à rebours, puis le tirage. **Annuler** l'arrête.
3. **Rejouer** garde les mêmes numéros, **Effacer** repart de zéro.

| Réglage | Valeurs |
| --- | --- |
| Gagnants | 1 ou plus |
| Joueurs | automatique, ou un nombre exact |
| Compte à rebours | de 1 à 10 secondes |
| Vibrations | oui ou non |

Il y a toujours au moins un perdant. Les réglages sont gardés d'une partie à l'autre.

L'app ne limite pas le nombre de doigts, mais chaque écran a son maximum : 5 sur un iPhone, souvent 10 sur Android. Au-delà de 5, un iPhone annule tous les doigts : passez alors au mode 6 joueurs ou +.

## Mise en ligne

Le site est hébergé sur Vercel, branché sur ce repo : chaque push sur `main` le met à jour. `npm run build` crée la même version dans `dist/`.

## Lancer l'app en développement

Il faut [Node.js](https://nodejs.org) 22.18 ou plus récent, et [Expo Go](https://expo.dev/go) sur le téléphone.

```bash
npm install
npm start
```

Scannez ensuite le QR code avec le téléphone, connecté au même Wi-Fi.

## Développer

```bash
npm test           # règles du tirage et réglages
npm run typecheck
```

- `src/game/round.ts` : les règles d'une manche et le tirage, sans React
- `src/game/useRound.ts` : écran tactile, compte à rebours, vibrations
- `src/settings/` : réglages et sauvegarde
- `src/game/positions.ts` : position des doigts, tenue hors de React pour rester fluide
- `src/components/` : rideau, projecteurs, compte à rebours, panneau de réglages (`.web.tsx` : version navigateur)
