// Curated tuning references, not a claim of current broadcast schedule.
// Language for time stations is left unspecified. Frequencies are in kHz.
const groups=[
["Radio Martí","USA","Español",[6030,6060,7355,7435,9565,11930,13820]],
["Radio Habana Cuba","CUB","Español",[6000,6060,9650,11760,11880,11950,15140]],
["Radio Rebelde","CUB","Español",[5025]],
["Radio Progreso","CUB","Español",[4765]],
["Radio China Internacional (vía Cuba)","CUB","Varios",[6180,9570,9790,13650]],
["Radio Exterior de España","E","Español",[9690,11940,12030,15520,17715,17855]],
["BBC World Service","G","Inglés",[5875,6195,9410,11810,12095,15490,17830]],
["Radio Romania International","ROU","Varios",[5945,7325,9510,9700,11650,11800,15380]],
["Vatican Radio","CVA","Varios",[6195,7360,9705,11625,15595]],
["Radio Taiwan International","TWN","Varios",[6005,6185,7250,9545,11995]],
["NHK World Radio Japan","J","Varios",[5960,6105,9750,11815,13840]],
["KBS World Radio","KOR","Varios",[6155,9570,9640,11810,15575]],
["Voice of Türkiye","TUR","Varios",[5960,9460,11785,12035,13635]],
["Voice of Vietnam","VTN","Varios",[7220,7280,9730,9840,12020]],
["All India Radio / Akashvani","IND","Varios",[7550,9620,11620,15030]],
["WRMI Radio Miami International","USA","Varios",[5850,5950,7570,7780,9395,9955,11715,15770]],
["WWCR Nashville","USA","Inglés",[3215,4840,5890,5935,9350,9980,12160,13845,15825]],
["WTWW","USA","Inglés",[5085,5830,9475,12105]],
["WBCQ","USA","Inglés",[5130,6160,7490,9330]],
["Radio New Zealand Pacific","NZL","Inglés",[5980,7425,9700,11725,13755,15720,17675]],
["Radio Nacional da Amazônia","B","Portugués",[6180,11780]],
["Radio Educación","MEX","Español",[6185]],
["Radio Brasil Central","B","Portugués",[4985,11815]],
["Radio Nikkei","J","Japonés",[3925,6055,6115,9595,9760]]
];
export const seeds=groups.flatMap(([name,country,lang,freqs])=>freqs.map(k=>({id:"seed:"+name+":"+k,hz:k*1000,name,country,lang,mode:"AM",time:"",days:"",notes:"Frecuencia de referencia; actividad por verificar.",source:"seed"})));
for(const [name,country,ks] of [["WWV","USA",[2500,5000,10000,15000,20000]],["WWVH","USA",[2500,5000,10000,15000]],["CHU","CAN",[3330,7850,14670]]])for(const k of ks)seeds.push({id:"seed:"+name+":"+k,hz:k*1000,name,country,lang:"",mode:"AM",time:"0000-2400",days:"1234567",notes:"Señal horaria",source:"seed"});
