// Factual tuning references; no signal/activity guarantees.
// AM FCC licence snapshot via https://hqshortwaveradio.com/am/stations/puerto-rico/ (2026-12-05).
// Common brand names are a convenience, not an authority for current programming.
const amRows=`550|WPAB|Ponce|PAB 550
580|WKAQ|San Juan|WKAQ 580
600|WYEL|Mayagüez|
610|WEXS|Patillas|X61 Radio
630|WUNO|San Juan|NotiUno
680|WAPA|San Juan|WAPA Radio
710|WKJB|Mayagüez|
740|WIAC|San Juan|
760|WORA|Mayagüez|NotiUno Oeste
810|WKVM|San Juan|Radio Paz
840|WXEW|Yabucoa|Victoria 840
850|WABA|Aguadilla|WABA La Grande
870|WQBS|San Juan|QBS
890|WFAB|Ceiba|Radio Unidad Cristiana
910|WPRP|Ponce|NotiUno
930|WYAC|Cabo Rojo|
940|WIPR|San Juan|
960|WDNO|Quebradillas|Nueva Vida
990|WPRA|Mayagüez|
1020|WOQI|Adjuntas|Radio Casa Pueblo
1040|WZNA|Moca|
1060|WCGB|Juana Díaz|The Rock Radio Network
1070|WMIA|Arecibo|MIA Radio
1080|WLEY|Cayey|Radio Ley
1090|WSOL|San Germán|Radio Sol
1110|WVJP|Caguas|
1120|WMSW|Hatillo|Radio Once
1130|WOIZ|Guayanilla|Radio Antillas
1140|WQII|San Juan|11Q Radio
1160|WMTI|Barceloneta–Manatí|
1170|WLEO|Ponce|Radio Leo
1190|WBMJ|San Juan|The Rock Radio Network
1200|WGDL|Lares|Radio Grito|day
1210|WHOY|Salinas|
1230|WNIK|Arecibo|Única Radio
1240|WALO|Humacao|Radio Oriental
1250|WJIT|Sabana|
1260|WVOZ|Ponce|Radio Voz
1280|WCMN|Arecibo|NotiUno
1300|WOSO|Mayagüez|
1320|WSKN|San Juan|Radio Isla
1330|WENA|Yauco|La Buena
1340|WWNA|Aguadilla|Radio Una
1350|WEGA|Vega Baja|
1370|WIVV|Vieques|The Rock Radio Network
1380|WOLA|Barranquitas|Radio Prócer
1390|WISA|Isabela|
1400|WIDA|Carolina|Vida 1400
1410|WRSS|San Sebastián|Radio Progreso
1420|WUKQ|Ponce|
1430|WNEL|Caguas|
1450|WCPR|Coamo|
1460|WLRP|San Sebastián|
1460|WRRE|Juncos|
1470|WKUM|Orocovis|Cumbre
1480|WMDD|Fajardo|
1490|WDEP|Ponce|
1500|WMNT|Manatí|Atenas
1510|WBSG|Lajas|
1520|WRSJ|San Juan|
1530|WUPR|Utuado|
1540|WIBS|Guayama||day
1550|WKFE|Yauco|
1560|WBYM|Bayamón|
1570|WPPC|Peñuelas|
1580|WBQN|Aguadilla|
1590|WXRF|Guayama|
1600|WCMA|Bayamón|
1660|WGIT|Canóvanas|`.split("\n");
export const prAM=amRows.map(row=>{const [khz,call,city,brand,day]=row.split("|");return {id:"pr-am:"+call,hz:Number(khz)*1000,name:call+(brand?" · "+brand:""),callsign:call,city,country:"PRI",lang:"",mode:"AM",time:"",days:"",source:"pr-am",category:"pr",notes:day==="day"?"Licencia diurna (sin potencia nocturna publicada).":"Licencia AM registrada; actividad real no verificada.",dayOnly:day==="day"};});
// AirNav FAA airport communication records (Dec 2026), FAA AIP GEN 3.4–19/20 (Aug 2025).
const vhfGroups=[["TJSJ","San Juan · SJU",[[132.05,"Torre"],[121.9,"Tierra"],[119.4,"Aproximación / Salida oeste y suroeste"],[120.9,"Aproximación / Salida norte y este"],[126.4,"Autorizaciones"],[125.8,"D-ATIS"],[123,"UNICOM"]]],["TJBQ","Aguadilla · BQN",[[124.95,"Torre / CTAF"],[120.875,"Tierra / Autorizaciones"],[118.325,"ATIS / AWOS"],[124.35,"Aproximación / Salida"]]],["TJIG","Isla Grande · SIG",[[135.875,"Torre / CTAF"],[121.7,"Tierra"],[120.4,"ATIS"],[119.4,"Aproximación / Salida oeste y suroeste"],[120.9,"Aproximación / Salida norte y este"]]],["TJAB","Arecibo · ABO",[[122.8,"CTAF / UNICOM"]]],["TJPS","Ponce · PSE",[[122.7,"CTAF / UNICOM"],[118.4,"AWOS"],[118.75,"Aproximación / Salida"],[121.9,"Autorizaciones"]]],["TJMZ","Mayagüez · MAZ",[[122.8,"CTAF / UNICOM"],[118.75,"Aproximación / Salida"],[121.7,"Autorizaciones"]]],["TJRV","Ceiba · RVR",[[120.025,"Torre"],[122.7,"UNICOM"],[128.65,"Aproximación / Salida"]]],["TJVQ","Vieques · VQS",[[123,"CTAF / UNICOM"],[128.65,"Aproximación / Salida"]]],["TJCP","Culebra · CPX",[[122.9,"CTAF"]]],["X63","Humacao · X63",[[122.8,"CTAF"]]],["ZSU","San Juan Radio / Caribe",[[122.2,"Servicio de vuelo"],[122.3,"Servicio de vuelo"],[122.6,"Servicio de vuelo"],[123.45,"Aire a aire oceánico"],[130.7,"New York Radio VHF"],[121.5,"Emergencia · solo escucha"]]]];
export const airband=vhfGroups.flatMap(([code,city,channels])=>channels.map(([mhz,service])=>({id:"air:"+code+":"+mhz+":"+service,hz:Math.round(mhz*1e6),name:city+" · "+service,city,airport:code,service,country:"PRI",lang:"",mode:"AM",time:"",days:"",source:"airband",category:"air",notes:"Frecuencia publicada de escucha VHF aeronáutica; no usar para navegación ni transmitir."})));
for(const [family,frequencies] of [["CAR-A",[2887,3455,5550,6577,8846,11396]],["CAR-B",[5520,6586,8918,11330,13297,17907]]])for(const khz of frequencies)airband.push({id:"air:hf:"+family+":"+khz,hz:khz*1000,name:"New York Radio · "+family,city:"Caribe oceánico",airport:"HF",service:"Comunicaciones oceánicas HF",country:"USA",lang:"",mode:"USB",time:"",days:"",source:"airband",category:"air",notes:"FAA AIP, red HF del Caribe. Actividad variable. Solo recepción."});

