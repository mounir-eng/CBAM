# CBAM TRACE – Fertilizers Edition (PWA)

Application web progressive (PWA), hébergeable gratuitement sur GitHub Pages et installable sur ordinateur. Une fois les fichiers chargés et le service worker installé, l'interface fonctionne hors ligne.

## Déploiement GitHub Pages
1. Créez un dépôt GitHub, par exemple `cbam-trace`.
2. Décompressez ce dossier et placez son contenu à la racine du dépôt (le fichier `index.html` doit être à la racine).
3. Faites `git add .`, `git commit -m "Initial CBAM TRACE PWA"` puis `git push`.
4. Dans GitHub : Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
5. Attendez la publication, puis ouvrez l'URL HTTPS GitHub Pages.
6. Installez l'application depuis le bouton « Installer l'application » ou le menu d'installation du navigateur.

Alternative : utiliser GitHub Desktop pour publier le dossier sans ligne de commande.

## Utilisation hors ligne
- Ouvrez d'abord l'application publiée en HTTPS avec une connexion Internet.
- Attendez le chargement complet et le contrôle « En ligne ».
- Installez la PWA depuis le navigateur.
- Après le premier chargement, les fichiers de l'application sont mis en cache par le service worker.
- Les données saisies et les pièces jointes sont stockées dans IndexedDB sur cet appareil et dans ce profil de navigateur.
- L'application peut ensuite être ouverte et utilisée sans connexion.

## Important : limites de GitHub Pages et du mode local
GitHub Pages héberge uniquement les fichiers statiques. Il ne fournit ni serveur Python, ni base de données centralisée, ni comptes utilisateurs, ni synchronisation multi-appareils. Les données IndexedDB sont propres au navigateur et à l'appareil. Effacer les données du navigateur peut supprimer le dossier local : utilisez régulièrement l'export de sauvegarde JSON et conservez une copie externe.
La PWA doit être servie en HTTPS (GitHub Pages le fournit) ou depuis localhost pour que le service worker fonctionne. L'installation PWA dépend du navigateur et du système d'exploitation.

## Fonctions du prototype
- Profil entreprise et installations
- Produits, procédés et code CN saisi par l'utilisateur
- Données de production et consommations
- Dépôt local de preuves avec empreinte SHA-256 et liaison à une donnée
- Calcul indicatif CO2, N2O, électricité et précurseurs
- Contrôles de préparation à l'audit
- Rapport imprimable / Enregistrer au format PDF
- Export CSV et sauvegarde JSON avec pièces jointes

## Fonctionnalités restant à développer pour une version réglementaire et commerciale
- Import Excel avec mapping des colonnes (le CSV peut être ouvert avec Excel)
- Génération XLSX native et dossier ZIP complet côté navigateur
- OCR local des factures et analyses
- Moteur CBAM engrais complet : frontières système, règles de calcul par voie de production, précurseurs, allocations, facteurs et valeurs par défaut officiels versionnés
- Gestion de rôles et signatures / journal d'audit renforcé
- Sauvegarde chiffrée et restauration guidée
- Tests de sécurité, conformité et validation par un spécialiste CBAM

Les codes CN et calculs de cette version sont des champs de travail et des estimations de présélection, pas une classification douanière ni une déclaration CBAM officielle. Une vérification par les textes européens et un vérificateur accrédité reste nécessaire.
