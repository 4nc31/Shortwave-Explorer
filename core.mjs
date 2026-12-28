// Pure schedule and CAT helpers; usable in Node tests.
export const modes={"AM":"5","AM-N":"D","USB":"2","LSB":"1"};
export const modeNames=Object.fromEntries(Object.entries(modes).map(([k,v])=>[v,k]));
export function frequencyType(hz){if(!Number.isInteger(hz))return null;if(hz>=520000&&hz<=1710000)return "mw";if(hz>=1800000&&hz<=30000000)return "hf";if(hz>=118000000&&hz<=136975000)return "air-vhf";return null;}
export function validTune(hz,mode){const type=frequencyType(hz);return Boolean(type&&Object.hasOwn(modes,mode)&&(type!=="air-vhf"||mode==="AM"||mode==="AM-N"));}
export function toHz(value){const s=String(value).trim().replace(",",".");const m=s.match(/^(\d+(?:\.\d{1,6})?)\s*(mhz|khz)?$/i);if(!m)throw Error("Escribe una frecuencia válida, por ejemplo 7.355 MHz o 580 kHz.");const n=Number(m[1]);const unit=m[2]?.toLowerCase();const isKHz=unit==="khz"||(!unit&&n>=520&&n<=1710);const hz=Math.round(n*(isKHz?1000:1e6));if(!frequencyType(hz))throw Error("Rangos disponibles: AM 520–1710 kHz, SW/HF 1.800–30.000 MHz y aire VHF 118.000–136.975 MHz.");return hz;}
export const mhz=hz=>(hz/1e6).toFixed(6).replace(/(\.\d{3})0+$/,"$1").replace(/0+$/,(m,o,s)=>s.indexOf(".")>=0&&o>=s.indexOf(".")+4?"":m);
export function tuneCommands(hz,mode){if(!validTune(hz,mode))throw Error("Frecuencia o modo inválido. La banda aérea VHF utiliza AM.");return ["FA"+String(hz).padStart(9,"0")+";","MD0"+modes[mode]+";"];}
export function sectionFor(st){const type=frequencyType(st.hz);if(type==="mw")return "pr";if(type==="air-vhf"||(type==="hf"&&st.category==="air"))return "air";if(type==="hf"&&["mil","coast","volmet"].includes(st.category))return st.category;return "sw";}
export function validSection(hz,category){const type=frequencyType(hz);return category==="pr"?type==="mw":category==="air"?type==="air-vhf"||type==="hf":["sw","mil","coast","volmet"].includes(category)?type==="hf":false;}
export function stationBand(st){return sectionFor(st)==="coast"?"Marítima HF":sectionFor(st)==="volmet"?"VOLMET HF":sectionFor(st)==="mil"?"Militar HF":sectionFor(st)==="air"&&frequencyType(st.hz)==="hf"?"Aérea HF":bandFor(st.hz);}
export function stationFrequency(st){return sectionFor(st)==="pr"?String(st.hz/1000):mhz(st.hz);}
export const bands=[["160 m",1800,2000],["120 m",2300,2495],["90 m",3200,3400],["75 m",3900,4000],["60 m",4750,5060],["49 m",5900,6200],["41 m",7200,7600],["31 m",9300,10000],["25 m",11600,12100],["22 m",13570,13870],["19 m",15100,15830],["16 m",17480,17900],["15 m",18900,19020],["13 m",21450,21850],["11 m",25600,26100]];
export function bandFor(hz){if(frequencyType(hz)==="mw")return "AM · MW";if(frequencyType(hz)==="air-vhf")return "Aérea VHF";return bands.find(([,a,b])=>hz>=a*1000&&hz<=b*1000)?.[0]||"Fuera de banda SW";}
export function validTime(value){if(!/^\d{4}-\d{4}$/.test(value))return false;return value.split("-").every((v,i)=>v==="2400"?i===1:Number(v.slice(0,2))<24&&Number(v.slice(2))<60);}
const weekNames=["Su","Mo","Tu","We","Th","Fr","Sa"];
function dayList(text){
 text=(text||"").trim();if(!text||/^daily$/i.test(text))return [0,1,2,3,4,5,6];
 if(/^[1-7]+$/.test(text))return [...text].map(x=>Number(x)%7);
 if(/^([1-7])[-–]([1-7])$/.test(text)){const a=Number(text[0])%7,b=Number(text[2])%7;let d=a,acc=[a];while(d!==b){d=(d+1)%7;acc.push(d);}return acc;}
 const normalize=t=>weekNames.findIndex(v=>v.toLowerCase()===t.toLowerCase());
 if(/^(Su|Mo|Tu|We|Th|Fr|Sa)[-–](Su|Mo|Tu|We|Th|Fr|Sa)$/i.test(text)){const [a,b]=text.split(/[-–]/).map(normalize);let d=a,acc=[a];while(d!==b){d=(d+1)%7;acc.push(d);}return acc;}
 const pieces=text.match(/Su|Mo|Tu|We|Th|Fr|Sa/gi)||[];if(pieces.length&&text.replace(/Su|Mo|Tu|We|Th|Fr|Sa/gi,"").replace(/[ ,]/g,"")==="")return pieces.map(normalize);
 return null;
}
function ddmm(text){let s=(text||"").trim();if(!s)return null;if(!/^\d{4}$/.test(s))return false;const day=Number(s.slice(0,2)),month=Number(s.slice(2));if(month<1||month>12||day<1||day>31)return false;return month*100+day;}
export function onAir(st,date=new Date()){
 if(!validTime(st.time||""))return null;let days=dayList(st.days);if(!days)return null;
 const parts=st.time.split("-").map(v=>Number(v.slice(0,2))*60+Number(v.slice(2)));
 const mins=date.getUTCHours()*60+date.getUTCMinutes(),[start,end]=parts;
 if(start===end)return null;const overnight=end<start;
 if(overnight?!(mins>=start||mins<end):!(mins>=start&&mins<end))return false;
 const base=new Date(date.getTime());if(overnight&&mins<end)base.setUTCDate(base.getUTCDate()-1);
 if(!days.includes(base.getUTCDay()))return false;
 const from=ddmm(st.from),to=ddmm(st.to),d=(base.getUTCMonth()+1)*100+base.getUTCDate();
 if(from===false||to===false)return null;if(from&&to){if(from<=to?(d<from||d>to):(d<from&&d>to))return false;}else if(from||to)return null;
 return true;
}
function splitCsv(line){let fields=[],v="",inQuote=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(inQuote&&line[i+1]==='"'){v+='"';i++;}else inQuote=!inQuote;}else if(c===";"&&!inQuote){fields.push(v.trim());v="";}else v+=c;}fields.push(v.trim());return fields;}
export function parseEiBi(text){
 let list=[],seen=new Set();for(const line of text.replace(/^\uFEFF/,"").split(/\r?\n/)){
  if(!line.trim())continue;const [freq,time,days,country,name,lang,target,site,pers,from,to]=splitCsv(line);const hz=Math.round(Number(String(freq).replace(",","."))*1000);
  if(!Number.isInteger(hz)||hz<1800000||hz>30000000||!name||!validTime(time||""))continue;
  const mode="AM";const key=[hz,time,days,country,name,lang,target,site,from,to].join("|");if(seen.has(key))continue;seen.add(key);
  list.push({id:"eibi:"+key,hz,time,days,country,name,lang,target,site,from,to,mode,source:"eibi",notes:""});
 }return list;
}
export function season(date=new Date()){const year=date.getUTCFullYear();const lastSun=(month)=>{const d=new Date(Date.UTC(year,month+1,0));d.setUTCDate(d.getUTCDate()-d.getUTCDay());return d;};const m=lastSun(2),o=lastSun(9),midnight=new Date(Date.UTC(year,date.getUTCMonth(),date.getUTCDate()));let y=year,letter="a";if(midnight<m){letter="b";y--;}else if(midnight>=o)letter="b";return letter+String(y).slice(-2);}
export function isSafeCommand(cmd){const match=/^FA(\d{9});$/.exec(cmd);if(match)return Boolean(frequencyType(Number(match[1])));return /^(FA|MD0[125D]?|SM0);$/.test(cmd);}
export function stationKey(s){return [String(s.name).trim().toLowerCase(),s.hz,s.mode].join("|");}

