import {empiricalSociety,empiricalRegisters} from './paradis-aseral-empirical.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;};
const fmt=v=>v===null?'Ukjent':v.toLocaleString('nb-NO',{maximumFractionDigits:3});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(empiricalRegisters).map(async([k,p])=>{const x=await fetch('docs/'+p);if(!x.ok)throw Error(p);return [k,await x.json()]})));
 const r=empiricalSociety(d),out=el('empirical-result');
 const panel=(title,rows)=>{const h=make('details');h.open=true;h.append(make('summary',title));const dl=make('dl');for(const [t,v,u] of rows)dl.append(make('dt',t),make('dd',fmt(v)+(v===null?'':' '+u)));h.append(dl);out.append(h);return h;};
 const e=panel('R27 · Kraft og energiflyt',[['Målt strømuttak 2025',r.power.consumptionKWh,'kWh'],['Gjennomsnittlig uttakseffekt (årsenergi / timer)',r.power.meanLoadKW,'kW'],['Høyeste månedsforbruk (måned '+r.power.maxMonth.month+')',r.power.maxMonth.kWh,'kWh'],['Laveste månedsforbruk (måned '+r.power.minMonth.month+')',r.power.minMonth.kWh,'kWh'],['Faktisk lokal produksjon',null,'kWh'],['Maksimal timeeffekt',null,'kW']]);
 const months=make('details');months.append(make('summary','Alle tolv måneder'));for(const x of r.power.months)months.append(make('p',x.month+' · '+fmt(x.kWh)+' kWh'));e.append(months);
 panel('R28 · Mat og vareflyt',[['Kumelk til mottak',r.food.milkLiters,'liter'],['Slaktevekt',r.food.slaughterKg,'kg'],...r.food.slaughter.map(x=>[x.label,x.kg,'kg']),['Ull, ikke mat',r.food.woolKg,'kg'],['Geitemelk',r.food.goatMilkLiters,'liter'],['Spiselig lokal forsyning',null,'kcal'],['Matimport og eksport',null,'kcal']]);
 const w=panel('R29 · Arbeid og målebehov',[['Publisert jordbruksinnsats 2020',r.labor.historicHours,'timer'],['Brukere og partnere',r.labor.byCategory.Brukarar,'timer'],['Familie',r.labor.byCategory.Familie,'timer'],['Annen hjelp',r.labor.byCategory.AnnaHjelp,'timer'],['Avrundede delgrupper i alt',r.labor.componentHours,'timer'],['Avvik mot publisert total',r.labor.roundingDifferenceHours,'timer'],['Oppgaver i måleregisteret',r.labor.taskCount,'oppgaver'],['Oppgaver med registrert timeverdi',r.labor.taskRowsWithHourValue,'oppgaver'],['Faktisk arbeid 2025',null,'timer']]);
 const plan=make('details');plan.append(make('summary','Måleplan per oppgave'));for(const x of r.labor.measurementPlan)plan.append(make('p',x.taskId+' · '+x.nextMeasurement));w.append(plan);
 const b=panel('R30 · Empirisk balanse for kraft, mat og arbeid',[['Uavklarte strømmer',r.missingFlows,''],['Faktisk selvforsyning',null,'%'],['Faktisk gjennomførbarhet',null,'']]);
 for(const x of r.balances)b.append(make('p',x.kind+' · '+x.status+' · mangler: '+x.missing.join(', ')));
 el('empirical-status').textContent='Empirisk grunnlag avstemt. Full fysisk balanse er fortsatt uavklart.';
}catch(e){el('empirical-status').textContent='Kunne ikke avstemme: '+e.message;}})();
