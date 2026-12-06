<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com> -->
<div align="center">

# duda-unified-field-model

**Laboratorio interactivo 2D de defectos nemáticos en Landau-de Gennes · Laboratoire interactif 2D de défauts nématiques · Interactive 2D lab for nematic defects**

[![Tests](https://github.com/amurlaniakea/duda-unified-field-model/actions/workflows/ci.yml/badge.svg)](https://github.com/amurlaniakea/duda-unified-field-model/actions/workflows/ci.yml)
[![Pages](https://github.com/amurlaniakea/duda-unified-field-model/actions/workflows/pages.yml/badge.svg)](https://amurlaniakea.github.io/duda-unified-field-model/)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24892930.svg)](https://doi.org/10.5281/zenodo.24892930)
[![License: AGPL v3+](https://img.shields.io/badge/license-AGPL--3.0--or--later-blue.svg)](LICENSE)
![Dependencies: none](https://img.shields.io/badge/dependencies-none-brightgreen.svg)
![Languages](https://img.shields.io/badge/UI-ES%20%7C%20FR%20%7C%20EN-informational.svg)

### ▶ [Live demo / Demo en vivo / Démo en ligne](https://amurlaniakea.github.io/duda-unified-field-model/)

<img src="docs/screenshot-es.png" alt="Captura del simulador con un defecto q = +1/2: mapa de energía elástica con el campo director, métricas y corte radial donde la energía de Frank diverge y la de Landau-de Gennes se mantiene finita" width="900">

> «Tecnósfera al servicio de la Biósfera.» — «La Paz Es El Camino.»

[Español](#español-es) · [Français](#français-fr) · [English](#english-en) · [Referencias](#referencias--références--references) · [Cómo citar](#cómo-citar--comment-citer--how-to-cite)

</div>

---

## Español (ES)

### ¿Qué es?
Un simulador educativo, sin dependencias y sin instalación, que responde a una pregunta concreta: **¿por qué no explota la energía en el centro de un defecto de un cristal líquido nemático?** La teoría elástica clásica (Frank) da una densidad de energía que crece como 1/r² y diverge en el núcleo. En Landau-de Gennes (LdG) el orden escalar S(r) se *funde* hasta cero sobre la longitud de coherencia ξ y la energía se queda finita. El simulador calcula ambos casos y los dibuja juntos.

### Cómo usarlo (1 minuto)
1. Abre la [demo](https://amurlaniakea.github.io/duda-unified-field-model/) y elige **q = +1/2** (un único núcleo en el centro).
2. Mira el **corte radial**: la curva naranja (Frank) sube sin límite hacia el centro; la roja (LdG) se queda finita, y la verde (S) cae a 0 dentro del núcleo.
3. Mueve **Rigidez elástica (L)** o **Potencial bulk (a)**: el núcleo cambia de tamaño como ξ = √(L/|a|).
4. Pulsa **Inyectar Ruido Térmico** o arrastra sobre el mapa para girar el director; el campo se cura solo. Con **Desplazar el núcleo** verás cómo el contorno fijo lo atrae de vuelta al centro.
5. Prueba **q = +1**: el defecto entero es inestable y se parte en dos defectos de +1/2 (los círculos azules marcan los núcleos detectados).

| Control | Qué hace |
|---|---|
| Carga topológica q | ±1/2 (semientera, trípode) y ±1 (radial, hiperbólico) |
| a, c, L | Potencial bulk (a < 0), estabilidad cuártica y rigidez elástica |
| Velocidad de simulación | Pasos de relajación por frame (1–30) |
| Mapa visual 2D | f_el, orden escalar S o energía libre total |
| Director / divergencia singular | Muestra el campo ñ(x,y) y la curva de Frank 1/r² |
| Pausar · Reiniciar | Detiene o reinicia la relajación |
| Ruido térmico · Desplazar núcleo | Giros suaves del tensor Q · defecto soltado fuera del centro |
| Idioma y tema | ES / FR / EN, modo claro u oscuro |

### La física en 60 segundos
El tensor Q (2×2, simétrico y de traza nula) se escribe con un campo complejo ψ = q₁ + i q₂ = S e^{i2qθ}. La energía libre y la dinámica de relajación son:

```text
f      = a|ψ|² + c|ψ|⁴ + L|∇ψ|²
∂ψ/∂t  = L∇²ψ − (a + 2c|ψ|²) ψ
S_eq   = √(−a / 2c)        ξ = √(L / |a|)
Frank (lejos del núcleo):  f ≈ 4 q² L S_eq² / r²
```

Malla 81×81 sobre [−12, 12]², Euler explícito con paso estable y contorno de Dirichlet con la fase del defecto. Las pruebas comprueban que el winding de Q es 2q, que lejos del núcleo f_el coincide con Frank, y que el tamaño del núcleo escala como √L.

### Alcance y limitaciones
- Es un **modelo planar didáctico**: Q de 2×2 y traza nula, sin biaxialidad ni el escape hacia la tercera dimensión que usan los defectos reales en 3D.
- Con el contorno fijo, un único defecto ±1/2 tiene su equilibrio en el centro, por eso «se queda quieto». Es el resultado correcto, no un fallo.
- Un defecto de carga ±1 es inestable y se parte en dos de ±1/2 (la energía de Frank crece como q²); la posición final depende del contorno y de la malla.
- Con ξ < ~1,2 celdas o ξ > 25 % del semidominio, la interfaz avisa de que las métricas no son fiables.
- No es un código de investigación ni sustituye a un solver 3D.

### Desarrollo
```bash
git clone https://github.com/amurlaniakea/duda-unified-field-model.git
cd duda-unified-field-model
node --test tests/*.test.js        # Node 20 o 22
python3 -m http.server 8000        # abre http://localhost:8000 (los módulos ES no cargan desde file://)
```
Estructura: `index.html` (interfaz) · `css/styles.css` · `js/ldg-engine.js` (motor, sin dependencias) · `js/i18n.js` (ES/FR/EN) · `js/app.js` (interfaz) · `tests/` (física, i18n e integridad del repo).

---

## Français (FR)

### De quoi s'agit-il ?
Un simulateur pédagogique, sans dépendances ni installation, qui répond à une question précise : **pourquoi l'énergie n'explose-t-elle pas au centre d'un défaut d'un cristal liquide nématique ?** L'élasticité classique (Frank) donne une densité d'énergie en 1/r² qui diverge au cœur. Dans Landau-de Gennes (LdG) l'ordre scalaire S(r) *fond* jusqu'à zéro sur la longueur de cohérence ξ et l'énergie reste finie. Le simulateur calcule les deux cas et les trace ensemble.

### Prise en main (1 minute)
1. Ouvrez la [démo](https://amurlaniakea.github.io/duda-unified-field-model/) et choisissez **q = +1/2** (un seul cœur au centre).
2. Regardez la **coupe radiale** : la courbe orange (Frank) monte sans limite vers le centre ; la rouge (LdG) reste finie et la verte (S) tombe à 0 dans le cœur.
3. Changez **la rigidité élastique (L)** ou **le potentiel de volume (a)** : le cœur change de taille comme ξ = √(L/|a|).
4. Cliquez sur **Injecter du bruit thermique** ou glissez sur la carte pour tourner le directeur ; le champ se répare seul. Avec **Déplacer le cœur**, le bord fixe le ramène vers le centre.
5. Essayez **q = +1** : le défaut entier est instable et se scinde en deux défauts de +1/2 (les cercles bleus marquent les cœurs détectés).

### La physique en 60 secondes
Le tenseur Q (2×2, symétrique, de trace nulle) s'écrit avec un champ complexe ψ = q₁ + i q₂ = S e^{i2qθ} :

```text
f      = a|ψ|² + c|ψ|⁴ + L|∇ψ|²
∂ψ/∂t  = L∇²ψ − (a + 2c|ψ|²) ψ
S_eq   = √(−a / 2c)        ξ = √(L / |a|)
Frank (loin du cœur) :  f ≈ 4 q² L S_eq² / r²
```

Grille 81×81 sur [−12, 12]², Euler explicite à pas stable, bord de Dirichlet avec la phase du défaut.

### Portée et limites
- **Modèle plan pédagogique** : Q de 2×2 et de trace nulle, sans biaxialité ni échappement vers la troisième dimension utilisé par les défauts réels en 3D.
- Avec le bord fixe, un défaut ±1/2 isolé a son équilibre au centre : il « reste immobile », ce qui est le résultat correct.
- Un défaut de charge ±1 est instable et se scinde en deux défauts ±1/2 (l'énergie de Frank croît comme q²).
- Avec ξ < ~1,2 maille ou ξ > 25 % du demi-domaine, l'interface avertit que les métriques ne sont pas fiables.
- Ce n'est pas un code de recherche ni un solveur 3D.

### Développement
```bash
git clone https://github.com/amurlaniakea/duda-unified-field-model.git
cd duda-unified-field-model
node --test tests/*.test.js        # Node 20 ou 22
python3 -m http.server 8000        # http://localhost:8000 (les modules ES ne se chargent pas depuis file://)
```

---

## English (EN)

### What is it?
A dependency-free, install-free educational simulator that answers one specific question: **why doesn't the energy blow up at the centre of a nematic liquid-crystal defect?** Classical (Frank) elasticity gives an energy density growing as 1/r² that diverges at the core. In Landau-de Gennes (LdG) the scalar order S(r) *melts* to zero over the coherence length ξ and the energy stays finite. The simulator computes both and plots them together.

### Quick tour (1 minute)
1. Open the [demo](https://amurlaniakea.github.io/duda-unified-field-model/) and pick **q = +1/2** (a single core at the centre).
2. Read the **radial cut**: the orange curve (Frank) rises without bound towards the centre; the red one (LdG) stays finite, and the green one (S) drops to 0 inside the core.
3. Move **Elastic stiffness (L)** or **Bulk potential (a)**: the core size changes as ξ = √(L/|a|).
4. Press **Inject thermal noise** or drag over the map to rotate the director; the field heals by itself. **Displace the core** shows the fixed boundary pulling it back to the centre.
5. Try **q = +1**: the whole defect is unstable and splits into two +1/2 defects (blue circles mark the detected cores).

### Physics in 60 seconds
The traceless symmetric 2×2 tensor Q is written with a complex field ψ = q₁ + i q₂ = S e^{i2qθ}:

```text
f      = a|ψ|² + c|ψ|⁴ + L|∇ψ|²
∂ψ/∂t  = L∇²ψ − (a + 2c|ψ|²) ψ
S_eq   = √(−a / 2c)        ξ = √(L / |a|)
Frank (far from the core):  f ≈ 4 q² L S_eq² / r²
```

81×81 grid on [−12, 12]², explicit Euler with a stable step, Dirichlet boundary carrying the defect's far-field phase.

### Scope and limitations
- A **didactic planar model**: traceless 2×2 Q, no biaxiality and no escape into the third dimension that real 3D defects can use.
- With the fixed boundary, a lone ±1/2 defect has its equilibrium at the centre, so it "stays put". That is the correct result, not a bug.
- A q = ±1 defect is unstable and splits into two ±1/2 cores (Frank energy grows as q²).
- With ξ < ~1.2 grid cells or ξ > 25 % of the half-domain, the interface warns that the metrics are not reliable.
- It is not a research code and does not replace a 3D solver.

### Development
```bash
git clone https://github.com/amurlaniakea/duda-unified-field-model.git
cd duda-unified-field-model
node --test tests/*.test.js        # Node 20 or 22
python3 -m http.server 8000        # http://localhost:8000 (ES modules do not load from file://)
```

---

## Referencias · Références · References
- P. G. de Gennes & J. Prost, *The Physics of Liquid Crystals*, 2nd ed., Oxford University Press (1993). ISBN 978-0198517856.
- N. Schopohl & T. J. Sluckin, Defect core structure in nematic liquid crystals, *Phys. Rev. Lett.* **59**, 2582 (1987). [doi:10.1103/PhysRevLett.59.2582](https://doi.org/10.1103/PhysRevLett.59.2582)
- S. Kralj, E. G. Virga & S. Žumer, Biaxial torus around nematic point defects, *Phys. Rev. E* **60**, 1858 (1999). [doi:10.1103/PhysRevE.60.1858](https://doi.org/10.1103/PhysRevE.60.1858) — defectos puntuales 3D / 3D point defects / défauts ponctuels 3D.
- J. M. Ball & A. Majumdar, Nematic liquid crystals: from Maier-Saupe to a continuum theory, *Mol. Cryst. Liq. Cryst.* **525**, 1–11 (2010). [doi:10.1080/15421401003795555](https://doi.org/10.1080/15421401003795555) — potencial de bulk derivado de Maier–Saupe / Maier–Saupe-derived bulk potential / potentiel de volume.

## Cómo citar · Comment citer · How to cite
GitHub muestra el botón «Cite this repository» a partir de [`CITATION.cff`](CITATION.cff). Cada release se archiva en Zenodo y recibe un DOI. / Chaque release est archivée sur Zenodo et reçoit un DOI. / Each release is archived on Zenodo and receives a DOI. **v0.2.0: [10.5281/zenodo.24892930](https://doi.org/10.5281/zenodo.24892930)**

```bibtex
@software{sordo_duda_unified_field_model_2026,
  author  = {Sordo Martínez, Pedro},
  title   = {duda-unified-field-model: interactive 2D Landau-de Gennes defect-core simulator},
  year    = {2026},
  version = {0.2.0},
  url     = {https://github.com/amurlaniakea/duda-unified-field-model},
  doi     = {10.5281/zenodo.24892930},
  license = {AGPL-3.0-or-later}
}
```

## Licencia

[GNU AGPL-3.0-or-later](LICENSE). If you offer a modified version as a network service, you must provide its source code to users.

## 📧 Contacto

- **Autor**: Pedro Sordo Martínez
- **e-mail**: amurlaniakea@gmail.com
- **Hugging Face**: [MagoPredator](https://huggingface.co/MagoPredator)

---

*Tecnósfera al servicio de la Biósfera. · La Paz Es El Camino.*

© 2026 Pedro Sordo Martínez