/** Navigate the current filtered list, including across pages. */
export function stationStepIndex(results,currentId,page,perPage,direction){
 if(!results.length||![1,-1].includes(direction))return -1;
 const currentIndex=results.findIndex(s=>s.id===currentId);
 if(currentIndex!==-1)return (currentIndex+direction+results.length)%results.length;
 const first=Math.min(Math.max(0,page*perPage),results.length-1);
 return direction===1?first:Math.min(first+perPage-1,results.length-1);
}
export function stationHotkeyDirection(event){
 if(!event.ctrlKey||event.altKey||event.shiftKey||event.metaKey)return 0;
 if(event.key==="PageUp"||event.key==="ArrowDown")return 1;
 if(event.key==="PageDown"||event.key==="ArrowUp")return -1;
 return 0;
}

// Scan shortcut: S only outside text entry; F8 remains available while editing.
export function scanHotkey(event,editing=false){
 if(event.ctrlKey||event.altKey||event.shiftKey||event.metaKey||event.isComposing)return false;
 return event.key==="F8"||(!editing&&(event.key==="s"||event.key==="S"));
}

// Scan a frequency/mode once per cycle, starting with the current selection or visible page.
export function buildScanPlan(results,currentId,page,perPage){
 if(!results.length)return [];
 const selected=results.findIndex(s=>s.id===currentId),start=selected>=0?selected:Math.min(Math.max(0,page*perPage),results.length-1);
 const seen=new Set(),plan=[];
 for(let i=0;i<results.length;i++){const s=results[(start+i)%results.length],key=s.hz+"|"+s.mode;if(!seen.has(key)){seen.add(key);plan.push(s);}}
 return plan;
}
// A single asynchronous tune at a time; dwell starts after confirmation. Stop invalidates late completions.
export function createDwellScanner({next,tune,getDelay,onState=()=>{},schedule=setTimeout,cancel=clearTimeout}){
 let active=false,inFlight=false,timer=null,generation=0;
 function stop(reason="Scan detenido"){
  if(!active)return;active=false;generation++;if(timer!==null){cancel(timer);timer=null;}onState(false,reason);
 }
 async function tick(token){
  if(!active||token!==generation)return;
  inFlight=true;
  try{
   const s=next();if(!s){stop("Scan detenido: no hay frecuencias.");return;}
   const ok=await tune(s);
   if(!active||token!==generation)return;
   if(!ok){stop("Scan detenido: sintonía no confirmada.");return;}
   const delay=Math.max(3000,Number(getDelay())||3000);
   timer=schedule(()=>{timer=null;void tick(token);},delay);
  }catch{if(active&&token===generation)stop("Scan detenido: error de sintonía.");}
  finally{inFlight=false;}
 }
 return {get active(){return active;},get inFlight(){return inFlight;},start(){if(active||inFlight)return false;active=true;const token=++generation;onState(true);void tick(token);return true;},stop};
}
