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

## Directorios regionales (v1.2)
- **Onda corta:** 128 frecuencias de referencia en la instalación inicial; la base de horarios mundial se añade con el importador CSV EiBi (no garantiza todas las emisiones activas).
- **AM Puerto Rico:** 69 estaciones licenciadas de acuerdo con [el listado basado en FCC del 5 diciembre 2026](https://hqshortwaveradio.com/am/stations/puerto-rico/). La lista no incluye servicios de baja potencia sin licencia de radiodifusión AM de esa base; licencia no implica que estén transmitiendo. Los nombres comerciales son orientativos.
- **Banda aérea:** 37 canales VHF publicados para los diez aeropuertos civiles de PR, servicio regional y guardia 121.500 (solo escucha), más 12 canales HF USB de New York Radio, CAR-A y CAR-B. Fuentes: [AirNav / FAA datos aeroportuarios](https://www.airnav.com/airports/pr?use=U), registros de aeropuertos y [FAA AIP GEN 3.4-19/20](https://www.faa.gov/Air_traffic/publications/media/AIP_Amd_3_dtd_8-7-25_FINAL.pdf#page=157). Solo para recepción recreativa, jamás navegación o transmisión.
- Entrada manual: MHz o kHz explícitos; números enteros de 520 a 1710 se interpretan como kHz. Rangos de la app: 520–1710 kHz, 1.8–30 MHz y 118–136.975 MHz. El FT-991A no cubre 225–400 MHz, no se habilita esa banda. Referencia [manual de Yaesu](https://www.yaesu.com/Files/4CB893D7-1018-01AF-FA97E9E9AD48B50C/FT-991A_OM_ENG_EH067M205_2111A-KS-1.pdf#page=150). En banda aérea VHF se admite AM / AM-N y las memorias HF CAR-A/B se precargan en USB.
- Las categorías, registros personales y favoritos existentes comparten la misma base y claves de configuración; no se borran en la actualización. El listado regional se incluye offline.

## Atajos de sintonía (v1.3)
- **Ctrl + Page Up**: siguiente estación. **Ctrl + Page Down**: estación anterior.
- Alternativas si el navegador intercepta los atajos de cambio de pestaña: **Ctrl + ↓** (siguiente) / **Ctrl + ↑** (anterior).
- Se recorre la sección filtrada, incluidas las favoritas y todas las páginas; al llegar a un extremo continúa por el contrario. Si no hay selección en los resultados, empieza en la primera o última fila de la página visible. Mientras se confirma una sintonía CAT no se acumulan comandos.
- Funcionan con la ventana de la aplicación enfocada, fuera de campos de edición y diálogos. También funcionan sin radio conectado, en vista previa.

## Militar HF (v1.4)
Sección de seis frecuencias HFGCS de referencia en USB, exclusivamente de escucha. Cuatro canales de voz según [Priyom](https://priyom.org/military-stations/united-states/hfgcs); 6739 y 13200 kHz son referencias adicionales de [UDXF](https://www.udxf.nl/USAF-HFGCS.pdf), esta última histórica y sin actividad confirmada. No hay monitor de actividad, horarios operativos ni información sobre conflictos. Favoritos, memorias personales y atajos funcionan igual que en las demás secciones.

## Boletines públicos de voz (v1.5)
Guardia Costera: ocho canales HF USB de NMG y NMN, con horarios UTC publicados por [NWS/USCG](https://www.weather.gov/marine/uscg_broadcasts). VOLMET: cuatro frecuencias USB de New York Radio según [FAA AIP GEN 3.5](https://www.faa.gov/air_traffic/publications/atpubs/aip_html/part1_gen_section_3.5.html). Solo escucha recreativa; los horarios pueden variar y no se confirma recepción en tiempo real. MARS no se incluye.

## Scan CAT pausado (v1.6)
S o F8 (o Start/Stop Scan) recorre las frecuencias y modos únicos del directorio filtrado, comenzando por la selección actual o primera fila de la página. 3 s predeterminado, 5/10 s opcionales, contados tras confirmar la sintonía. Repite el ciclo hasta detenerlo, sin utilizar el scanner interno ni umbral de señal. Un comando CAT en curso puede terminar al parar, pero no se inicia el siguiente. Cambio de sección/filtros, interacción de sintonía manual, desconexión o fallo CAT detiene Scan; Esc conserva su función habitual.

Desde v1.6.1, S alterna el escaneo sin pulsar Fn; al escribir en un campo, S conserva su función de texto. F8 sigue disponible.
