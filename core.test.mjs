import test from "node:test";import assert from "node:assert/strict";import {toHz,mhz,tuneCommands,bandFor,validTime,onAir,parseEiBi,season,isSafeCommand} from "./core.mjs";
test("frequency and commands",()=>{assert.equal(toHz("7,355"),7355000);assert.equal(mhz(7355000),"7.355");assert.equal(mhz(7355125),"7.355125");assert.equal(mhz(7850100),"7.8501");assert.equal(mhz(10000000),"10.000");assert.deepEqual(tuneCommands(7355000,"AM"),["FA007355000;","MD05;"]);assert.equal(bandFor(7355000),"41 m");assert.throws(()=>toHz("7.355;TX1"));assert.throws(()=>toHz("300"));assert.throws(()=>tuneCommands(7355000,"TX"));});
test("safe command allowlist",()=>{["FA;","FA007355000;","MD05;","MD0;","MD0D;","SM0;"].forEach(c=>assert.equal(isSafeCommand(c),true));["TX1;","TX0;","FA007355000;TX1;","PC050;","MD04;","FT1;"].forEach(c=>assert.equal(isSafeCommand(c),false));});
test("UTC and cross-midnight",()=>{assert.equal(validTime("2360-2400"),false);const s={time:"2300-0200",days:"1",from:"",to:""};assert.equal(onAir(s,new Date("2026-12-28T23:30:00Z")),true);assert.equal(onAir(s,new Date("2026-12-29T01:00:00Z")),true);assert.equal(onAir(s,new Date("2026-12-29T23:00:00Z")),false);assert.equal(onAir({time:"0000-2400",days:"1234567"},new Date("2026-12-26T22:00:00Z")),true);assert.equal(onAir({time:"0000-2400",days:"?"}),null);assert.equal(onAir({time:"0000-2400",days:"",from:"0111",to:"2803"},new Date("2026-12-26T22:00:00Z")),true);});
test("EiBi importer",()=>{const line='7355;0000-2400;1234567;USA;Radio Martí;S;CUB;g;;;';const res=parseEiBi("Frequency;Time;Days\n"+line+"\n"+line+"\nInvalid");assert.equal(res.length,1);assert.equal(res[0].hz,7355000);assert.equal(res[0].name,"Radio Martí");assert.equal(res[0].country,"USA");assert.equal(res[0].lang,"S");assert.equal(res[0].mode,"AM");});
test("season transition",()=>{assert.equal(season(new Date("2026-12-26")), "b26");assert.equal(season(new Date("2027-01-03")), "b26");assert.equal(season(new Date("2027-03-28")), "a27");});

import {frequencyType,validTune,validSection,sectionFor,stationFrequency,stationBand} from "./core.mjs";
import {prAM,airband} from "./regional.mjs";
test("regional AM and VHF frequency commands",()=>{assert.equal(toHz("580"),580000);assert.equal(toHz("580 kHz"),580000);assert.equal(toHz("0.580 MHz"),580000);assert.equal(toHz("132.050"),132050000);assert.deepEqual(tuneCommands(580000,"AM"),["FA000580000;","MD05;"]);assert.deepEqual(tuneCommands(132050000,"AM"),["FA132050000;","MD05;"]);assert.deepEqual(tuneCommands(6577000,"USB"),["FA006577000;","MD02;"]);assert.throws(()=>toHz("117.9"));assert.throws(()=>toHz("243"));assert.throws(()=>tuneCommands(132050000,"USB"));assert.equal(isSafeCommand("FA243000000;"),false);assert.equal(isSafeCommand("FA000580000;"),true);assert.equal(isSafeCommand("FA132050000;"),true);});
test("regional seed integrity",()=>{assert.equal(prAM.length,69);assert.equal(new Set(prAM.map(s=>s.id)).size,69);assert.equal(prAM.filter(s=>s.dayOnly).length,2);assert.equal(prAM.filter(s=>s.hz===1460000).length,2);assert.equal(airband.length,49);assert.equal(new Set(airband.map(s=>s.id)).size,49);assert.equal(airband.filter(s=>frequencyType(s.hz)==="air-vhf").length,37);assert.equal(new Set(airband.filter(s=>frequencyType(s.hz)==="air-vhf"&&s.airport!=="ZSU").map(s=>s.airport)).size,10);assert.equal(airband.filter(s=>s.mode==="USB").length,12);for(const s of [...prAM,...airband]){assert.ok(validTune(s.hz,s.mode),s.name);assert.ok(validSection(s.hz,s.category),s.name);assert.equal(sectionFor(s),s.category);assert.ok(tuneCommands(s.hz,s.mode).every(isSafeCommand));}assert.equal(stationFrequency(prAM[0]),"550");assert.equal(stationBand(airband.at(-1)),"Aérea HF");});

