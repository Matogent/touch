# Touch

Chaque joueur pose un doigt sur l'écran, l'app tire au sort un ou plusieurs gagnants.

**Jouer : [touch-phi.vercel.app](https://touch-phi.vercel.app)**, sur un téléphone ou une tablette. Le menu du navigateur permet de l'ajouter à l'écran d'accueil, et elle marche ensuite sans réseau.

![Réglages, compte à rebours, deux gagnants, un gagnant](docs/ecrans.png)

## Comment ça marche

1. Choisissez les règles dans **Réglages**.
2. Posez un doigt chacun. Un anneau se referme autour de chaque doigt pendant le compte à rebours. Il repart à zéro si un doigt arrive ou s'en va.
3. Les perdants disparaissent, les gagnants restent. Avec un seul gagnant, sa couleur remplit l'écran.
4. Levez tous les doigts, puis reposez-les pour rejouer.

| Réglage | Valeurs |
| --- | --- |
| Gagnants | de 1 à 9 |
| Joueurs | automatique, ou un nombre exact jusqu'à 10 |
| Compte à rebours | de 1 à 10 secondes |
| Vibrations | oui ou non |

Il y a toujours au moins un perdant. Les réglages sont gardés d'une partie à l'autre.

Un iPhone suit 5 doigts au maximum, donc l'app s'y limite à 5 joueurs. Sur Android, la limite dépend du téléphone (souvent 10).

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
- `src/components/` : disques, anneaux, panneau de réglages
