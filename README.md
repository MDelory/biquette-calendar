# 🎄 Calendrier de l'Avent Enchanté de Biquette 🎅

Application web féerique et moderne développée en **React 19 + Vite**, conçue comme un calendrier de l'Avent numérique avec gatekeeper sécurisé, ambiance de Noël haut de gamme, animation 3D d'ouverture de lettres au Père Noël, popups anti-triche aléatoires.


---

## ✨ Fonctionnalités Principales

1. **Gatekeeper Sécurisé & Confidentialité Totale** :
   - Écran d'accueil sous forme de carte de luxe scellée au sceau de cire d'or royal.
   - **Sécurité maximale** : l'adresse email n'apparaît nulle part en clair dans le code ou l'historique git. La validation s'effectue via un **hachage SHA-256 avec sel cryptographique**.
   - Directives `robots.txt` et balises meta `noindex, nofollow, noarchive` pour interdire l'indexation par les moteurs de recherche.

2. **Calendrier de l'Avent en Temps Réel (Europe/Paris)** :
   - 24 cases interactives 3D avec couronnes, rubans et animations au survol.
   - Déverrouillage contrôlé par la date réelle sur le fuseau horaire **Europe/Paris** (cases verrouillées avant leur jour en Décembre).
   - Suivi en direct de la progression (`X / 24 cases`).

3. **Animation 3D « Lettre au Père Noël »** :
   - Rupture du cachet de cire en 3D, ouverture du rabat de l'enveloppe et dépliage du parchemin calligraphié.
   - Timbre et oblitération officielle du Pôle Nord, message personnalisé, pensée du jour et signature du Père Noël.
   - Navigation directe « Jour précédent » / « Jour suivant ».

4. **Bouton « Tricher » & Popups Anti-Triche Aléatoires** :
   - Présent sur chaque case avec un ton humoristique.
   - **8 scénarios complets (4 en Classique)** tirés au sort avec un système **anti-répétition consécutive** (jamais deux fois la même popup d'affilée).

5. **Ambiance Musicale & Sonore** :
   - Musique d'ambiance activée par défaut en mode classique (*Douce Nuit* jouée au célesta / boîte à musique céleste, synthétisée par Web Audio API).
   - Bouton haut-parleur (`🔊` / `🔇`) pour couper ou réactiver à tout moment.

---

## 🚀 Lancement en Local

```bash
# 1. Installation des dépendances
npm install

# 2. Lancement du serveur de développement Vite
npm run dev

# 3. Accès au site
# Ouvrez votre navigateur sur http://localhost:5173
```

Pour compiler le projet en production :
```bash
npm run build
```

Pour vérifier la qualité et la propreté du code :
```bash
npm run lint
```

---

## ⚙️ Déploiement GitHub Pages (CI/CD)

1. Rendez-vous sur votre dépôt GitHub : `https://github.com/MDelory/biquette-calendar`.
2. Allez dans **Settings** > **Pages**.
3. Dans la section **Build and deployment** :
   - Source : sélectionnez **GitHub Actions**.
4. Poussez sur la branche `main` : le workflow `.github/workflows/deploy.yml` lance automatiquement `npm run lint`, `npm run build` et déploie sur GitHub Pages.
