# Wireframes V1 — liste des écrans

> Source : *Roamio — Wireframes V1* (18 écrans, mobile).
>
> ⚠️ Les annotations des maquettes utilisent une **ancienne numérotation** (`F-xx`, `US-xx`, `RG-xx`, `ENF-xx`). La colonne « US actuelles » fait le lien avec les [47 User Stories](../user-stories.md).

## Navigation

Dans un voyage, une barre d'onglets : **Aperçu · Programme · Dépenses · Soldes · Groupe**.

## Écrans

| # | Écran | Contenu principal | US actuelles |
| --- | --- | --- | --- |
| E01 | Accueil | Accroche, 3 atouts (programme, budget, comptes), *Créer un compte*, *Se connecter*, lien confidentialité | — |
| E02 | Créer un compte | Prénom, nom, e-mail, mot de passe (8 caractères min.), case politique de confidentialité. Erreurs : e-mail mal formé, déjà utilisé, mot de passe trop court | AUTH-01 |
| E03 | Se connecter | E-mail, mot de passe ; message d'erreur unique (ne dit pas quel champ est faux) ; redirection *Mes voyages* | AUTH-02 |
| E04 | Confidentialité | Données collectées, suppression du compte, téléchargement des données, contact. Accessible sans compte | — |
| E05 | Mon profil | Infos personnelles, changement de mot de passe, *Mes données*, *Supprimer mon compte* (modale) | AUTH-03, 04, 05, 08 |
| E06 | Mes voyages | Bloc *Invitations en attente* (Accepter / Refuser, masqué si vide), voyages à venir triés par date, badge *Organisateur*, état vide, bouton `+` | TRIP-02, MEMBER-02, 03, 04 |
| E07 | Nouveau / modifier un voyage | Nom, destination, dates (erreur si fin < début), description, devise, budget facultatif ≥ 0 ; *Supprimer le voyage* en modification | TRIP-01, 04, 05, BUDG-01 |
| E08 | Aperçu du voyage | Budget (restant / dépensé), mon solde, prochains éléments du programme, nb participants, raccourcis *+ Programme* / *+ Dépense* | TRIP-03, 07 |
| E09 | Groupe (participants) | Invitation par e-mail (erreur si aucun compte), liste avec rôles, « Membre supprimé », invitations en attente, menu ⋯ (*Nommer organisateur*, *Retirer*), *Quitter le voyage* | MEMBER-01, 05, 06, 07, 08 |
| E10 | Programme | Filtre par jour, éléments des 4 types mélangés par ordre chronologique, jours vides affichés, coût estimé total et par personne | PLAN-01, 10 |
| E11 | Ajouter au programme | Onglets Repas / Transport / Logement / Activité ; champs selon le type ; *Places* seulement pour Voiture / Covoiturage ; erreur si date hors du voyage | PLAN-02 à 06 |
| E12 | Détail d'un élément | Ex. logement : dates, nuits, adresse, couchages, prix, dépenses liées, auteur / modificateur, *Modifier*, *Supprimer* | PLAN-07, 08, 09 |
| E13 | Budget | Budget / dépensé / restant, variante « budget dépassé », dépenses par catégorie, coût estimé du programme (hors soldes) | BUDG-01, 05, 06 |
| E14 | Dépenses | Filtres catégorie / payeur / période, liste groupée par mois, total, *Modifier* | BUDG-03, 06, 07, 08 |
| E15 | Nouvelle dépense | Libellé, montant, devise, taux, catégorie, date, payeur, lien au programme, répartition (parts égales / montants / nb de parts) ; *Enregistrer* inactif tant que le reste ≠ 0 | BUDG-02, SPLIT-01, 02, 03 |
| E16 | Soldes | Solde de chacun (signe + libellé), propositions « X → Y », *Marquer remboursé*, historique | SPLIT-05, SETTLE-02, 03 |
| E17 | Remboursement | Payeur, bénéficiaire, montant, date, moyen ; prérempli depuis une proposition | SETTLE-01 |
| E18 | Admin — Comptes | Recherche, filtres Actifs / Supprimés, suppression avec modale, aucun accès au contenu des voyages | — |

## Écarts entre maquettes et User Stories

À trancher en équipe avant d'intégrer ces écrans :

- **Conversion de devise** (E14, E15 : champs devise + taux) → BUDG-04 est supprimée du MVP.
- **Changement de mot de passe** et **téléchargement des données** (E04, E05) → pas d'US correspondante.
- **Écran admin** (E18) → pas d'US correspondante.
- **Permissions** : les maquettes proposent « tout participant modifie / supprime un élément du programme » (E12), « un membre ne modifie que ses dépenses, l'organisateur toutes » (E14), « un membre ne saisit que les remboursements où il est payeur ou bénéficiaire » (E17). Les US laissent ces règles à arbitrer.
- **Mot de passe oublié** : absent en V1 (à trancher).
