PARA VALE — instrucciones
==========================

ESTRUCTURA
----------
index.html
style.css
script.js
assets/            (carpeta para el audio)
README.txt         (este archivo)


1) CÓMO COLOCAR LA CANCIÓN
---------------------------
1. Consigue el archivo de audio de "Loco (Tu forma de ser)" de Los Auténticos
   Decadentes en formato .mp3.
2. Cambia el nombre del archivo a:  song.mp3
3. Colócalo dentro de la carpeta:   assets/song.mp3

Si prefieres otro nombre de archivo o ruta, abre script.js y edita esta línea
(cerca del inicio del archivo, en el bloque de configuración):

    const SONG_SRC = "assets/song.mp3";

Si el archivo no existe o no carga, la página lo maneja sola: se ve el
mensaje discreto "No se pudo cargar la canción." y el resto de la carta
sigue funcionando con normalidad.


2) LAS FOTOS DE LA CARTA (Cara A y Cara B)
--------------------------------------------
Ya están colocadas en:

    assets/carta-cara-a.jpg   -> Cara A
    assets/carta-cara-b.jpg   -> Cara B

La página muestra tu letra real (la foto tal cual), no un texto transcrito.
Si en algún momento quieres cambiar las fotos por otras, solo reemplaza esos
dos archivos manteniendo el mismo nombre, o edita estas líneas al inicio de
script.js con la ruta que prefieras:

    const LETTER_PAGE_A_IMAGE = "assets/carta-cara-a.jpg";
    const LETTER_PAGE_B_IMAGE = "assets/carta-cara-b.jpg";


3) CÓMO ABRIR EL PROYECTO
--------------------------
Simplemente abre index.html con doble clic en tu navegador (Chrome, Safari,
Firefox, etc.). No necesita servidor ni instalación.

Nota: algunos navegadores restringen la carga de archivos de audio locales
al abrir el HTML directamente con doble clic (file://). Si la canción no
suena por eso, sirve la carpeta con un servidor local simple, por ejemplo,
con Python instalado:

    cd valeska-carta
    python3 -m http.server 8000

y abre http://localhost:8000 en el navegador.


4) OTRAS VARIABLES EDITABLES (script.js)
------------------------------------------
    const ENVELOPE_TITLE = "Para Vale";       -> texto del sobre
    const SONG_TITLE = "Loco (Tu forma de ser)";
    const SONG_ARTIST = "Los Auténticos Decadentes";
    const SONG_LOOP = false;                   -> true si quieres que se repita sola


5) COMPROBACIONES YA HECHAS
-----------------------------
- Sintaxis de script.js verificada (sin errores).
- Llaves de style.css balanceadas.
- Etiquetas <div> de index.html balanceadas.
- El giro del sobre, la apertura de la solapa, la salida de la carta y el
  giro Cara A/Cara B usan transformaciones 3D reales (perspective +
  preserve-3d + backface-visibility), no crossfades simulados.
- La carta termina fijada y centrada en la pantalla mediante una técnica de
  animación FLIP (se calcula su posición real antes de moverla al <body> y
  se anima suavemente hasta el centro), evitando que quede mal ubicada por
  el sistema de coordenadas del sobre.
- No hay scroll horizontal (overflow-x: hidden en html/body).
- El reproductor se reposiciona en móvil (ancho completo abajo) para no
  tapar la carta.
- Un doble clic/toque no rompe el estado: el sobre y el giro de la carta
  usan banderas internas (envelopeBusy / letterBusy) que bloquean
  interacciones simultáneas.
- Se respeta prefers-reduced-motion.

Lo único que no se puede probar desde aquí es la reproducción real del
audio y el renderizado visual final en un navegador de verdad — te
recomiendo abrir la página tú mismo y revisar en tu celular antes de
enviarla, especialmente el giro del sobre y el swipe de la carta.
