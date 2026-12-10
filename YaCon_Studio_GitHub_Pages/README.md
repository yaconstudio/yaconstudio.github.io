# YaCon Studio para GitHub Pages

Esta exportación parte de la versión alojada 4 de YaCon Studio. Incluye las ocho páginas, el diseño morado, las ilustraciones hechas con HTML y CSS y los logos YC en SVG y PNG dentro de `docs/assets/`. La versión redonda es el icono del navegador.

## Publicar en yaconstudio.github.io

1. En GitHub, entra con el usuario **yaconstudio** o selecciona la organización **yaconstudio** como propietaria del repositorio.
2. Crea un repositorio público llamado **yaconstudio.github.io**.
3. Descomprime el ZIP. Sube la carpeta **docs** completa a la rama **main**. Verifica que en el repositorio aparezca **docs/index.html** y **docs/.nojekyll**.
4. En **Settings → Pages**, selecciona **Deploy from a branch**. Elige **main** y **/docs**, y pulsa **Save**.
5. Cuando termine el despliegue que aparece en **Actions**, abre [yaconstudio.github.io](https://yaconstudio.github.io/).

Si el usuario u organización tiene otro nombre, la dirección con el subdominio de GitHub se forma a partir de ese nombre. El ZIP está listo para subir como archivos estáticos, sin un paso de compilación.

[Guía oficial de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Probar en tu computadora

Si tienes Python, abre una terminal donde descomprimiste el ZIP, ejecuta `python -m http.server 8000 --directory docs` y visita [localhost:8000](http://localhost:8000/).

## Foro y descargas

- El foro adaptado permite crear temas, responder y elegir categorías. En GitHub Pages, esos datos permanecen en el navegador de cada visitante. Para compartir mensajes entre visitantes se necesita un servicio con almacenamiento. 
- **fuente-original/** conserva el código del sitio alojado y las migraciones de la base de datos del foro compartido. Es una copia de referencia que puedes mantener en tu computadora. El paquete no contiene publicaciones privadas, archivos de sesión ni credenciales.
- Los productos conservan el estado de descarga de la versión alojada. Los enlaces oficiales se agregan en `docs/productos.js` y la campaña de patrocinio se configura en `docs/patrocinio.js`.