// Public hobby-listening references; not a live activity feed.
export const militaryHF=[4724,6739,8992,11175,13200,15016].map(khz=>({id:"mil:hfgcs:"+khz,hz:khz*1000,name:"HFGCS · USAF",city:"HFGCS",service:khz===13200?"Histórica · actividad no confirmada":khz===6739?"Referencia secundaria":"Comunicaciones HF",country:"USA",lang:"",mode:"USB",time:"",days:"",source:"military",category:"mil",notes:"Directorio de referencia de escucha. Frecuencia publicada, actividad variable; no indica operaciones ni conflictos. Solo recepción."}));

// Public weather broadcasts: NWS/USCG and FAA AIP; frequencies are carrier frequencies in kHz.
const coastGroups=[["NMG","New Orleans",[ [4316,"0330 · 0515 · 0930 · 1115 · 1530 · 1715 · 2130 · 2315"],[8502,"0330 · 0515 · 0930 · 1115 · 1530 · 1715 · 2130 · 2315"],[12788,"0330 · 0515 · 0930 · 1115 · 1530 · 1715 · 2130 · 2315"]]],["NMN","Chesapeake",[[4426,"0330 · 0515 · 0930"],[6501,"0330 · 0515 · 0930 · 1115 · 1530 · 2130 · 2315"],[8764,"0330 · 0515 · 0930 · 1115 · 1530 · 1715 · 2130 · 2315"],[13089,"1115 · 1530 · 1715 · 2130 · 2315"],[17314,"1715"]]]];
export const coastGuard=coastGroups.flatMap(([call,city,channels])=>channels.map(([khz,schedule])=>({id:"coast:"+call+":"+khz,hz:khz*1000,name:"US Coast Guard · "+call,city,service:"Pronóstico marítimo",schedule:schedule+" UTC",country:"USA",mode:"USB",lang:"E",source:"coast",category:"coast",notes:"NWS/USCG: boletines públicos de meteorología marítima. "+schedule+" UTC; horario sujeto a interrupciones. Solo recepción."})));
export const volmet=[[3485,"Nocturna (según salida y puesta del sol)"],[6604,"Boletines por hora"],[10051,"Boletines por hora"],[13270,"Diurna (según salida y puesta del sol)"]].map(([khz,schedule])=>({id:"volmet:ny:"+khz,hz:khz*1000,name:"New York Radio · VOLMET",city:"Nueva York",service:"Meteorología aeronáutica",schedule,country:"USA",mode:"USB",lang:"E",source:"volmet",category:"volmet",notes:"FAA AIP GEN 3.4/3.5. "+schedule+". Solo recepción recreativa; no usar como fuente operacional de navegación."}));
