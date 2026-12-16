# Design System — Roamio

> Source : Figma *Roamio — Design System / Maquettes*, page **Foundations**.
> Code : [`frontend/src/styles/tokens.css`](../../frontend/src/styles/tokens.css).
> Aperçu interactif : `npm run dev`, puis http://localhost:5173/design-system.html (couleurs, boutons, exemples, typographie, dans chaque thème et contraste).

Univers « nature × jeu vidéo » : aplats et dégradés teinte sur teinte, ombres teintées, **aucune bordure**.

---

## 1. Palette

Palette volontairement restreinte : **primaire (vert)**, **secondaire (orange)**, **danger (rouge)** et des neutres chauds.

| Rôle | Signification |
| --- | --- |
| Primaire (vert) | Actions principales, progression, **succès** |
| Secondaire (orange) | Remboursements, action secondaire mise en avant |
| Danger (rouge) | Suppressions, erreurs |
| Neutres | Fonds, cartes, texte |

### Couleurs sémantiques

| Token CSS | Clair | Sombre | Usage |
| --- | --- | --- | --- |
| `--color-bg-app` | `#FAF8F2` | `#0C1511` | Fond de l'écran |
| `--color-bg-card` | `#FFFFFF` | `#121E19` | Cartes |
| `--color-bg-subtle` | `#F2EEE3` | `#182720` | Zones secondaires, champs |
| `--color-bg-track` | `#E6E0D1` | `#1F3129` | Fond des barres de progression |
| `--color-bg-primary` | `#15884B` | `#1FAA5E` | Boutons et éléments principaux |
| `--color-bg-primary-soft` | `#EAFBF1` | `#0F3524` | Badges, tuiles, onglet actif |
| `--color-bg-secondary` | `#FF6108` | `#FF6108` | Bouton secondaire (« Rembourser ») |
| `--color-bg-secondary-soft` | `#FFF2E8` | `#3A2112` | Carte de remboursement |
| `--color-bg-danger` | `#C33123` | `#C33123` | Bouton « Supprimer » |
| `--color-bg-danger-soft` | `#FFE1DE` | `#3B1714` | Messages d'erreur |
| `--color-text-default` | `#1A2620` | `#FAF8F2` | Titres, texte courant |
| `--color-text-muted` | `#66675B` | `#A9A493` | Sous-titres, métadonnées |
| `--color-text-on-color` | `#FFFFFF` | `#FFFFFF` | Texte sur vert, orange ou rouge |
| `--color-text-primary` | `#117A45` | `#6FDDA0` | Liens, valeurs de marque |
| `--color-text-secondary` | `#B9500F` | `#FFAE73` | Texte orange |
| `--color-text-danger` | `#C33123` | `#FF7A6B` | Erreurs |
| `--color-icon-primary` | `#15884B` | `#6FDDA0` | Icônes actives |
| `--color-icon-muted` | `#908973` | `#908973` | Icônes inactives (≥ 3:1 sur tous les fonds) |

Les primitives (`--leaf-*`, `--sunset-*`, `--coral-*`, `--sand-*`, `--night-*`) ne s'utilisent **pas** directement dans les composants : toujours passer par un token sémantique.

### Dégradés

| Token | Usage |
| --- | --- |
| `--gradient-leaf` | Carte « Prochain voyage », bouton primaire |
| `--gradient-sunset` | Bouton secondaire |
| `--gradient-hero` | Fond d'en-tête (s'adapte au thème) |

---

## 2. Contraste (accessibilité)

Le texte blanc sur vert ou orange n'atteint pas 4,5:1. Règle retenue :

- Les libellés blancs sur vert ou orange utilisent **`--text-label-button` (19 px Bold)**, considéré comme « gros texte » par les WCAG : un contraste de **3:1** suffit, et il est respecté.
- On ajoute une **ombre de lisibilité** : `--shadow-text-on-primary` (sur vert) ou `--shadow-text-on-secondary` (sur orange). Elle améliore la lecture mais ne compte pas dans le calcul WCAG.
- Le rouge `--color-bg-danger` atteint 5,5:1 avec le blanc : pas de contrainte de taille.
- Toujours déclarer `border: 1px solid var(--color-border-default)` sur les cartes, boutons et champs : la bordure est transparente en standard, mais devient visible en contraste renforcé et dans le mode « Contraste élevé » de Windows.
- Focus clavier : `outline: var(--focus-ring-width) solid var(--color-focus-ring); outline-offset: var(--focus-ring-offset);`.

