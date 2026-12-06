<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com> -->
# duda-unified-field-model

**Live Demo (GitHub Pages):** https://amurlaniakea.github.io/duda-unified-field-model/

> «Tecnósfera al servicio de la Biósfera.» — «La Paz Es El Camino.»

## Español (ES)
Simulador educativo e interactivo en 2D que muestra la regularización de un defecto topológico en el tensor nemático Q (2x2 simétrico y de traza nula) bajo Landau-de Gennes, evitando la divergencia 1/r^2 en el núcleo mediante la fusión del parámetro escalar S(r) sobre la longitud de coherencia xi = sqrt(L/|a|).

### Alcance y limitaciones (ES)
- Modelo 2D con Q de 2×2 y traza nula: no incluye biaxialidad ni el escape hacia la tercera dimensión que usan los defectos reales en 3D. Es un modelo planar didáctico.
- Un defecto de carga q = ±1 es inestable: se parte en dos núcleos ±1/2 (la energía de Frank crece como q²). El simulador lo muestra y lo mide (S_min y núcleos detectados). La posición final depende del contorno fijo (Dirichlet) y de la malla.
- Con ξ < ~1,2 celdas o ξ > 25 % del semidominio, la interfaz avisa de que las métricas no son fiables.
- Ball–Majumdar trata el potencial de bulk derivado de Maier–Saupe, y Kralj–Virga–Žumer defectos puntuales 3D; el modelo de este repositorio es el caso planar más simple.

### Estructura y pruebas (ES)
`index.html` (interfaz), `css/styles.css`, `js/ldg-engine.js` (motor LdG, sin dependencias), `js/i18n.js` (ES/FR/EN), `js/app.js` (interfaz). Pruebas: `node --test tests/*.test.js` (Node 20 o 22). Para verlo en local: `python3 -m http.server 8000` (los módulos ES no cargan desde `file://`).

### Cómo citar (ES)
Usa `CITATION.cff` (el botón «Cite this repository» de GitHub). Pedro Sordo Martínez, *duda-unified-field-model*, AGPL-3.0-or-later.

### Referencias científicas originales (ES)
- P. G. de Gennes & J. Prost, The Physics of Liquid Crystals, 2nd ed., Oxford University Press (1993). ISBN: 978-0198517856.
- N. Schopohl & T. J. Sluckin, Defect Core Structure in Nematic Liquid Crystals, Phys. Rev. Lett. 59, 2582 (1987). DOI: https://doi.org/10.1103/PhysRevLett.59.2582
- S. Kralj, E. G. Virga & S. Žumer, Biaxial torus around nematic point defects, Phys. Rev. E 60, 1858 (1999). DOI: https://doi.org/10.1103/PhysRevE.60.1858
- J. M. Ball & A. Majumdar, Nematic liquid crystals: from Maier-Saupe to a continuum theory, Mol. Cryst. Liq. Cryst. 525, 1-11 (2010). DOI: https://doi.org/10.1080/15421401003795555

## Français (FR)
Simulateur pédagogique et interactif en 2D illustrant la régularisation d'un défaut topologique dans le tenseur nématique Q (2x2 symétrique et de trace nulle) selon Landau-de Gennes, évitant la divergence 1/r^2 au cœur grâce à la fusion du paramètre scalaire S(r) sur la longueur de cohérence xi = sqrt(L/|a|).

