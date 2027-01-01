set -e
: "${PROMPT:?secret PROMPT manquant}" "${KEY:?cle manquante}"
mkdir -p out/obj out/assets
cp index.html ayron.js montage.js titres.js episodes.js synchro.js compact.js outro.js tiktok.js persos.js bilan.js partage.js idees.js saisons.js recherche.js decors.js extras.js gazette.js retouches.js fiches.js distribution.js calage.js youtube.js progres.js *.woff2 ayron.jpg out/assets/
[ -f south.jpg ] && cp south.jpg out/assets/
cp celebres.js mp3.js out/assets/
curl -fsSL https://cdn.jsdelivr.net/npm/@breezystack/lamejs@1.2.7/dist/lamejs.iife.js -o out/assets/lame.js
sed -i 's/^const histoire=/let histoire=/;s/^const video=/let video=/;s#^</script></body></html>#</script><script src="ayron.js"></script><script src="montage.js"></script><script src="titres.js"></script><script src="episodes.js"></script><script src="synchro.js"></script><script src="compact.js"></script><script src="outro.js"></script><script src="tiktok.js"></script><script src="persos.js"></script><script src="bilan.js"></script><script src="partage.js"></script><script src="idees.js"></script><script src="saisons.js"></script><script src="recherche.js"></script><script src="decors.js"></script><script src="extras.js"></script><script src="gazette.js"></script><script src="retouches.js"></script><script src="fiches.js"></script><script src="distribution.js"></script><script src="calage.js"></script><script src="youtube.js"></script><script src="progres.js"></script></body></html>#' out/assets/index.html
grep -q '<script src="progres.js"></script></body></html>' out/assets/index.html || { echo "scripts non chargés"; exit 1; }
sed -i 's/A\.save(/sauverMp3(/g;s#<script src="progres.js"></script></body></html>#<script src="progres.js"></script><script src="celebres.js"></script><script src="lame.js"></script><script src="mp3.js"></script></body></html>#' out/assets/index.html
python3 -c 'import os,json,base64;open("out/assets/prompt.js","w").write("const P="+json.dumps(os.environ["PROMPT"],ensure_ascii=False)+";const STYLE="+json.dumps(open("style.md",encoding="utf-8").read(),ensure_ascii=False)+";const DRIVE="+json.dumps(os.environ.get("DRIVE",""))+";const MUSIQUES="+json.dumps({f[8:-4]:base64.b64encode(open(f,"rb").read()).decode() for f in os.listdir(".") if f.startswith("musique-") and f.endswith(".mp3")})+";")'
echo "$BRANCH" > out/assets/branch.txt
sed "s/versionCode=\"[0-9]*\"/versionCode=\"$CODE\"/" AndroidManifest.xml > out/AndroidManifest.xml
J=/usr/lib/android-sdk/platforms/android-23/android.jar
sed -i 's#audio/wav#audio/mpeg#g' src/com/vyro/app/Main.java
javac --release 8 -cp $J -d out/obj src/com/vyro/app/*.java
D8=$(ls $ANDROID_HOME/build-tools/*/d8 | sort -V | tail -1)
"$D8" --release --min-api 24 --lib $J --output out $(find out/obj -name '*.class')
aapt package -f -M out/AndroidManifest.xml -S res -A out/assets -I $J -F out/u.apk
(cd out && aapt add u.apk classes.dex)
zipalign -f -p 4 out/u.apk out/al.apk
apksigner sign --ks "$KEY" --ks-pass pass:weshpark --out out/VYRO.apk out/al.apk
echo "$CODE" > out/version.txt
