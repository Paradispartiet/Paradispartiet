import {extendPublicTrial,registers} from './paradis-aseral-public-trial.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);e.textContent=s;return e;},fmt=x=>x===null?'Ukjent':x.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(registers).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const r=extendPublicTrial(d),out=el('public-trial-result');
 const section=(t,lines)=>{const s=make('details');s.append(make('summary',t));for(const l of lines)s.append(make('p',l));out.append(s);return s;};
 section('Åtte nye delkomponenter',r.additions.map(c=>c.taskId+' · '+c.label+' · '+c.location+' · '+c.hours.map(fmt).join(' / ')+' timer · '+c.scope));
 section('Avstemte tjenestedøgn',[r.references.ordinary+' ordinære institusjonsdøgn · '+r.references.rehab+' rehabiliteringsdøgn · '+r.references.acute+' KØH-døgn','Totalt '+r.references.combinedDays+' døgn, ikke vaktplan. Ingen dedikert døgnvakt lagt til.']);
 section('Eksterne kilder',[fmt(r.references.contactsProxy)+' somatiske polikliniske kontakter i nasjonal befolkningsproxy, faktisk lokalt antall ukjent.',r.references.completedDwellings+' fullførte boliger fra sekundær SSB-visning, ikke direkte API-kontrollert.',r.references.councilMembers+' ordinære representanter, ikke oppmøtelogg.']);
 for(const x of Object.values(d.publicServices).filter(x=>x?.source)){const a=make('a',x.scope);a.href=x.source;out.append(a);}
 section('Samlet delscenario',['Lokalt: '+r.knownLocal.map(fmt).join(' / ')+' timer','Eksternt: '+r.knownExternalScenario.map(fmt).join(' / ')+' timer','Samlet valgt delmengde: '+r.knownCombinedScenario.map(fmt).join(' / ')+' timer. Restbehov ukjent.']);
 section('15 oppgaver uten delberegning',r.outstanding.map(t=>t.id+' · '+t.name+' · '+t.nextMeasurement));
 el('public-trial-status').textContent='34 av 49 oppgaver med delberegning; ingen komplette eller målte oppgaver.';
}catch(e){el('public-trial-status').textContent='Kildekontroll feilet: '+e.message;}})();