```css
.button--secondary {
  background: var(--gradient-sunset);
  color: var(--color-text-on-color);
  font: var(--text-label-button);
  letter-spacing: var(--letter-spacing-label-button);
  text-shadow: var(--shadow-text-on-secondary);
}
```

### Mode « contraste renforcé »

Un troisième réglage, indépendant du thème, pour les personnes qui en ont besoin. Il est reconnu par les WCAG (technique G174) et par le RGAA (critère 3.2 : « un mécanisme permet d'afficher le texte avec un contraste suffisant »).

| Activation | Comment |
| --- | --- |
| Automatique | Préférence système `prefers-contrast: more` (macOS, iOS, Windows, Android) |
| Manuelle | `<html data-contrast="more">` (à mémoriser côté app) ; `data-contrast="standard"` force le mode standard |

| Élément | Standard | Contraste renforcé |
| --- | --- | --- |
| Fonds vert / orange / rouge (clair) | `#15884B` / `#FF6108` / `#C33123` | `#0E663A` / `#9C3800` / `#A72A1E` (texte blanc 7:1) |
| Fonds vert / orange / rouge (sombre) | texte blanc | texte foncé `#0C1511` (≥ 6:1) |
| Texte vert / orange / rouge / gris (clair) | `#117A45` / `#B9500F` / `#C33123` / `#66675B` | `#0E663A` / `#9C3800` / `#A72A1E` / `#59594F` (≈ 7:1) |
| Dégradés | Leaf, Sunset, Hero | Couleurs unies |
| Ombres sur le texte | oui | non |
| Bordures | transparentes | visibles (≥ 5:1) |
| Focus | 3 px, décalé de 2 px | 4 px, décalé de 3 px |
| Liens (`--link-decoration`) | non soulignés | soulignés |

Toutes les combinaisons texte / fond atteignent au moins **4,5:1** dans ce mode.

---

## 3. Typographie

Polices **Fredoka** (titres, côté jeu) et **Nunito** (lecture), chargées depuis Google Fonts dans `frontend/index.html`.

| Token (`font: var(...)`) | Police | Taille / interligne |
| --- | --- | --- |
| `--text-display` | Fredoka SemiBold | 34 / 38 |
| `--text-h1` | Fredoka SemiBold | 26 / 32 |
| `--text-h2` | Fredoka SemiBold | 20 / 26 |
| `--text-h3` | Fredoka Medium | 17 / 22 |
| `--text-body` | Nunito Regular | 15 / 22 |
| `--text-body-strong` | Nunito Bold | 15 / 22 |
| `--text-body-small` | Nunito SemiBold | 13 / 18 |
| `--text-label-button` | Fredoka Bold | 19 / 24 |
| `--text-label-tag` | Nunito ExtraBold | 11 / 14 |
| `--text-number-stat` | Fredoka Bold | 22 / 26 |

---

## 4. Espacements, rayons, ombres

| Espacements | `--spacing-2xs` 4 · `xs` 8 · `sm` 12 · `md` 16 · `lg` 20 · `xl` 24 · `2xl` 32 · `3xl` 40 |
| --- | --- |
| **Rayons** | `--radius-sm` 10 · `md` 16 · `lg` 24 · `xl` 32 · `full` 999 |
| **Ombres** | `--shadow-card` (cartes) · `--shadow-pop` (boutons) · `--shadow-float` (barre d'onglets) |

---

## 5. Conventions

- **Nommage** : `--{catégorie}-{rôle}-{variante}` (`--color-bg-primary-soft`, `--radius-md`), identique à la *code syntax* des variables Figma.
- **Thème** : clair/sombre automatique via `light-dark()` et `color-scheme`. Pour forcer un thème : `<html data-theme="dark">`.
- **Pas de valeur en dur** dans les composants : toute couleur, taille ou ombre passe par un token.
