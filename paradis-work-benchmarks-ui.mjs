import {readWorkFactors,calculateWorkBenchmark} from './paradis-work-benchmarks.mjs';
import {readLivestockDeliveries} from './paradis-livestock-food.mjs';
import {shared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;},fmt=v=>v===null?'Ukjent':v.toLocaleString('nb-NO',{maximumFractionDigits:2});
(async()=>{try{
 const [ref,s,l,lp]=await Promise.all(['REGJERING-ARBEIDSFAKTORER-R450.json','REGJERING-ASERAL-EMPIRISKE-REFERANSER-R102.json','REGJERING-ASERAL-HUSDYRLEVERANSER-R129.json','REGJERING-HUSDYR-KILDEPLAN-R129.json'].map(async p=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return r.json();}));
 const f=readWorkFactors(ref,s,readLivestockDeliveries(l,lp)),host=el('work-benchmark-fields'),out=el('work-benchmark-result'),clear=()=>out.replaceChildren();
 function section(name,description){const d=make('details');d.append(make('summary',name),make('p',description));host.append(d);return d;}
 function field(p,k,label,type='number',opts={}){const l=make('label',label+' '),i=make(type==='select'?'select':'input');i.dataset.workBenchmarkField=k;if(type==='select'){for(const [v,n] of Object.entries(opts)){const o=make('option',n);o.value=v;i.append(o);}}else{i.type=type;if(type==='number'){i.min='0';i.step='any';i.placeholder='Ukjent';}}i.style.maxWidth='100%';i.style.boxSizing='border-box';l.append(i);p.append(l);return i;}
 const read=i=>i.type==='checkbox'?i.checked:i.type==='number'?(i.validity.badInput?NaN:i.value.trim()===''?null:Number(i.value)):i.value.trim();
 const values=o=>Object.fromEntries(Object.entries(o).map(([k,i])=>[k,read(i)]));
 const provenance=p=>({source:field(p,'source','Kilde/forutsetning','text'),scope:field(p,'scope','Avgrensning og overlapp','text')});
 const b=section('Felles scenario','Åseral 2025; kun eksplisitt avgrenset lokalt arbeid.');b.open=true;
 const basis={boundary:field(b,'boundary','Systemgrense','text'),serviceSpec:field(b,'serviceSpec','Tjenestekrav','text'),participants:field(b,'participants','Deltakere (%)'),weekly:field(b,'weekly','Timer per uke'),weeks:field(b,'weeks','Uker per år'),disjointComponents:field(b,'disjointComponents','Ingen dobbeltføring','checkbox'),sameService:field(b,'sameService','Sammenlignbare tjenester','checkbox'),localWork:field(b,'localWork','Valgte timer inngår i lokal ramme','checkbox')};
 const btn=make('button','Hent illustrativ V1-ramme');btn.type='button';btn.addEventListener('click',()=>{basis.participants.value=shared.input.participants;basis.weekly.value=shared.input.hours;basis.weeks.value=shared.input.weeks;clear();});b.append(btn);
 const md=section('R42 · Melk og storfe','NIBIO: '+fmt(f.milkHoursPerCow)+' t/årsku eller '+fmt(f.milkHoursPerLitre*60)+' min/liter omsatt melk. Hel foretakstid. Åseral: '+fmt(f.localMilkLitres)+' liter levert melk; proporsjonal sammenligning '+fmt(f.referenceMilkEnterpriseHours)+' timer, ikke lokal måling.');
 const milk={method:field(md,'method','Sammenligningsgrunnlag','select',{litres:'Omsatt melk (liter)','annual-cows':'Årskyr'}),volume:field(md,'volume','Volum i valgt enhet'),...provenance(md)};
 const sd=section('R42 · Sau','NIBIO: '+fmt(f.sheepHoursPerAnimal)+' t/vinterfôra sau, hel foretakstid. Ikke øyeblikksbestand.');
 const sheep={winterFed:field(sd,'winterFed','Vinterfôra sauer'),...provenance(sd)};
 const cd=section('R43 · Renhold','Kommunale formålsbygg '+fmt(f.municipalAreaM2)+' m² totalt. Bare sammenlignbart netto skole-/barnehageareal; leverandørens kalkulasjon, ikke norm.');
 const cleaning={area:field(cd,'area','Valgt netto renholdsareal (m²)'),passes:field(cd,'passes','Helareal-ekvivalenter per år'),rate:field(cd,'rate','Ytelse (m²/t)','select',{'240':'240','300':'300'}),supportHours:field(cd,'supportHours','Separat støttearbeid (t)'),...provenance(cd)};
 const bd=section('R44 · Buss','SSB: 28 vognkm/vogntime, inklusive tomkjøring. Vogntimer er ikke hele sjåførarbeidet.');
 const bus={vehicleKm:field(bd,'vehicleKm','Årlige vognkm inkl. tomkjøring'),workersPerVehicleHour:field(bd,'workersPerVehicleHour','Personer per vogntime'),supportHours:field(bd,'supportHours','Separat støttearbeid (t)'),...provenance(bd)};
 const fd=section('R44 · Varelogistikk','Egne scenariofaktorer, ikke bussens hastighet. Lastetid adskilt fra kjøretid.');
 const freight={vehicleKm:field(fd,'vehicleKm','Kjøretøykm inkl. tomkjøring'),kmPerVehicleHour:field(fd,'kmPerVehicleHour','Km per kjøretime'),workersPerVehicleHour:field(fd,'workersPerVehicleHour','Personer per kjøretime'),stops:field(fd,'stops','Lastestopp per år'),minutesPerStop:field(fd,'minutesPerStop','Persontidsminutter per lastestopp'),supportHours:field(fd,'supportHours','Separat støttearbeid (t)'),...provenance(fd)};
 for(const x of [ref.milk,ref.sheep,ref.cleaning,ref.bus]){const a=make('a',x.locator+' – kilde');a.href=x.source;host.append(a,make('p',x.scope));}
 host.addEventListener('input',clear);host.addEventListener('change',clear);el('lab-population').addEventListener('change',clear);
 el('work-benchmark-calculate').addEventListener('click',()=>{clear();const r=calculateWorkBenchmark(f,{basis:'scenario',year:2025,region:'4224',population:shared.input.population,...values(basis),milk:values(milk),sheep:values(sheep),cleaning:{...values(cleaning),rate:Number(cleaning.rate.value)},bus:values(bus),freight:values(freight)});if(r.status==='incomplete'){out.append(make('p',r.issues.join(' · ')));return;}
 const names={milk:'Melk/storfeforetak',sheep:'Saueforetak',cleaning:'Renhold',bus:'Buss',freight:'Varelogistikk'};
 for(const p of r.parts)out.append(make('p',names[p.id]+' · '+fmt(p.hours.value)+' t (kjent delsum '+fmt(p.hours.knownSubtotal)+' t)'));
 out.append(make('p','R45 · valgt delsum '+fmt(r.selectedTotal)+' t; kjent delsum '+fmt(r.knownSubtotal)+' t; teoretisk ramme '+fmt(r.capacity)+' t. '+(r.status==='partial-budget-exceeded-scenario'?'Kjent delsum overskrider rammen.':'Resterende oppgaver ikke avstemt.')));
 out.append(make('p','Ingen komplett oppgave, samlet samfunnsbehov eller minimumsarbeidsuke beregnet. R32 må avstemmes separat.'));
 });
 el('work-benchmark-status').textContent='Fire eksterne faktorgrunnlag kontrollert; fem delregnskap tilgjengelige.';
}catch(e){el('work-benchmark-status').textContent='Kildekontroll feilet: '+e.message;}})();
