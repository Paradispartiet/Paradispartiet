import {buildAssessment,registerSets} from './paradis-aseral-integrated-assessment.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e;},fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const cache=new Map(),load=p=>{if(!cache.has(p))cache.set(p,fetch('docs/'+p).then(r=>{if(!r.ok)throw Error(p);return r.json();}));return cache.get(p);};
 const d=Object.fromEntries(await Promise.all(Object.entries(registerSets).map(async([set,reg])=>[set,Object.fromEntries(await Promise.all(Object.entries(reg).map(async([k,p])=>[k,await load(p)])))])));
 const r=buildAssessment(d),out=el('integrated-assessment-result');
 const section=(title,lines)=>{const a=make('details','');a.append(make('summary',title));for(const l of lines)a.append(make('p',l));out.append(a);};
 section('Arbeid og scenariorammer',['Lokale deltimer: '+r.local.map(fmt).join(' / '),'Eksterne deltimer: '+r.outside.map(fmt).join(' / '),...r.frames.map(f=>fmt(f.weekly)+' t/uke · '+fmt(f.capacity)+' teoretiske timer · midtre lokaldel '+fmt(f.partialLocalPct[1])+' % · faktisk restkapasitet ukjent')]);
 section('Uavklart overlapp',[r.heldCount+' komponenter holdt utenfor alternativ delsum; dette er ikke dokumenterte besparelser.', 'Betinget lokal delsum uten disse komponentene: '+r.retainedLocal.map(fmt).join(' / ')]);
 section('Fysisk produksjon og arbeidskraft',[fmt(r.physical.food.cowMilkLitres)+' liter levert kumelk; spiselig lokal forsyning ukjent.',fmt(r.physical.electricity.annualKWh)+' kWh registrert nettuttak; sikker leverbar kraft ukjent.',r.workforce.primary.incoming+' innpendlere; faktisk disponibel arbeidstid ukjent.']);
 section('Ekstern avhengighet og reserve',[r.context.trade.groups.length+' valgte nasjonale varegrupper; ingen lokal allokering.',fmt(r.reserve.electricity.high.meanKW)+' kW høyeste månedsgjennomsnitt; ikke makseffekt.',fmt(r.care.scenarios[1].requiredFte)+' hypotetiske årsverk per valgt døgnpost; ikke faktisk turnus.']);
 section('Åtte avklaringer før gjennomførbarhet',r.gates.map(g=>g.label+': '+g.reason));
 el('integrated-assessment-status').textContent='50 delkomponenter · 8 uavklarte vilkår · gjennomførbarhet ukjent';
}catch(e){el('integrated-assessment-status').textContent='Kildekontroll feilet: '+e.message;}})();
