# What's the Name (WTN)

Application web statique mobile-first pour les mini-jeux Secret Santa. Aucun paquet ni serveur applicatif n'est requis : ouvre `index.html` dans un navigateur, ou utilise Live Server dans VS Code pour le tester sur téléphone.

## Contenu

- `portraits.js` contient les 36 profils et génère trois variantes caricaturales en SVG par personne.
- `jesuis-data.js` et `jesuis-extra-data.js` contiennent les 200 fiches d'entreprises du quiz « Je suis », préparées à partir des CSV sectoriels du dossier `Jesuis`, avec leurs quartiles globaux, notes ESG et axes classés Q1.
- `supabase-config.js` configure la clé publique Supabase utilisée pour les classements partagés ; `supabase-schema.sql` définit la table et ses règles d'accès.
- `app.js` gère les deux jeux, les records personnels locaux et les classements Supabase partagés.
- `styles.css` contient l'interface responsive.

Depuis l'accueil, choisis l'un des deux jeux. Les records personnels restent dans le navigateur ; les tops 10 sont partagés via Supabase.

La galerie permet de voir les 108 variantes de portraits et de télécharger chaque SVG individuellement. La bande-son `Arcade High Score.mp3` s'active et se met en pause avec le bouton **MUSIQUE**.

## Classements Supabase

Avant la publication, exécute `supabase-schema.sql` dans le SQL Editor du projet Supabase. Le site envoie les nouveaux scores positifs vers un top 10 global distinct pour chaque jeu ; les records personnels restent aussi enregistrés dans le navigateur. Les anciens scores locaux ne sont pas importés automatiquement.

La clé `sb_publishable_…` de `supabase-config.js` est publique et peut être incluse dans le site. La table utilise RLS et autorise uniquement la lecture et l'insertion publiques ; aucun secret `service_role` ne doit être ajouté au site. Les scores publics ne sont pas vérifiés contre la triche.

## Publier sur GitHub Pages

GitHub Pages héberge gratuitement cette version statique. Une fois publiée, envoie le lien du site par e-mail ou message : inutile d'envoyer l'archive ZIP à chaque joueur.

1. Décompresse `Michel-Arcade-Mobile.zip` sur ton ordinateur.
2. Connecte-toi à [GitHub](https://github.com/) et crée un dépôt, par exemple `whatsthe-name-wtn`. Pour que le site soit accessible à tous avec un compte GitHub gratuit, choisis un dépôt public.
3. Dans le dépôt, clique sur **Add file** puis **Upload files**. Ajoute à la racine les fichiers de l'application : `index.html`, `styles.css`, `app.js`, `portraits.js`, `jesuis-data.js`, `jesuis-extra-data.js`, `supabase-config.js` et `Arcade High Score.mp3`. Tu peux aussi ajouter ce `README.md`.
4. Clique sur **Commit changes** pour enregistrer les fichiers.
5. Dans le dépôt, ouvre **Settings** puis **Pages**. Sous **Build and deployment**, choisis **Deploy from a branch**. Sélectionne la branche `main` et le dossier `/(root)`, puis clique sur **Save**.
6. Attends que la publication soit terminée. L'adresse du site apparaît dans **Settings > Pages** ; elle ressemble à `https://TON-NOM.github.io/whatsthe-name-wtn/`.
7. Ouvre cette adresse sur un téléphone pour vérifier que les deux jeux se chargent, puis partage le lien.

Sur iPhone, ouvre le lien dans Safari, touche **Partager**, puis **Sur l'écran d'accueil** pour créer une icône. Sur Android, ouvre-le dans Chrome, touche le menu **⋮**, puis **Ajouter à l'écran d'accueil** ou **Installer l'application**.

Le nom du joueur et ses records personnels restent enregistrés dans le navigateur. Les classements globaux sont partagés via Supabase. Après une mise à jour, ajoute les fichiers modifiés au dépôt et valide les changements : GitHub Pages republiera le site automatiquement.
