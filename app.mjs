import {toHz,mhz,tuneCommands,modeNames,bandFor,bands,validTime,onAir,parseEiBi,season,isSafeCommand,stationKey,frequencyType,validTune,sectionFor,validSection,stationBand,stationFrequency,stationStepIndex,stationHotkeyDirection,scanHotkey,buildScanPlan,createDwellScanner} from "./core.mjs?v=1.6.1";
import {seeds} from "./seed.mjs";
import {prAM,airband,militaryHF,coastGuard,volmet} from "./regional.mjs?v=1.5.0";
const $=id=>document.getElementById(id);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const storeKey="wp4ai.sw.v1";
let personal=[],favorites=new Set(),catalog=[],catalogInfo="",baud="38400";
try{const saved=JSON.parse(localStorage.getItem(storeKey)||"{}");personal=Array.isArray(saved.personal)?saved.personal.filter(validStation):[];favorites=new Set(Array.isArray(saved.favorites)?saved.favorites:[]);baud=["4800","9600","19200","38400"].includes(saved.baud)?saved.baud:"38400";}catch{}
function save(){try{localStorage.setItem(storeKey,JSON.stringify({personal,favorites:[...favorites],baud}));return true;}catch{notice("No se pudieron guardar todos los cambios en este navegador. Exporta un respaldo.");return false;}}
function validStation(s){return s&&typeof s.id==="string"&&typeof s.name==="string"&&s.name.trim().length>0&&validTune(s.hz,s.mode);}
const countries={PRI:"Puerto Rico",USA:"Estados Unidos",CUB:"Cuba",CAN:"Canadá",E:"España",G:"Reino Unido",ROU:"Rumanía",CVA:"Vaticano",TWN:"Taiwán",J:"Japón",KOR:"Corea del Sur",TUR:"Turquía",VTN:"Vietnam",IND:"India",NZL:"Nueva Zelanda",B:"Brasil",MEX:"México",CHN:"China",D:"Alemania",F:"Francia",RUS:"Rusia",AUS:"Australia",THA:"Tailandia",PHL:"Filipinas",VNM:"Vietnam",IRN:"Irán",ARG:"Argentina",CLN:"Sri Lanka",GRC:"Grecia",KWT:"Kuwait",OMA:"Omán",SAU:"Arabia Saudita",TJK:"Tayikistán",UZB:"Uzbekistán",UKR:"Ucrania",A:"Austria",SUI:"Suiza",PRT:"Portugal",POL:"Polonia",CZE:"Chequia",EGY:"Egipto",DZA:"Argelia",MAR:"Marruecos",ZAF:"Sudáfrica",MDG:"Madagascar",TUN:"Túnez",MLI:"Malí"};
const langs={S:"Español",E:"Inglés",P:"Portugués",F:"Francés",G:"Alemán",R:"Ruso",C:"Chino",J:"Japonés",K:"Coreano",A:"Árabe",I:"Italiano",V:"Vietnamita",H:"Hindi",T:"Turco"};
const countryLabel=v=>countries[v]||v||"Sin país";
const langLabel=v=>langs[v]||v||"Sin idioma";
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
let current=seeds.find(s=>s.name==="Radio Martí"&&s.hz===7355000),currentTab="all",currentSection="sw",page=0,perPage=40,editing=null,actualHz=null,actualMode=null,busy=false,cat=null,poll=null,connecting=false,tuning=false;
const opt=(value,label)=>{const o=document.createElement("option");o.value=value;o.textContent=label;return o;};
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function notice(s){$("notice").textContent=s;}
function status(s,kind=""){$("status").textContent=s;$("lamp").className=kind;}
function clock(){const now=new Date();$("clock").textContent=now.toISOString().slice(11,16)+" UTC";}clock();setInterval(clock,1000);
function list(){const merged=[],seen=new Set();for(const s of [...personal,...catalog,...seeds,...prAM,...airband,...militaryHF,...coastGuard,...volmet]){const key=s.source==="eibi"?s.id:sectionFor(s)+"|"+stationKey(s);if(!seen.has(key)){seen.add(key);merged.push(s);}}return merged;}
function setOptions(id,values,defaultText){const select=$(id),previous=select.value;select.replaceChildren(opt("",defaultText));for(const v of values)select.append(opt(v,v));if(values.includes(previous))select.value=previous;}
function sectionList(){const all=list().filter(s=>sectionFor(s)===currentSection);return currentSection==="pr"?all.sort((a,b)=>a.hz-b.hz||a.name.localeCompare(b.name)):all;}
function regionLabel(s){return currentSection==="sw"?countryLabel(s.country):(s.city||countryLabel(s.country));}
function updateTabButtons(){for(const item of document.querySelectorAll("[data-tab]")){const active=item.dataset.tab===currentTab;item.classList.toggle("active",active);item.setAttribute("aria-pressed",String(active));item.hidden=item.dataset.tab==="air"&&currentSection!=="sw";}}
function refreshFilters(){const all=sectionList(),world=currentSection==="sw",local=currentSection==="pr",military=currentSection==="mil",coast=currentSection==="coast",weather=currentSection==="volmet";
 const title=world?"Onda corta mundial":local?"Emisoras AM Puerto Rico":military?"Comunicaciones militares HF":coast?"Guardia Costera · avisos marítimos":weather?"VOLMET · meteorología aeronáutica":"Banda aérea";
 $("directoryTitle").textContent=title;$("directoryEyebrow").textContent=world?"DIRECTORIO SW":local?"520–1710 kHz · AM":(military||coast||weather)?"HF · USB":"VHF AM · HF USB";
 $("sourceInfo").textContent=world?(catalog.length?catalog.length.toLocaleString("es")+" registros EiBi · "+catalogInfo:seeds.length+" frecuencias de referencia · importa EiBi para ampliar el catálogo"):local?prAM.length+" estaciones licenciadas · FCC, 5 dic. 2026 · actividad no verificada":military?militaryHF.length+" frecuencias de referencia HFGCS · solo recepción · actividad no confirmada":coast?coastGuard.length+" frecuencias de boletines públicos (NWS/USCG) · horarios UTC":weather?volmet.length+" frecuencias de meteorología aérea (FAA) · solo recepción":airband.length+" canales de escucha · aeropuertos de PR y redes HF Caribe · solo recepción";
 $("importBtn").hidden=!world;$("directoryFilters").classList.toggle("world",world);$("language").hidden=!world;
 $("search").placeholder=world?"Buscar nombre, país o MHz…":local?"Buscar indicativo, municipio o kHz…":(military||coast||weather)?"Buscar red, servicio o MHz…":"Buscar aeropuerto, servicio o MHz…";
 $("country").setAttribute("aria-label",world?"País":local?"Municipio":military?"Red":(coast||weather)?"Estación":"Aeropuerto o red");
 setOptions("country",[...new Set(all.map(regionLabel))].sort((a,b)=>a.localeCompare(b,"es")),world?"Todos los países":local?"Todos los municipios":military?"Todas las redes":(coast||weather)?"Todas las estaciones":"Todos los aeropuertos y redes");
 setOptions("language",[...new Set(all.map(x=>langLabel(x.lang)))].sort((a,b)=>a.localeCompare(b,"es")),"Todos los idiomas");
 setOptions("band",world?[...bands.map(b=>b[0]),"Fuera de banda SW"]:[...new Set(all.map(stationBand))],"Todas las bandas");
 $("stationColumn").textContent=world?"Emisora / país":local?"Emisora / municipio":military?"Red / servicio":(coast||weather)?"Estación / servicio":"Aeropuerto / servicio";
 $("frequencyColumn").textContent=local?"kHz":"MHz";$("scheduleColumn").textContent=world?"Horario UTC":local?"Licencia":"Servicio";
 updateTabButtons();render();}
