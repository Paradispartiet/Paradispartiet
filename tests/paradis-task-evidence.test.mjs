import {readFileSync} from 'node:fs';
import * as a from '../paradis-task-evidence.mjs';
const d=Object.fromEntries(Object.entries(a.registers).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function regression(a,d){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},e=a.readTaskEvidence(d),by=id=>e.rows.find(x=>x.id===id);
 ok(e.tasks.length===49,'tasks');ok(e.rows.length===38,'references');ok(e.linkedTasks===18,'linked');ok(e.factorRows===18,'factors');ok(by('E01').value===2142,'consultation');ok(by('E03').value===9572,'home care');ok(by('E10').value===24599&&by('E10').role==='context','total');ok(by('E11').value===12007,'school');ok(by('E15').value===94944,'child hours');ok(by('E21').value===15104,'building');ok(by('E30').value===9749,'farm');ok(by('E36').value===860496,'milk');ok(by('E37').value===161111.7,'slaughter');ok(e.actualTaskHours===null,'not actual');
 const plan=(id='E01',v=20)=>({basis:'scenario',source:'Synthetic',sameService:true,disjointComponents:true,rows:[{id,minutesPerUnit:v,factorSource:'Synthetic',scope:'Subset'}]});
 ok(a.estimateEvidenceHours(e,plan()).rows[0].scenarioHours===714,'scenario');ok(a.estimateEvidenceHours(e,plan('E01',null)).rows[0].scenarioHours===null,'unknown');ok(a.estimateEvidenceHours(e,plan('E02')).status==='incomplete','alternative');ok(a.estimateEvidenceHours(e,plan('E10')).status==='incomplete','total blocked');ok(a.estimateEvidenceHours(e,plan('E15')).status==='incomplete','child hours blocked');ok(a.estimateEvidenceHours(e,plan()).totalHours===null,'no total');let p=plan();p.rows.push({...p.rows[0]});ok(a.estimateEvidenceHours(e,p).status==='incomplete','duplicate');p=plan();p.rows[0].factorSource='';ok(a.estimateEvidenceHours(e,p).status==='incomplete','source');ok(e.tasks.every(x=>x.actualWorkMinutes===null),'no actual');return n;
}
console.log('R36–40: '+regression(a,d)+' kontroller bestått');
