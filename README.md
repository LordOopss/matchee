# MatchTee 3D

Dos personas escriben sus gustos y la página arma dos camisetas en 3D que combinan. Es un sitio estático: sin backend, sin compilación y sin CDN.

## Publicar en GitHub Pages

1. Crea un repositorio público, por ejemplo `matchtee`.
2. Sube el contenido de esta carpeta a la raíz (incluye `.nojekyll`). Desde la web: Add file, Upload files, y arrastra todo.
3. En Settings, Pages: Source "Deploy from a branch", rama `main`, carpeta `/ (root)`.
4. En uno o dos minutos queda en `https://TU-USUARIO.github.io/matchtee/`.

## Probar en el computador

Abrir `index.html` con doble clic no funciona porque usa módulos de JavaScript. Levanta un servidor:

    python3 -m http.server 8080

y entra a `http://localhost:8080`. Pruebas del intérprete: `npm test` (Node 20 o superior).

## Estructura

    index.html          pantallas
    css/styles.css
    js/parser.js        palabras, sinónimos, errores de tipeo y negaciones
    js/fusion.js        reglas para mezclar los dos perfiles
    js/share.js         datos comprimidos en el hash del link
    js/shirt.js         geometría 3D
    js/textures.js      estampados en Canvas
    js/scene.js         cámara, luces, sombras y captura
    js/app.js           flujo de la interfaz
    vendor/             Three.js y lz-string
    fonts/
    tests/

## Privacidad

Las respuestas viajan comprimidas dentro del link, no cifradas. La página no se las muestra a la segunda persona, pero alguien con conocimientos técnicos podría descomprimirlas. No escriban nada privado.

## Agregar gustos

Las palabras están en `js/parser.js` (`COLORS`, `STYLES`, `FITS`, `FINISHES`). Un estilo nuevo necesita además su dibujo en `MOTIFS`, dentro de `js/textures.js`.
