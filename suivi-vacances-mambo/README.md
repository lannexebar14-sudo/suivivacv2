# Suivi vacances LE MAMBO

Site Next.js prêt pour Vercel.

## Fonctionnalités
- Espace Franck sans code : saisie fin de service.
- Espace Valentin avec code : 1803.
- Produits manquants.
- Chiffre espèces et carte bancaire.
- Espèces disponibles calculées automatiquement.
- Retrait/transfert d'espèces : soustrait du total disponible.

## Installation Vercel
1. Crée un projet sur GitHub et ajoute tous les fichiers de ce dossier à la racine.
2. Va sur Vercel > Add New Project > Import Git Repository.
3. Dans Vercel, ajoute une base **KV** : Storage > Create Database > KV.
4. Connecte la base KV au projet. Vercel ajoute automatiquement les variables d'environnement.
5. Déploie.

## Important
Sans Vercel KV, les données ne peuvent pas être partagées entre le téléphone de Franck et celui de Valentin.