### Portée et limites (FR)
- Modèle 2D avec Q de 2×2 et de trace nulle : sans biaxialité ni échappement vers la troisième dimension utilisé par les défauts réels en 3D. C'est un modèle plan pédagogique.
- Un défaut de charge q = ±1 est instable : il se scinde en deux cœurs ±1/2 (l'énergie de Frank croît comme q²). Le simulateur le montre et le mesure (S_min et cœurs détectés). La position finale dépend du bord fixe (Dirichlet) et de la grille.
- Avec ξ < ~1,2 maille ou ξ > 25 % du demi-domaine, l'interface avertit que les métriques ne sont pas fiables.
- Ball–Majumdar traite le potentiel de volume dérivé de Maier–Saupe, et Kralj–Virga–Žumer les défauts ponctuels 3D ; le modèle de ce dépôt est le cas plan le plus simple.

### Structure et tests (FR)
`index.html` (interface), `css/styles.css`, `js/ldg-engine.js` (moteur LdG, sans dépendances), `js/i18n.js` (ES/FR/EN), `js/app.js` (interface). Tests : `node --test tests/*.test.js` (Node 20 ou 22). En local : `python3 -m http.server 8000` (les modules ES ne se chargent pas depuis `file://`).

### Comment citer (FR)
Utilisez `CITATION.cff` (bouton « Cite this repository » de GitHub). Pedro Sordo Martínez, *duda-unified-field-model*, AGPL-3.0-or-later.

### Références scientifiques originales (FR)
- P. G. de Gennes & J. Prost, The Physics of Liquid Crystals, 2nd ed., Oxford University Press (1993). ISBN: 978-0198517856.
- N. Schopohl & T. J. Sluckin, Phys. Rev. Lett. 59, 2582 (1987). DOI: https://doi.org/10.1103/PhysRevLett.59.2582
- S. Kralj, E. G. Virga & S. Žumer, Phys. Rev. E 60, 1858 (1999). DOI: https://doi.org/10.1103/PhysRevE.60.1858
- J. M. Ball & A. Majumdar, Mol. Cryst. Liq. Cryst. 525, 1-11 (2010). DOI: https://doi.org/10.1080/15421401003795555

## English (EN)
Interactive educational 2D simulator demonstrating topological defect regularization in the Landau-de Gennes nematic tensor Q (2x2 symmetric, traceless), preventing the 1/r^2 core blow-up via melting of scalar order S(r) across coherence length xi = sqrt(L/|a|).

### Scope and limitations (EN)
- 2D model with a traceless 2×2 Q: no biaxiality and no escape into the third dimension that real 3D defects can use. It is a didactic planar model.
- A q = ±1 defect is unstable: it splits into two ±1/2 cores (Frank energy grows as q²). The simulator shows and measures this (S_min and detected cores). Final positions depend on the fixed (Dirichlet) boundary and on the grid.
- With ξ < ~1.2 grid cells or ξ > 25 % of the half-domain, the interface warns that the metrics are not reliable.
- Ball–Majumdar deals with the Maier–Saupe-derived bulk potential, and Kralj–Virga–Žumer with 3D point defects; this repository's model is the simplest planar case.

### Structure and tests (EN)
`index.html` (UI), `css/styles.css`, `js/ldg-engine.js` (dependency-free LdG engine), `js/i18n.js` (ES/FR/EN), `js/app.js` (UI). Tests: `node --test tests/*.test.js` (Node 20 or 22). Run locally with `python3 -m http.server 8000` (ES modules do not load from `file://`).

### How to cite (EN)
Use `CITATION.cff` (GitHub's "Cite this repository" button). Pedro Sordo Martínez, *duda-unified-field-model*, AGPL-3.0-or-later.

### Original scientific references (EN)
- P. G. de Gennes & J. Prost, The Physics of Liquid Crystals, 2nd ed., Oxford University Press (1993). ISBN: 978-0198517856.
- N. Schopohl & T. J. Sluckin, Phys. Rev. Lett. 59, 2582 (1987). DOI: https://doi.org/10.1103/PhysRevLett.59.2582
- S. Kralj, E. G. Virga & S. Žumer, Phys. Rev. E 60, 1858 (1999). DOI: https://doi.org/10.1103/PhysRevE.60.1858
- J. M. Ball & A. Majumdar, Mol. Cryst. Liq. Cryst. 525, 1-11 (2010). DOI: https://doi.org/10.1080/15421401003795555

## Licencia

[GNU AGPL-3.0-or-later](LICENSE). If you offer a modified version as a network service, you must provide its source code to users.

## 📧 Contacto

- **Autor**: Pedro Sordo Martínez
- **e-mail**: amurlaniakea@gmail.com
- **Hugging Face**: [MagoPredator](https://huggingface.co/MagoPredator)

---

*Tecnósfera al servicio de la Biósfera. · La Paz Es El Camino.*