import {stationStepIndex,stationHotkeyDirection} from "./core.mjs";
test("station hotkeys advance and reverse within the filtered directory, wrap and cross pages",()=>{
 const rows=Array.from({length:69},(_,i)=>({id:"s"+i}));
 assert.equal(stationStepIndex(rows,"s39",0,40,1),40);
 assert.equal(stationStepIndex(rows,"s40",1,40,-1),39);
 assert.equal(stationStepIndex(rows,"s68",1,40,1),0);
 assert.equal(stationStepIndex(rows,"s0",0,40,-1),68);
 assert.equal(stationStepIndex(rows,null,1,40,1),40);
 assert.equal(stationStepIndex(rows,"excluded",1,40,-1),68);
 assert.equal(stationStepIndex([],null,0,40,1),-1);
 assert.equal(stationStepIndex([rows[0]],"s0",0,40,1),0);
});
test("keyboard mappings require Ctrl alone and include arrow fallback",()=>{
 for(const [key,direction] of [["PageUp",1],["PageDown",-1],["ArrowDown",1],["ArrowUp",-1]]){
  assert.equal(stationHotkeyDirection({key,ctrlKey:true}),direction);
  assert.equal(stationHotkeyDirection({key,ctrlKey:false}),0);
  assert.equal(stationHotkeyDirection({key,ctrlKey:true,shiftKey:true}),0);
  assert.equal(stationHotkeyDirection({key,ctrlKey:true,altKey:true}),0);
  assert.equal(stationHotkeyDirection({key,ctrlKey:true,metaKey:true}),0);
 }
 assert.equal(stationHotkeyDirection({key:"x",ctrlKey:true}),0);
});

import {militaryHF} from "./regional.mjs";
test("military HF reference directory",()=>{assert.deepEqual(militaryHF.map(s=>s.hz),[4724000,6739000,8992000,11175000,13200000,15016000]);for(const s of militaryHF){assert.equal(s.mode,"USB");assert.equal(sectionFor(s),"mil");assert.equal(stationBand(s),"Militar HF");assert.ok(validSection(s.hz,"mil"));assert.ok(tuneCommands(s.hz,s.mode).every(isSafeCommand));}assert.equal(validSection(132050000,"mil"),false);assert.equal(validSection(580000,"mil"),false);assert.equal(sectionFor({hz:11175000,mode:"AM"}),"sw");assert.equal(sectionFor({hz:11396000,category:"air"}),"air");assert.deepEqual(tuneCommands(11175000,"USB"),["FA011175000;","MD02;"]);});

import {coastGuard,volmet} from "./regional.mjs";
test("public weather directories",()=>{assert.equal(coastGuard.length,8);assert.equal(volmet.length,4);assert.deepEqual(coastGuard.map(s=>s.hz),[4316000,8502000,12788000,4426000,6501000,8764000,13089000,17314000]);assert.deepEqual(volmet.map(s=>s.hz),[3485000,6604000,10051000,13270000]);for(const s of [...coastGuard,...volmet]){assert.equal(s.mode,"USB");assert.equal(sectionFor(s),s.category);assert.ok(validSection(s.hz,s.category));assert.ok(tuneCommands(s.hz,s.mode).every(isSafeCommand));assert.ok(s.schedule);}assert.equal(validSection(580000,"coast"),false);assert.equal(validSection(132050000,"volmet"),false);assert.deepEqual(tuneCommands(8502000,"USB"),["FA008502000;","MD02;"]);});

import {buildScanPlan,createDwellScanner} from "./core.mjs";
test("scan plan follows selection and deduplicates frequency and mode",()=>{const rows=[{id:"a",hz:1,mode:"AM"},{id:"b",hz:1,mode:"AM"},{id:"c",hz:1,mode:"USB"},{id:"d",hz:2,mode:"AM"}];assert.deepEqual(buildScanPlan(rows,"b",0,2).map(s=>s.id),["b","c","d"]);assert.deepEqual(buildScanPlan(rows,null,1,2).map(s=>s.id),["c","d","a"]);assert.deepEqual(buildScanPlan([],null,0,2),[]);});
test("scan waits for CAT confirmation and stop cancels next tuning",async()=>{let resolveTune,callback,wait,attempts=0,cancels=0;const scan=createDwellScanner({next:()=>({id:"s"}),tune:()=>{attempts++;return new Promise(r=>{resolveTune=r;});},getDelay:()=>5000,schedule:(fn,ms)=>{callback=fn;wait=ms;return 1;},cancel:()=>{cancels++;callback=null;}});assert.equal(scan.start(),true);assert.equal(attempts,1);assert.equal(callback,undefined);resolveTune(true);await Promise.resolve();assert.equal(wait,5000);scan.stop();assert.equal(cancels,1);assert.equal(scan.active,false);assert.equal(callback,null);assert.equal(attempts,1);});
test("stop during tune never schedules another command; failed tune stops",async()=>{let resolveTune,scheduled=0;const scan=createDwellScanner({next:()=>({id:"s"}),tune:()=>new Promise(r=>{resolveTune=r;}),getDelay:()=>3000,schedule:()=>++scheduled});scan.start();scan.stop();assert.equal(scan.start(),false);resolveTune(true);await Promise.resolve();assert.equal(scheduled,0);assert.equal(scan.start(),true);resolveTune(false);await Promise.resolve();assert.equal(scan.active,false);assert.equal(scheduled,0);});

import {scanHotkey} from "./core.mjs";
test("scan hotkeys respect text entry and modifiers",()=>{
 for(const key of ["s","S","F8"])assert.equal(scanHotkey({key}),true);
 for(const key of ["s","S"])assert.equal(scanHotkey({key},true),false);
 assert.equal(scanHotkey({key:"F8"},true),true);
 for(const modifier of ["ctrlKey","altKey","shiftKey","metaKey","isComposing"])for(const key of ["s","F8"])assert.equal(scanHotkey({key,[modifier]:true}),false);
 assert.equal(scanHotkey({key:"a"}),false);
});
