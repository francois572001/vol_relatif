# Vol relatif

Application web installable (PWA) sur les figures de vol relatif en parachutisme. Elle fonctionne hors connexion
sur Android, iPhone, PC et Mac. Un programme VR4 mélange
figures et blocs. Le programme et les réglages restent sur l'appareil.

## Contenu de `appli/`

- `figures.js` : les 21 figures du VR3 et les 16 du VR4 (position, cap et prises de chaque chuteur) et leur dessin vectoriel.
- `blocs.js` : les blocs du VR4 (départ, inter, rotations, arrivée). Le dessin et l'animation sont dans `figures.js`.
- `app.js`, `index.html`, `styles.css` : les écrans Figures, Blocs, Programme, Apprendre et Plus.
- `sw.js`, `version.js`, `manifest.webmanifest`, `icon-*.png` : installation, hors-ligne et mises à jour.

Aucune dépendance ni compilation. Les 22 blocs du VR4 sont dessinés (16 en N2, 22 en N1).

## Essayer sur un PC

```
python -m http.server 8766 --directory appli
```

puis ouvrir `http://localhost:8766/`.

## Mettre à jour l'appli

Après une modification, augmenter le numéro dans `appli/version.js`, puis envoyer sur GitHub.
Les appareils téléchargent la nouvelle version et proposent « Actualiser ».
