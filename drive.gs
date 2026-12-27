// Partage VYRO via Google Drive. À coller sur script.google.com, puis :
// Déployer > Nouveau déploiement > Application Web > Exécuter en tant que : Moi > Qui a accès : Tout le monde.
// Le lien obtenu (…/exec) sert de clé : ne le donne qu’aux téléphones VYRO.
function doPost(e) {
  const verrou = LockService.getScriptLock();
  verrou.waitLock(20000);
  try {
    const q = JSON.parse(e.postData.contents);
    const d = DriveApp.getFoldersByName("VYRO partage");
    const dossier = d.hasNext() ? d.next() : DriveApp.createFolder("VYRO partage");
    const fichiers = {};
    const l = dossier.getFiles();
    while (l.hasNext()) { const f = l.next(); fichiers[f.getName()] = f.getBlob().getDataAsString(); }
    const nom = q.moi + ".json";
    if (q.contenu && /^\w+$/.test(q.moi) && fichiers[nom] !== q.contenu) {
      const m = dossier.getFilesByName(nom);
      if (m.hasNext()) m.next().setContent(q.contenu);
      else dossier.createFile(nom, q.contenu);
    }
    return ContentService.createTextOutput(JSON.stringify({ vyro: 1, fichiers: fichiers }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    verrou.releaseLock();
  }
}
