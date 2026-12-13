# MistDrop Android

1. Ouvre `gradle.properties` et mets l'adresse de ton site dans `SITE_URL`.
2. Pousse ce dossier (`mistdrop-android/`) + `.github/` dans ton dépôt GitHub.
3. Onglet **Actions → Build APK → Run workflow**. Le workflow compile l'APK, le copie dans le dossier du site
   (`mistdrop.apk` + `mistdrop.apk.sha256`) et le commit. Vercel redéploie, et la page `/telecharger` affiche le bouton.

Build local : ouvre le dossier dans Android Studio → Build > Build APK(s)
(ou `gradle assembleRelease`), l'APK sort dans `app/build/outputs/apk/release/`.
