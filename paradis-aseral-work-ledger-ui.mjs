import {ledgerRegisters,buildWorkLedger} from './paradis-aseral-work-ledger.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e;},fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const cache=new Map(),load=p=>{if(!cache.has(p))cache.set(p,fetch('docs/'+p).then(r=>{if(!r.ok)throw Error(p);return r.json();}));return cache.get(p);};
 const d=Object.fromEntries(await Promise.all(Object.entries(ledgerRegisters).map(async([set,reg])=>[set,Object.fromEntries(await Promise.all(Object.entries(reg).map(async([k,p])=>[k,await load(p)])))])));
 const r=buildWorkLedger(d),out=el('work-ledger-result'),section=(title,lines)=>{const a=make('details','');a.append(make('summary',title));for(const l of lines)a.append(make('p',l));out.append(a);return a;};
 section('Arbeidsgrupper',r.groups.map(g=>g.group+' · '+g.tasks+' oppgaver · lokale deltimer '+g.local.map(fmt).join(' / ')+' · eksterne deltimer '+g.outside.map(fmt).join(' / ')));
 section('Regnskapstyper',r.accounting.map(g=>g.type+' · '+g.tasks+' oppgaver · lokale deltimer '+g.local.map(fmt).join(' / ')));
 section('Målerekkefølge etter størrelse på midtre scenario (ikke faglig prioritering)',r.rank.map(x=>x.rank+'. '+x.name+' · '+fmt(x.scenarioMid)+' t · '+x.nextMeasurement));
 const tasks=section('Alle 49 oppgaver',[]);for(const t of r.rows){const a=make('details','');a.append(make('summary',t.id+' · '+t.name));for(const l of ['Lokalt delscenario: '+t.local.map(fmt).join(' / ')+' t','Eksternt delscenario: '+t.outside.map(fmt).join(' / ')+' t','Kompetanse: '+t.competence,'Overlapp: '+(t.riskIds.join(', ')||'Ingen registrerte risikoer, ikke verifisert'),'Neste måling: '+t.nextMeasurement,'Målt arbeid, fullstendig behov og disponibel fagkapasitet: ukjent.'])a.append(make('p',l));tasks.append(a);}
 section('Uavklarte vilkår',r.gates.map(g=>g.label+': '+g.reason).concat(['R72: eksisterende 450 kildeceller kontrollert; nye API-uttrekk ikke integrert.']));
 el('work-ledger-status').textContent='49 oppgaver · 0 komplette · 0 målte · minimumsuke ukjent';
}catch(e){el('work-ledger-status').textContent='Kildekontroll feilet: '+e.message;}})();
