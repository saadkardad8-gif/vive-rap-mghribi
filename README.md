# Vive Rap Mghribi

Les jeux du rap marocain, en darija, français et anglais.

**En ligne :** https://saadkardad8-gif.github.io/vive-rap-mghribi/

| | Version GitHub Pages | Version complète |
|---|---|---|
| Jeux, défi du jour, artistes, battle | oui | oui |
| Comptes, XP, succès, classement | non | oui |
| Communauté, défis, « propose ton son » | non | oui |
| Administration | non | oui |
| Technique | tout dans le navigateur | React, Express, MySQL |

GitHub Pages n'héberge que des pages fixes : la version en ligne joue donc dans le navigateur, et les réponses y sont lisibles par un joueur curieux. La version complète les garde sur le serveur.

## Lancer la version complète

Il faut Node 22 et MySQL 8 (WampServer convient).

```bash
npm install
npm run dev
```

Ouvre http://localhost:5180. La base `vive_rap_mghribi` est créée et remplie au premier démarrage.
Si ton MySQL a un mot de passe ou un autre port, copie `env.exemple` en `.env` et complète-le.

Devenir administrateur : crée un compte sur le site, puis `npm run admin -- ton@email`.

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur et site avec rechargement |
| `npm run build` puis `npm start` | version de production sur le port 4000 |
| `npm run build:pages` | version GitHub Pages dans `dist-pages/` |
| `npm test` | tests de l'API (base `…_test`, recréée à chaque fois) |

## Où sont les fichiers

```
client/src/pages        les écrans (admin/ pour l'administration)
client/src/components   éléments réutilisés
client/src/locales      les textes : ary.js, fr.js, en.js
client/src/static       le « serveur » de la version GitHub Pages
client/public/rappeurs  les photos des rappeurs (collage.jpg : page Artistes)
client/public/galerie   les images de la galerie (accueil et page Artistes)
client/public/hero.jpg  la grande image d'accueil (logo.png : le logo)
server/routes           l'API REST
server/services         règles et moteur de jeu
server/db               tables et données de départ
server/tests            tests de l'API
```

## Photos des rappeurs

Dépose `client/public/rappeurs/<adresse-de-l-artiste>.jpg` (par exemple `don-bigg.jpg`).
La photo remplace le portrait généré. Publie seulement des photos que tu as le droit d'utiliser.

## Crédits

Les clips et les titres appartiennent à leurs auteurs et sont lus via YouTube. Le site n'est affilié à aucun artiste.
Les rimes du jeu « Complète la rime » ont été écrites pour le jeu. Les biographies renvoient à leur source.
