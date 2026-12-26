set -e
: "${PROMPT:?secret PROMPT manquant}" "${KEY:?cle manquante}"
mkdir -p out/obj out/assets
cp index.html logo.png ayron.js ayron.jpg out/assets/
[ -f south.jpg ] && cp south.jpg out/assets/
sed -i 's/^const histoire=/let histoire=/;s/^const video=/let video=/;s#^</script></body></html>#</script><script src="ayron.js"></script></body></html>#' out/assets/index.html
python3 -c 'import os,json;open("out/assets/prompt.js","w").write("const P="+json.dumps(os.environ["PROMPT"],ensure_ascii=False)+";")'
echo "$BRANCH" > out/assets/branch.txt
sed "s/versionCode=\"[0-9]*\"/versionCode=\"$CODE\"/" AndroidManifest.xml > out/AndroidManifest.xml
J=/usr/lib/android-sdk/platforms/android-23/android.jar
javac --release 8 -cp $J -d out/obj src/com/vyro/app/Main.java
dalvik-exchange --dex --min-sdk-version=24 --output=out/classes.dex out/obj
aapt package -f -M out/AndroidManifest.xml -S res -A out/assets -I $J -F out/u.apk
(cd out && aapt add u.apk classes.dex)
zipalign -f -p 4 out/u.apk out/al.apk
apksigner sign --ks "$KEY" --ks-pass pass:weshpark --out out/VYRO.apk out/al.apk
echo "$CODE" > out/version.txt
