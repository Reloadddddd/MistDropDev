import * as webpush from "web-push";

const k = webpush.generateVAPIDKeys();
console.log(`
Ajoute ces 3 variables sur Vercel (Settings → Environment Variables), puis redéploie :

VAPID_PUBLIC_KEY=${k.publicKey}
VAPID_PRIVATE_KEY=${k.privateKey}
VAPID_SUBJECT=mailto:ton-adresse@exemple.fr

⚠️ La clé privée est secrète : ne la partage jamais. Génère les clés une seule fois :
si tu les changes, tous les appareils doivent se réabonner (l'app le fait toute seule à l'ouverture).
`);
