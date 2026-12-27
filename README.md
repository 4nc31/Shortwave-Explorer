# WP4AI · Shortwave Explorer

Web/PWA receiver companion for the Yaesu FT-991A. Open **https://4nc31.github.io/Shortwave-Explorer/** in desktop Edge or Chrome.

## Uso
1. Conecta el FT-991A por USB. Cierra cualquier programa que tenga abierto CAT (WSJT-X, Nexus, MSHV, etc.).
2. En Windows identifica **Silicon Labs Dual CP210x Enhanced COM Port** (no Standard COM Port).
3. Pon el equipo en RX y VFO A. En la app, Configuración CAT: iguala la velocidad a menú 031 CAT RATE, usa menú 033 CAT RTS = DISABLE; comprueba que RTS/DTR no están configurados para activar PTT/PC KEYING. No modifiques ajustes sin verificar su efecto en otras aplicaciones. Guarda la configuración anterior si necesitas restaurarla después.
4. Confirma las condiciones RX en la app y pulsa **Conectar radio**. Selecciona Enhanced COM Port.
5. Pulsa una emisora o sintoniza manualmente. El indicador «CAT verificado» aparece solo tras leer frecuencia y modo. El medidor es la lectura bruta 0–255 del radio, no una escala calibrada de S-units.

La web no envía comandos para activar PTT, potencia o TX, y solicita RTS/DTR en falso tras abrir el puerto. No garantiza bloqueo físico de transmisión: el operador debe asegurarse de que el puerto y configuración no accionan PTT, especialmente al abrir/contraer la conexión USB. No se ha probado todavía con un FT-991A real.

## Directorio
- Selección inicial de frecuencias de referencia; pueden ser históricas, inactivas o compartidas por otras emisoras. Las que no tienen horario se muestran como tales. 
- Importa el CSV oficial de [EiBi](https://www.eibispace.de/) (Eike Bierwirth). Si la descarga automática es bloqueada por CORS, descarga el CSV y selecciónalo manualmente. Los datos EiBi no se redistribuyen en el repositorio.
- El filtro en horario UTC usa las horas, días y fechas reconocidos del CSV. No es una confirmación de que la emisora esté transmitiendo o de que llegue al QTH. Los horarios complejos no reconocidos no se marcan como activos.
- Las entradas importadas se sintonizan en AM por defecto. Si es una estación de utilidad o DRM, selecciona el modo correspondiente manualmente; la app no demodula DRM.
- Favoritos y emisoras personales se guardan en localStorage, el catálogo EiBi en IndexedDB. Exporta y restaura tus favoritos y registros personales desde el pie de página. El CSV debe importarse de nuevo en cada navegador. 
- La web se puede instalar como PWA y guardar para uso offline. No requiere servidor local, cuenta ni API key. Las comunicaciones CAT nunca salen del USB del navegador. El audio procede del equipo de radio.

## Desarrollo
No hay dependencias ni compilación. GitHub Pages sirve los archivos estáticos desde la raíz de main. Para probar funciones puras:
```sh
node --test core.test.mjs
```

Fuente de comandos: [Yaesu FT-991A CAT Operation Reference Manual](https://www.yaesu.com/FileLibraryF/4CB893D7-1018-01AF-FA97E9E9AD48B50C/FT-991A_CAT_OM_ENG_1711-D.pdf). El usuario autoriza el acceso al puerto serie mediante Web Serial de Chromium.

## Instalar como PWA (v1.1)
Abre la URL en Edge o Chrome de escritorio y pulsa **Instalar app** en la esquina superior derecha. Si el navegador no ofrece el aviso automático, usa su menú de instalación de aplicaciones web. Puedes anclar el acceso a Inicio, la barra de tareas o el escritorio. La PWA usa el mismo origen y perfil de navegador, por lo que conserva los favoritos, emisoras, catálogo EiBi y permisos de puerto ya guardados. No borres los datos del sitio si quieres conservarlos. El modo offline requiere una primera carga completa.
