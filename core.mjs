// Pure schedule and CAT helpers; usable in Node tests.
export const modes={"AM":"5","AM-N":"D","USB":"2","LSB":"1"};
export const modeNames=Object.fromEntries(Object.entries(modes).map(([k,v])=>[v,k]));
export function toHz(mhz){const s=String(mhz).trim().replace(",",".");if(!/^\d+(?:\.\d{1,6})?$/.test(s))throw Error("Escribe una frecuencia válida, por ejemplo 7.355 MHz."); const hz=Math.round(Number(s)*1e6);if(hz<1800000||hz>30000000)throw Error("La frecuencia debe estar entre 1.800 y 30.000 MHz.");return hz;}
export const mhz=hz=>(hz/1e6).toFixed(6).replace(/(\.\d{3})0+$/,"$1").replace(/0+$/,(m,o,s)=>s.indexOf(".")>=0&&o>=s.indexOf(".")+4?"":m);
export function tuneCommands(hz,mode){if(!Number.isInteger(hz)||hz<1800000||hz>30000000||!Object.hasOwn(modes,mode))throw Error("Frecuencia o modo inválido.");return ["FA"+String(hz).padStart(9,"0")+";","MD0"+modes[mode]+";"];}
export const bands=[["160 m",1800,2000],["120 m",2300,2495],["90 m",3200,3400],["75 m",3900,4000],["60 m",4750,5060],["49 m",5900,6200],["41 m",7200,7600],["31 m",9300,10000],["25 m",11600,12100],["22 m",13570,13870],["19 m",15100,15830],["16 m",17480,17900],["15 m",18900,19020],["13 m",21450,21850],["11 m",25600,26100]];
export function bandFor(hz){return bands.find(([,a,b])=>hz>=a*1000&&hz<=b*1000)?.[0]||"Fuera de banda SW";}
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
export function isSafeCommand(cmd){return /^(FA(?:\d{9})?|MD0[125D]?|SM0);$/.test(cmd);}
export function stationKey(s){return [String(s.name).trim().toLowerCase(),s.hz,s.mode].join("|");}
