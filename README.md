# VYRO

Chaque push construit une APK : Releases, `apk-<branche>`.
Secrets Actions : `KEYSTORE` (base64) et `PROMPT`.

## Créer avec Wan sur son PC

Automatique (Windows, carte NVIDIA) : lancer `pc/VYRO-Wan.bat`. Les étapes ci-dessous servent à le faire à la main.

1. Installer ComfyUI sur le PC : https://www.comfy.org/download
2. Télécharger les trois modèles et les placer dans les dossiers indiqués :
   - `models/diffusion_models/` : https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/blob/main/split_files/diffusion_models/wan2.2_ti2v_5B_fp16.safetensors
   - `models/vae/` : https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/blob/main/split_files/vae/wan2.2_vae.safetensors
   - `models/text_encoders/` : https://huggingface.co/Comfy-Org/Wan_2.1_ComfyUI_repackaged/blob/main/split_files/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors
3. Lancer ComfyUI avec les options `--listen --enable-cors-header "*"` et autoriser le pare-feu sur le réseau privé.
   - Version portable : ajouter ces options à la ligne de `run_nvidia_gpu.bat`.
   - Application de bureau : dans les réglages du serveur, écouter sur `0.0.0.0`, activer l'en-tête CORS `*`, et noter le port (ajouter `:port` à l'adresse dans VYRO).
4. Dans VYRO, étape Vidéo : saisir l'adresse IPv4 du PC (commande `ipconfig`), puis « Tester la connexion ».

À utiliser uniquement sur le Wi-Fi de la maison, et fermer ComfyUI ensuite : ces options le rendent accessible au réseau.
Les clips sont enregistrés sur le PC dans `ComfyUI/output/vyro/`.