function selectSection(section){stopScan();currentSection=section;currentTab="all";page=0;$("search").value="";for(const id of ["country","language","band"])$(id).value="";for(const b of document.querySelectorAll("[data-category]")){const active=b.dataset.category===section;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));}refreshFilters();}
function fav(s){return favorites.has(stationKey(s));}
function favorite(s){stopScan();const key=stationKey(s);if(favorites.has(key))favorites.delete(key);else favorites.add(key);save();render();}
function matchQuery(s,q){return norm([s.name,s.callsign,s.city,s.airport,s.service,s.country,countryLabel(s.country),s.lang,langLabel(s.lang),mhz(s.hz),s.hz/1000,stationBand(s),s.notes,s.target,s.site].join(" ")).includes(q);}
function filtered(){const q=norm($("search").value.trim().replace(",",".")),c=$("country").value,l=$("language").value,b=$("band").value,now=new Date();return sectionList().filter(s=>(!q||matchQuery(s,q))&&(!c||c===regionLabel(s))&&(currentSection!=="sw"||!l||l===langLabel(s.lang))&&(!b||b===stationBand(s))&&(currentTab!=="fav"||fav(s))&&(currentTab!=="personal"||s.source==="personal")&&(currentTab!=="air"||onAir(s,now)===true));}
function button(text,cls,title,fn){const b=el("button",cls,text);b.type="button";b.title=title;b.setAttribute("aria-label",title);b.addEventListener("click",e=>{e.stopPropagation();fn();});return b;}
function render(){
 const results=filtered();const totalPages=Math.max(1,Math.ceil(results.length/perPage));page=Math.min(page,totalPages-1);
 $("count").textContent=results.length.toLocaleString("es")+" registros";$("pageLabel").textContent=(page+1)+" / "+totalPages;$("prevPage").disabled=page===0;$("nextPage").disabled=page>=totalPages-1;
 const tbody=$("stations");tbody.replaceChildren();if(!results.length){const tr=el("tr"),td=el("td","muted","No hay frecuencias para estos filtros.");td.colSpan=5;tr.append(td);tbody.append(tr);return;}
 const now=new Date();
 for(const s of results.slice(page*perPage,(page+1)*perPage)){
  const tr=el("tr","station-row"+(current?.id===s.id?" selected":""));tr.addEventListener("click",()=>tune(s));const name=el("td");const source=s.source==="personal"?"Personal":s.source==="eibi"?"EiBi":s.source==="pr-am"?"FCC":(s.source==="airband"||s.source==="volmet")?"FAA":s.source==="coast"?"NWS / USCG":"Referencia";
  name.append(el("div","station-name",s.name),el("div","station-details",regionLabel(s)+(s.airport?" · "+s.airport:"")+(s.lang&&currentSection==="sw"?" · "+langLabel(s.lang):"")+" · "+source));
  const frequency=el("td"),unit=currentSection==="pr"?"kHz":"MHz";frequency.append(button(stationFrequency(s),"frequency-btn","Sintonizar "+s.name+" "+stationFrequency(s)+" "+unit,()=>tune(s)));const band=el("td","small-pill",stationBand(s)+" · "+s.mode);
  const air=onAir(s,now);const timeLabel=currentSection==="sw"?(s.time||"Sin horario"):currentSection==="pr"?(s.dayOnly?"Diurna":s.source==="pr-am"?"Licenciada":s.time||"Personal"):(s.service||s.time||"Solo escucha");const time=el("td","small-pill"+(currentSection==="sw"&&air===true?" onair":""),timeLabel);
  if((currentSection==="coast"||currentSection==="volmet")&&s.schedule)time.append(el("div","station-details",s.schedule));
  if(currentSection==="sw"&&s.time)time.append(el("div","station-details",air===true?"● En horario":air===false?"Fuera de horario":"Horario no confirmado"));
  const actions=el("td"),row=el("div","row-actions");row.append(button(fav(s)?"★":"☆","icon-btn"+(fav(s)?" starred":""),(fav(s)?"Quitar":"Añadir")+" favorito: "+s.name,()=>favorite(s)),button(s.source==="personal"?"✎":"＋","icon-btn",s.source==="personal"?"Editar "+s.name:"Guardar copia personal de "+s.name,()=>openStation(s)));actions.append(row);tr.append(name,frequency,band,time,actions);tbody.append(tr);
 }
}
function display(s,hz=s?.hz,mode=s?.mode,label="Vista previa · sin radio"){$("frequency").textContent=hz?mhz(hz):"—";$("modeDisplay").textContent=mode||"—";$("bandDisplay").textContent=hz?(s?stationBand(s):bandFor(hz)):"—";$("stationDisplay").textContent=s?.name||"VFO A";$("verification").textContent=label;if(hz)$("manualFreq").value=mhz(hz);if(["AM","AM-N","USB","LSB"].includes(mode))$("manualMode").value=mode;}
display(current);refreshFilters();for(const button of document.querySelectorAll("[data-category]"))button.addEventListener("click",()=>selectSection(button.dataset.category));
$("search").addEventListener("input",()=>{stopScan();page=0;render();});for(const id of ["country","language","band"])$(id).addEventListener("change",()=>{stopScan();page=0;render();});for(const b of document.querySelectorAll("[data-tab]"))b.addEventListener("click",()=>{stopScan();currentTab=b.dataset.tab;page=0;updateTabButtons();render();});
$("prevPage").onclick=()=>{stopScan();page--;render();};$("nextPage").onclick=()=>{stopScan();page++;render();};setInterval(()=>{if(currentTab==="air"||catalog.length)render();},60000);
for(const b of document.querySelectorAll("[data-close]"))b.addEventListener("click",()=>$(b.dataset.close).close());
$("settings").onclick=()=>{stopScan();$("baud").value=baud;$("catDialog").showModal();};
$("catDialog").addEventListener("close",()=>{if($("catDialog").returnValue==="save"){baud=$("baud").value;save();notice("Configuración guardada: "+baud+" baudios.");}});
$("help").onclick=()=>{stopScan();$("helpDialog").showModal();};
function openStation(s=null){stopScan();editing=s?.source==="personal"?s.id:null;$("formTitle").textContent=editing?"Editar emisora":s?"Guardar copia personal":"Añadir emisora";$("name").value=s?.name||"";$("freq").value=s?mhz(s.hz):"";$("mode").value=s?.mode||(["mil","coast","volmet"].includes(currentSection)?"USB":"AM");$("formSection").value=s?sectionFor(s):currentSection;$("formCity").value=s?.city||"";$("formCountry").value=s?.country||(["mil","coast","volmet"].includes(currentSection)?"USA":currentSection==="sw"?"":"PRI");$("formLang").value=s?.lang||"";$("time").value=s?.time||"";$("days").value=s?.days||"";$("notes").value=s?.notes||"";$("deleteStation").hidden=!editing;$("stationDialog").showModal();}
$("addBtn").onclick=()=>openStation();
$("stationForm").addEventListener("submit",e=>{e.preventDefault();try{const hz=toHz($("freq").value);const name=$("name").value.trim(),time=$("time").value.trim();if(!name)throw Error("Escribe el nombre de la emisora.");if(time&&!validTime(time))throw Error("El horario debe estar en formato HHMM-HHMM UTC.");const category=$("formSection").value,mode=$("mode").value;if(!validSection(hz,category))throw Error("La frecuencia no corresponde a la sección seleccionada.");if(!validTune(hz,mode))throw Error("La banda aérea VHF requiere AM o AM-N.");const st={id:editing||"personal:"+crypto.randomUUID(),name,hz,mode,category,city:$("formCity").value.trim(),country:$("formCountry").value.trim(),lang:$("formLang").value.trim(),time,days:$("days").value.trim(),notes:$("notes").value.trim(),source:"personal"};personal=personal.filter(s=>s.id!==st.id);personal.unshift(st);save();$("stationDialog").close();if(currentSection!==category)selectSection(category);else{page=0;refreshFilters();}notice("Emisora guardada: "+name+" · "+mhz(hz)+" MHz.");}catch(e){alert(e.message);}});
$("deleteStation").onclick=()=>{if(editing&&confirm("¿Eliminar esta emisora personal?")){personal=personal.filter(s=>s.id!==editing);save();$("stationDialog").close();page=0;refreshFilters();}};
function dbOpen(){return new Promise((resolve,reject)=>{const r=indexedDB.open("wp4ai-shortwave",1);r.onupgradeneeded=()=>{r.result.createObjectStore("catalog");};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function readCatalog(){const db=await dbOpen();try{return await new Promise((resolve,reject)=>{const r=db.transaction("catalog","readonly").objectStore("catalog").get("current");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}finally{db.close();}}
async function writeCatalog(value){const db=await dbOpen();try{await new Promise((resolve,reject)=>{const t=db.transaction("catalog","readwrite");t.objectStore("catalog").put(value,"current");t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});}finally{db.close();}}
readCatalog().then(v=>{if(v&&Array.isArray(v.entries)){catalog=v.entries.filter(validStation);catalogInfo=v.info||"CSV importado";refreshFilters();}}).catch(()=>{});
const importStatus=s=>$("importStatus").textContent=s;
const decode=b=>{const t=new TextDecoder("utf-8").decode(b);return t.includes("\uFFFD")?new TextDecoder("windows-1252").decode(b):t;};
async function loadEiBi(buffer,name){if(buffer.byteLength>20000000)throw Error("El archivo es demasiado grande.");const data=parseEiBi(decode(buffer));if(!data.length)throw Error("No encontré registros válidos. Elige el archivo sked-*.csv separado por punto y coma de EiBi.");const info=name+" · "+new Date().toISOString().slice(0,10);let persisted=true;try{await writeCatalog({entries:data,info});}catch{persisted=false;}catalog=data;catalogInfo=info;page=0;refreshFilters();importStatus(data.length.toLocaleString("es")+" registros importados."+(persisted?" Guardados localmente.":" No se pudo guardar el catálogo; se perderá al recargar."));notice("Directorio mundial actualizado: "+data.length.toLocaleString("es")+" registros.");}
$("importBtn").onclick=()=>{stopScan();importStatus("");$("importDialog").showModal();};
$("eibiLink").href="https://www.eibispace.de/";
$("autoImport").onclick=async()=>{const button=$("autoImport");button.disabled=true;importStatus("Buscando la temporada "+season().toUpperCase()+" en EiBi…");try{const code=season(),response=await fetch("https://www.eibispace.de/dx/sked-"+code+".csv",{mode:"cors",signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error("No se pudo descargar el archivo.");await loadEiBi(await response.arrayBuffer(),"EiBi "+code.toUpperCase());}catch{importStatus("La descarga directa no está disponible. Abre EiBi, descarga el CSV de la temporada y selecciónalo abajo.");}finally{button.disabled=false;}};
$("csvFile").onchange=async()=>{const file=$("csvFile").files[0];if(!file)return;importStatus("Importando…");try{if(file.size>20000000)throw Error("Archivo demasiado grande.");await loadEiBi(await file.arrayBuffer(),file.name);}catch(e){importStatus(e.message);}finally{$("csvFile").value="";}};
$("backup").onclick=()=>{const blob=new Blob([JSON.stringify({format:"wp4ai-shortwave-v1",personal,favorites:[...favorites]},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="wp4ai-shortwave-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$("restore").onclick=()=>{stopScan();$("backupFile").click();};$("backupFile").onchange=async()=>{const file=$("backupFile").files[0];if(!file)return;try{if(file.size>10000000)throw Error("Archivo demasiado grande.");const data=JSON.parse(await file.text());if(data.format!=="wp4ai-shortwave-v1"||!Array.isArray(data.personal)||!Array.isArray(data.favorites))throw Error("Respaldo inválido.");const byId=new Map(personal.map(s=>[s.id,s]));for(const s of data.personal.filter(validStation))byId.set(s.id,{...s,source:"personal"});personal=[...byId.values()];for(const key of data.favorites.filter(k=>typeof k==="string"))favorites.add(key);save();refreshFilters();notice("Respaldo combinado con tus datos locales.");}catch(e){notice(e.message);}finally{$("backupFile").value="";}};

class CAT {
 constructor(port){this.port=port;this.reader=null;this.writer=null;this.pending=null;this.closing=false;this.loop=null;this.queue=Promise.resolve();this.buf="";}
 async open(rate){await this.port.open({baudRate:Number(rate),dataBits:8,stopBits:1,parity:"none",flowControl:"none"});try{await this.port.setSignals({dataTerminalReady:false,requestToSend:false});this.writer=this.port.writable.getWriter();this.reader=this.port.readable.getReader();this.loop=this.read();}catch(e){await this.close();throw e;}}
 async read(){try{const decoder=new TextDecoder();while(!this.closing){const {value,done}=await this.reader.read();if(done)break;if(!value)continue;this.buf+=decoder.decode(value,{stream:true});if(this.buf.length>4096)this.buf=this.buf.slice(-4096);let pos;while((pos=this.buf.indexOf(";"))!==-1){const msg=this.buf.slice(0,pos).trim()+";";this.buf=this.buf.slice(pos+1);if(this.pending?.re.test(msg)){const p=this.pending;this.pending=null;clearTimeout(p.timer);p.resolve(msg);}}}}catch(e){if(!this.closing)this.fail(e);}finally{if(!this.closing)this.fail(Error("Conexión serie terminada."));}}
 fail(e){if(this.pending){const p=this.pending;this.pending=null;clearTimeout(p.timer);p.reject(e);}if(cat===this&&!this.closing)void disconnect("Se perdió la conexión CAT.");}
 async send(command){if(this.closing||!this.writer||!isSafeCommand(command))throw Error("Comando CAT no autorizado o puerto cerrado.");await this.writer.write(new TextEncoder().encode(command));}
 async query(command,re){if(this.pending)throw Error("CAT ocupado.");const response=new Promise((resolve,reject)=>{const timer=setTimeout(()=>{this.pending=null;reject(Error("Sin respuesta CAT. Comprueba puerto y velocidad."));},1500);this.pending={re,resolve,reject,timer};});response.catch(()=>{});try{await this.send(command);}catch(e){if(this.pending){clearTimeout(this.pending.timer);this.pending.reject(e);this.pending=null;}throw e;}return response;}
 enqueue(fn){const work=this.queue.catch(()=>{}).then(()=>{if(this.closing)throw Error("Puerto desconectado.");return fn();});this.queue=work.catch(()=>{});return work;}
 async frequency(){const a=await this.query("FA;",/^FA\d{9};$/);return Number(a.slice(2,-1));}
 async mode(){const a=await this.query("MD0;",/^MD0[1-9A-E];$/);return modeNames[a[3]]||a[3];}
 async signal(){const a=await this.query("SM0;",/^SM0\d{3};$/);return Number(a.slice(3,-1));}
 async close(){if(this.closing)return;this.closing=true;if(this.pending){clearTimeout(this.pending.timer);this.pending.reject(Error("Puerto cerrado."));this.pending=null;}try{await this.reader?.cancel();}catch{}try{await this.loop;}catch{}try{this.reader?.releaseLock();}catch{}try{this.writer?.releaseLock();}catch{}try{await this.port.close();}catch{}}
}
function meter(value=null){$("meter").value=value??0;$("meterValue").textContent=value===null?"—":value+" / 255";}
function showActual(hz,mode){actualHz=hz;actualMode=mode;if(current&&current.hz===hz&&current.mode===mode)display(current,hz,mode,"CAT verificado");else{stopScan("Scan detenido: cambio de frecuencia en el radio.");current=null;display(null,hz,mode,"Lectura del radio");render();}}
async function disconnect(message="Radio desconectado."){stopScan("Scan detenido: CAT desconectado.");if(poll){clearInterval(poll);poll=null;}const previous=cat;cat=null;busy=false;connecting=false;tuning=false;$("connect").disabled=false;$("connect").textContent="Conectar radio";$("settings").disabled=false;status("CAT desconectado");meter();actualHz=null;actualMode=null;$("verification").textContent="Vista previa · sin radio";if(previous)await previous.close();notice(message);}
async function connect(){
 stopScan();if(cat){await disconnect();return;}
 if(connecting)return;
 if(!("serial" in navigator)){notice("Web Serial no está disponible. Abre la app en Edge o Chrome de escritorio por HTTPS.");return;}
 if(!$("safe").checked){$("baud").value=baud;$("catDialog").showModal();notice("Confirma el puerto Enhanced y las condiciones de RX en Configuración CAT antes de conectar.");return;}
 connecting=true;$("connect").disabled=true;status("Conectando…","busy");let port;
 try{port=await navigator.serial.requestPort();const next=new CAT(port);cat=next;await next.open(baud);const hz=await next.frequency();const mode=await next.mode();if(cat!==next)throw Error("Conexión cancelada.");showActual(hz,mode);status("CAT conectado","on");$("connect").textContent="Desconectar radio";$("connect").disabled=false;$("settings").disabled=true;notice("Conectado a "+baud+" baudios. Selecciona una emisora.");connecting=false;poll=setInterval(()=>pollRadio(),1800);void pollRadio();}
 catch(e){await disconnect(e.name==="NotFoundError"?"No se seleccionó ningún puerto.":"No fue posible conectar: "+e.message);}
}
let failures=0;
async function pollRadio(){const device=cat;if(!device||busy||connecting)return;busy=true;try{const [hz,mode,signal]=await device.enqueue(async()=>[await device.frequency(),await device.mode(),await device.signal()]);if(cat!==device)return;failures=0;if(tuning)return;if(hz!==actualHz||mode!==actualMode)showActual(hz,mode);meter(Math.max(0,Math.min(255,signal)));}catch(e){if(cat===device){failures++;meter();if(failures>=3)await disconnect("CAT sin respuesta. Comprueba el cable y el puerto.");}}finally{if(cat===device&&!tuning)busy=false;}}
$("connect").onclick=connect;
if("serial" in navigator)navigator.serial.addEventListener("disconnect",e=>{if(cat&&(e.target===cat.port||e.port===cat.port))void disconnect("Se desconectó el puerto USB.");});
async function tune(s,fromScan=false){
 if(!fromScan)stopScan();if(connecting)return false;const device=cat;if(!device){current=s;display(s);render();notice("Vista previa: "+s.name+" · "+mhz(s.hz)+" MHz. Conecta el radio para sintonizar.");return true;}
 if(tuning)return false;tuning=true;
 current=s;display(s,s.hz,s.mode,"Sintonizando…");render();busy=true;
 try{const result=await device.enqueue(async()=>{for(const command of tuneCommands(s.hz,s.mode)){await device.send(command);await delay(100);}return [await device.frequency(),await device.mode()];});if(cat!==device)return false;const [hz,mode]=result;actualHz=hz;actualMode=mode;if(hz!==s.hz||mode!==s.mode){current=null;display(null,hz,mode,"CAT no confirmó selección");render();notice("El radio no confirmó la frecuencia y modo solicitados. Verifica VFO A y la configuración CAT.");return false;}else{current=s;display(s,hz,mode,"CAT verificado");render();notice("Sintonizado: "+s.name+" · "+mhz(hz)+" MHz · "+mode);return true;}}
 catch(e){if(cat===device){$("verification").textContent="CAT no confirmado";notice("Error al sintonizar: "+e.message);}return false;}finally{if(cat===device){busy=false;tuning=false;}}}
$("manualTune").onclick=()=>{stopScan();try{const hz=toHz($("manualFreq").value);let mode=$("manualMode").value;if(frequencyType(hz)==="air-vhf"&&!["AM","AM-N"].includes(mode)){mode="AM";$("manualMode").value=mode;}if(!validTune(hz,mode))throw Error("Modo inválido para esta frecuencia.");const s=sectionList().find(s=>s.hz===hz&&s.mode===mode)||list().find(s=>s.hz===hz&&s.mode===mode)||{id:"manual",name:"Sintonía manual",hz,mode,category:validSection(hz,currentSection)?currentSection:undefined};void tune(s);}catch(e){notice(e.message);}};
$("manualFreq").addEventListener("input",()=>stopScan());$("manualMode").addEventListener("change",()=>stopScan());
$("manualFreq").addEventListener("keydown",e=>{if(e.key==="Enter")$("manualTune").click();});
function stepStation(direction){
 stopScan();if(connecting||tuning)return;
 const results=filtered(),index=stationStepIndex(results,current?.id,page,perPage,direction);
 if(index<0){notice("No hay emisoras para estos filtros.");return;}
 page=Math.floor(index/perPage);
 void tune(results[index]);
 $("stations").querySelector(".selected")?.scrollIntoView({block:"nearest",inline:"nearest"});
}
let scanPlan=[],scanPosition=0;
const scanner=createDwellScanner({
 next:()=>{
  const results=filtered(),indexById=new Map(results.map((s,i)=>[s.id,i]));
  for(let i=0;i<scanPlan.length;i++){
   const s=scanPlan[scanPosition++%scanPlan.length],index=indexById.get(s.id);
   if(index!==undefined){page=Math.floor(index/perPage);return results[index];}
  }
  return null;
 },
 tune:s=>tune(s,true),
 getDelay:()=>Number($("scanDelay").value)*1000,
 onState:(active,reason)=>{
  $("scanToggle").textContent=active?"■ Stop Scan · S / F8":"▶ Start Scan · S / F8";
  $("scanToggle").classList.toggle("scanning",active);
  $("scanToggle").setAttribute("aria-pressed",String(active));
  $("scanDelay").disabled=active;
  $("scanStatus").textContent=active?"Scan activo · "+$("scanDelay").value+" s por frecuencia"+(cat?"":" · vista previa"):reason||"Scan detenido";
 }
});
function stopScan(reason="Scan detenido"){scanner.stop(reason);}
function toggleScan(){
 if(scanner.active){stopScan();return;}
 if(connecting||tuning||scanner.inFlight){$("scanStatus").textContent="Espera a que termine la sintonía.";return;}
 scanPlan=buildScanPlan(filtered(),current?.id,page,perPage);
 scanPosition=0;
 if(!scanPlan.length){$("scanStatus").textContent="No hay frecuencias para escanear.";return;}
 scanner.start();
}
$("scanToggle").onclick=toggleScan;
document.addEventListener("keydown",e=>{
 if(e.defaultPrevented||e.isComposing||document.querySelector("dialog[open]"))return;
 const editing=Boolean(e.target instanceof Element&&(e.target.closest("input,textarea,select")||e.target.isContentEditable));
 if(scanHotkey(e,editing)){e.preventDefault();if(!e.repeat)toggleScan();return;}
 if(editing)return;
 const direction=stationHotkeyDirection(e);
 if(!direction)return;
 e.preventDefault();
 stepStation(direction);
});
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
