# Michel Arcade

Prototype web statique mobile-first pour les mini-jeux Secret Santa. Aucun paquet ni serveur applicatif n'est requis : ouvre `index.html` dans un navigateur, ou utilise Live Server dans VS Code pour le tester sur téléphone.

## Contenu

- `portraits.js` contient les 36 profils et génère trois variantes caricaturales en SVG par personne.
- `jesuis-data.js` et `jesuis-extra-data.js` contiennent les 200 fiches d'entreprises du quiz « Je suis », préparées à partir des CSV sectoriels du dossier `Jesuis`, avec leurs quartiles globaux, notes ESG et axes classés Q1.
- `app.js` gère les deux jeux proposés : Trait pour Trait et Je suis, ainsi que leurs scores et classements locaux.
- `styles.css` contient l'interface responsive.

Depuis l'accueil, choisis l'un des deux jeux. Les records et les tops 10 sont conservés séparément dans le navigateur.

La galerie permet de voir les 108 variantes de portraits et de télécharger chaque SVG individuellement. La bande-son `Arcade High Score.mp3` s'active et se met en pause avec le bouton **MUSIQUE**.

## Publier sur GitHub Pages

GitHub Pages héberge gratuitement cette version statique. Une fois publiée, envoie le lien du site par e-mail ou message : inutile d'envoyer l'archive ZIP à chaque joueur.

1. Décompresse `Michel-Arcade-Mobile.zip` sur ton ordinateur.
2. Connecte-toi à [GitHub](https://github.com/) et crée un dépôt, par exemple `michel-arcade`. Pour que le site soit accessible à tous avec un compte GitHub gratuit, choisis un dépôt public.
3. Dans le dépôt, clique sur **Add file** puis **Upload files**. Ajoute à la racine les fichiers de l'application : `index.html`, `styles.css`, `app.js`, `portraits.js`, `jesuis-data.js`, `jesuis-extra-data.js` et `Arcade High Score.mp3`. Tu peux aussi ajouter ce `README.md`.
4. Clique sur **Commit changes** pour enregistrer les fichiers.
5. Dans le dépôt, ouvre **Settings** puis **Pages**. Sous **Build and deployment**, choisis **Deploy from a branch**. Sélectionne la branche `main` et le dossier `/(root)`, puis clique sur **Save**.
6. Attends que la publication soit terminée. L'adresse du site apparaît dans **Settings > Pages** ; elle ressemble à `https://TON-NOM.github.io/michel-arcade/`.
7. Ouvre cette adresse sur un téléphone pour vérifier que les deux jeux se chargent, puis partage le lien.

Sur iPhone, ouvre le lien dans Safari, touche **Partager**, puis **Sur l'écran d'accueil** pour créer une icône. Sur Android, ouvre-le dans Chrome, touche le menu **⋮**, puis **Ajouter à l'écran d'accueil** ou **Installer l'application**.

Les scores et le nom du joueur restent enregistrés dans le navigateur de chaque appareil ; ils ne sont pas synchronisés entre les téléphones. Après une mise à jour, ajoute les fichiers modifiés au dépôt et valide les changements : GitHub Pages republiera le site automatiquement.
