set -e
: "${PROMPT:?secret PROMPT manquant}" "${KEY:?cle manquante}"
mkdir -p out/obj out/assets
cp index.html ayron.js montage.js titres.js episodes.js synchro.js compact.js outro.js tiktok.js persos.js bilan.js partage.js idees.js saisons.js recherche.js decors.js extras.js gazette.js retouches.js *.woff2 ayron.jpg out/assets/
[ -f south.jpg ] && cp south.jpg out/assets/
cp moteur/moule.bin moteur/moule.txt out/assets/
# moteur ONNX (bibliothèque officielle de Microsoft)
ORT=1.22.0
mkdir -p out/ort
curl -fsSL --retry 6 --retry-all-errors --retry-delay 30 -o out/ort.aar https://repo1.maven.org/maven2/com/microsoft/onnxruntime/onnxruntime-android/$ORT/onnxruntime-android-$ORT.aar
unzip -q -o out/ort.aar classes.jar "jni/arm64-v8a/*" "jni/armeabi-v7a/*" -d out/ort
mkdir -p out/lib && cp -r out/ort/jni/* out/lib/
sed -i 's/^const histoire=/let histoire=/;s/^const video=/let video=/;s#^</script></body></html>#</script><script src="ayron.js"></script><script src="montage.js"></script><script src="titres.js"></script><script src="episodes.js"></script><script src="synchro.js"></script><script src="compact.js"></script><script src="outro.js"></script><script src="tiktok.js"></script><script src="persos.js"></script><script src="bilan.js"></script><script src="partage.js"></script><script src="idees.js"></script><script src="saisons.js"></script><script src="recherche.js"></script><script src="decors.js"></script><script src="extras.js"></script><script src="gazette.js"></script><script src="retouches.js"></script></body></html>#' out/assets/index.html
python3 -c 'import os,json;open("out/assets/prompt.js","w").write("const P="+json.dumps(os.environ["PROMPT"],ensure_ascii=False)+";const STYLE="+json.dumps(open("style.md",encoding="utf-8").read(),ensure_ascii=False)+";const DRIVE="+json.dumps(os.environ.get("DRIVE",""))+";")'
echo "$BRANCH" > out/assets/branch.txt
sed "s/versionCode=\"[0-9]*\"/versionCode=\"$CODE\"/" AndroidManifest.xml > out/AndroidManifest.xml
J=/usr/lib/android-sdk/platforms/android-23/android.jar
javac --release 8 -cp $J:out/ort/classes.jar -d out/obj src/com/vyro/app/*.java
D8=$(ls $ANDROID_HOME/build-tools/*/d8 | sort -V | tail -1)
"$D8" --release --min-api 24 --lib $J --output out out/ort/classes.jar $(find out/obj -name '*.class')
aapt package -f -M out/AndroidManifest.xml -S res -A out/assets -I $J -F out/u.apk
(cd out && aapt add u.apk classes.dex lib/*/*.so)
zipalign -f -p 4 out/u.apk out/al.apk
apksigner sign --ks "$KEY" --ks-pass pass:weshpark --out out/VYRO.apk out/al.apk
echo "$CODE" > out/version.txt
