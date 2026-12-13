# Poste HTB numérique

Logiciel de formation pédagogique aux postes HTB numériques, inspiré d'un poste GIS 225/90/33 kV
(2 transformateurs de 200 MVA, double jeu de barres avec couplage, 9 travées, protections MiCOM,
SCCN zenon, IEC 61850, réseau PRP/RSTP).
Chaque module : un simulateur, un cours pas à pas (le terrain, le principe, le calcul, ce qu'on vérifie en SAT) et un quiz.

**Application :** https://axiomatics-control.github.io/poste-htb-numerique/

## Installer

- **iPhone, iPad** : ouvrir l'adresse dans Safari → bouton Partager → « Sur l'écran d'accueil ».
- **PC Windows, Mac** : ouvrir l'adresse dans Edge ou Chrome → icône « Installer » dans la barre d'adresse.
- **Android** : Chrome → menu → « Installer l'application ».

Une fois installée, l'application fonctionne hors ligne. Elle cohabite avec les autres applications
d'Axiomatics-Control (Atelier conception BT, Le PID démystifié, La gestion de projet démystifiée) :
adresse, cache hors ligne (`phtb-…`) et données enregistrées (`htb.…`, `phtb-…`) lui sont propres.

## Mises à jour (façon App Store)

À chaque ouverture, l'application compare sa version à `version.json`. Si une version plus récente
est publiée, un bandeau « Mise à jour disponible » affiche les nouveautés et un bouton « Mettre à jour ».
Après la mise à jour, un écran « Quoi de neuf » s'affiche une fois. La progression est conservée.
Page « Mises à jour » : bouton de version en haut à droite.

### Publier une nouvelle version

```
python outils/publier.py 1.1.0 "Nouveau module : matrice de déclenchement."
git commit -am "Version 1.1.0" && git push
```

Le script met à jour `js/maj.js` (version + historique), `index.html`, `sw.js` (cache) et `version.json`.

## Contenu

| Module | Simulateur |
|---|---|
| De zéro à héros | Parcours débutant en 7 niveaux et 43 leçons, de « qu'est-ce qu'un volt » au poste numérique : schémas animés (dont chaque protection propre du transformateur : Buchholz, soupape, clapet, masse-cuve, températures, niveau, assécheur, régleur), dictionnaire des codes ANSI IEEE C37.2, protections du transformateur, des barres, des lignes et des départs HTA, petits jeux (transfert de barre, consignation, zones de protection…), 20 maquettes 3D réalistes et animées (transformateur et ses protections propres ; jeux de barres phase par phase : simple barre, tronçonnée, double barre et couplage, disjoncteur et demi, avec unifilaire synchronisé et manœuvres interverrouillées ; poste AIS double barre, poste GIS 9 travées, ligne 225 kV, transformateur, disjoncteur en coupe, sectionneurs, TC/TT, parafoudre, armoire de protection, salle de contrôle-commande, auxiliaires, alternateur), lexique, rangs et examen final |
| Le poste | Unifilaire cliquable, zones de protection, codes ANSI et nœuds logiques IEC 61850 ; transformateurs 225/30 kV et tableau GIS 30 kV d'après un dossier conforme à exécution anonymisé ; contrôle-commande numérique du poste : architecture IEC 61850 cliquable (travées 225 kV, IED des 12 cellules 30 kV raccordés par RedBox, verrouillage inverse câblé, bus de station PRP A/B, zenon, passerelles IEC 104, horloge GPS, télécom), armoires de chaque travée en face avant avec la fiche de chaque IED, six scénarios de flux de données animés, données du système (inventaire, adresses, GOOSE, points IEC 104, heure, niveaux de commande, alimentations, cybersécurité) |
| Jeu de barres 87BB | P740 : simulateur (zones, check zone, saturation TC, image des sectionneurs, zone morte), lecture du graphe Id / Ibias avec exercices, dimensionnement des pentes k1, k2, kCZ et des seuils, rôle de la check zone, zone morte animée pas à pas (couplage et départs), alarme ID>1 et diagnostic, plan d'essai CMC 356 d'une protection déjà réglée |
| Transformateur 87T | Adaptation des TC, retenue H2/H5, régleur, 64REF, triangle de Duval (DGA) |
| Lignes 21 · 87L · 25 | Plan R-X et téléaction POTT, 87L et asymétrie du canal, synchronoscope |
| IEC 61850 et réseau | Modèle de données, trames GOOSE, redondance PRP/RSTP, fichiers SCL |
| Interverrouillages et SCCN | Commandes SBO façon zenon, équations CILO, défis d'exploitation |
| Tableau GIS 36 kV | Étude de cas d'un tableau 30 kV double barre de 12 cellules (anonymisé) : cellules, TC et fonctions des IED, logique d'interverrouillage de la cellule arrivée avec défis et recherche de panne, protection de barres par verrouillage inverse (50LBB), circuits de déclenchement (2 bobines, TCS, 86, antipompage), lecture d'un schéma développé, fiches d'essais CMC 356 / SAT |
| Essais SAT | Points d'essai 87BB et 87L, cahier de recette |
| Valise CMC 356 | 13 missions de protection avec Test Universe : module, calcul du point d'essai, essai virtuel, fiche terrain |
| Essais 61850 | 13 missions IEDScout / StationScout / CMC, lecteur de SCD local et matrice d'essais exportable, chasse aux anomalies GOOSE |
| Appareils de mesure | 12 appareils (micro-ohmmètre, mégohmmètre, analyseur de disjoncteur, rapportmètre, ohmmètre d'enroulement, spintermètre, DGA, SFRA, analyseur et détecteur SF6, telluromètre, chariot SF6) : schéma de principe, caractéristiques, mode opératoire, critères normatifs, calculateurs |

Les animations (défauts simulés, cycles, maquettes 3D, zone morte…) ont une barre de lecture : pause, ralenti × ½ et × ¼, rejouer. La vitesse choisie est gardée sur l'appareil.

Le lecteur de SCD lit le fichier dans le navigateur de l'appareil : rien n'est envoyé ni publié.

Schémas, réglages et valeurs : exemples d'école. Pour un vrai poste, seuls le plan de protection,
le plan de réglages et les manuels constructeur font foi.

Police Barlow sous licence SIL OFL (`fonts/OFL.txt`).


La maquette 3D utilise three.js (licence MIT, voir js/vendor/three-LICENSE.txt), embarqué dans l'application pour fonctionner hors ligne.
