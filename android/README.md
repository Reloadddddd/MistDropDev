# App Android MistDrop

Une WebView plein écran qui charge le site, plus un pont pour ouvrir le partage Android
(Snapchat, Instagram, WhatsApp, X) avec l'image de la carte.

- Autorisation demandée : `INTERNET` uniquement.
- Adresse du site : `SITE_URL` dans `app/build.gradle`.
- Compilation automatique : pousse le projet sur GitHub, le workflow `Build APK`
  génère `public/mistdrop.apk` et sa somme SHA-256, puis Vercel le publie sur `/telecharger`.
- Compilation locale : ouvre le dossier `android/` dans Android Studio, puis Build > Build APK.
