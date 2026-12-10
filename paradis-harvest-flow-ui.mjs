import {harvestFlowKeys,harvestCropForms,calculateHarvestNutrition} from './paradis-harvest-flow.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;},fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:2}).format(n);
const names={seed:'Såvare',feed:'Fôr',loss:'Tap før videre behandling',otherNonFood:'Annet ikke-mat',closingStock:'Sluttlager',humanFood:'Matråvare til direkte behandling',processingOut:'Råvare til foredling',edible:'Spiselig produkt',byproduct:'Biprodukt',};
const productNames={'05.009':'Hvete, helkorn','05.001':'Byggryn','05.003':'Havregryn','06.004':'Potet, lagringspotet, rå'};
export function mountHarvestFlow(){
 const host=el('harvest-flow-crops'),status=el('harvest-flow-status'),out=el('harvest-flow-result'),button=el('harvest-flow-calculate'),disjoint=el('harvest-flow-disjoint'),noAdded=el('harvest-flow-no-added');
 let land=null,revision=0,registers=null;
 const fields=new Map();
 const invalidate=()=>{revision++;out.replaceChildren();status.textContent=land?'Ikke beregnet – fordel alle mengder.':'Beregn et gyldig bruttoavlingsscenario først.';};
 const reset=()=>{land=null;fields.clear();host.replaceChildren();button.disabled=true;disjoint.checked=false;noAdded.checked=false;disjoint.disabled=true;noAdded.disabled=true;invalidate();};
 const addInput=(container,key,label)=>{
  const l=make('label',label+' (kg) '),n=make('input');n.type='number';n.min='0';n.step='1';n.placeholder='Angi kg, også 0';n.dataset.harvestField=key;l.append(n);container.append(l);return n;
 };
 const show=next=>{
  reset();
  if(next?.status!=='hypothetical-land-conversion')return;
  const active=next.harvests.filter(h=>h.grossHarvestKg>0);
  if(!active.length||active.some(h=>!Number.isSafeInteger(h.grossHarvestKg))){status.textContent='Krever positiv bruttoavling i hele kg. Ingen skjult avrunding.';return;}
  land=next;
  for(const h of active){
   const box=make('details');box.dataset.harvestCrop=h.id;box.open=true;box.append(make('summary',h.label+' · '+fmt(h.grossHarvestKg)+' kg brutto'));
   const note=make('textarea');note.placeholder='Forklar fordelingen, også nullposter';note.setAttribute('aria-label','Fordelingsforutsetning '+h.label);note.dataset.harvestField='note';box.append(note);
   const flows={};for(const k of harvestFlowKeys){const n=addInput(box,k,names[k]);flows[k]=n;}
   const conversions={};
   for(const [kind,flow] of [['direct','humanFood'],['processed','processingOut']]){
    const foodId=harvestCropForms[h.id][kind];
    if(!foodId){box.append(make('p',names[flow]+': ingen støttet vareform; angi 0.'));continue;}
    const sub=make('details');sub.append(make('summary','Masseomregning til '+productNames[foodId]));
    const mapping=make('textarea');mapping.placeholder='Forklar vareform og antatte mengder';mapping.dataset.harvestField=kind+'-note';mapping.setAttribute('aria-label','Omregningsforutsetning '+h.label);sub.append(mapping);
    const check=make('input');check.type='checkbox';check.dataset.harvestField=kind+'-confirm';const l=make('label');l.append(check,document.createTextNode(' Vareform samsvarer med matvareprofil '+foodId+'.'));sub.append(l);
    const outputs={};for(const k of ['edible','byproduct','loss'])outputs[k]=addInput(sub,kind+'-'+k,k==='loss'?'Tap i omregning':names[k]);
    conversions[kind]={foodId,note:mapping,check,outputs};box.append(sub);
   }
   fields.set(h.id,{note,flows,conversions});host.append(box);
  }
  button.disabled=false;disjoint.disabled=false;noAdded.disabled=false;invalidate();
 };
 host.addEventListener('input',invalidate);host.addEventListener('change',invalidate);disjoint.addEventListener('change',invalidate);noAdded.addEventListener('change',invalidate);
 const number=n=>n.value.trim()===''?null:Number(n.value);
 button.addEventListener('click',async()=>{
  invalidate();const current=revision;
  if(!land)return;
  const plan={basis:'scenario',period:'Illustrativt avlingsår',geography:'Åseral – hypotetisk',boundary:'Årets avling til spiselig mat uten tilført masse',disjointFlows:disjoint.checked,noAddedMass:noAdded.checked,crops:{}};
  for(const [id,f] of fields){
   const flows=Object.fromEntries(Object.entries(f.flows).map(([k,n])=>[k,number(n)]));
   const p={note:f.note.value,flows,direct:null,processed:null};
   for(const [kind,key] of [['direct','humanFood'],['processed','processingOut']]){
    const x=f.conversions[kind];
    if(flows[key]>0&&x)p[kind]={foodId:x.foodId,note:x.note.value,inputFormConfirmed:x.check.checked,outputs:Object.fromEntries(Object.entries(x.outputs).map(([k,n])=>[k,number(n)]))};
   }
   plan.crops[id]=p;
  }
  try{
   if(!registers){
    const read=async n=>{const r=await fetch('docs/'+n);if(!r.ok)throw Error(n);return r.json();};
    registers=await Promise.all(['REGJERING-NAERINGSREFERANSER-R112.json','REGJERING-MIKRONAERING-REFERANSER-R118.json','REGJERING-NAERINGSUTVIDELSE-R121.json','REGJERING-MATVAREBIBLIOTEK-R123.json'].map(read));
   }
   if(current!==revision)return;
   const r=calculateHarvestNutrition(land,plan,registers);
   if(r.harvest.status!=='hypothetical-edible-harvest'){status.textContent=r.harvest.issues.join(' · ');return;}
   status.textContent='Avstemt hypotetisk avling. Ikke målt forsyning.';
   const p=make('p',fmt(r.harvest.edibleKg)+' kg spiselig mat');p.dataset.harvestOutput='edible';out.append(p);
   for(const c of r.harvest.balances){const details=make('details');details.append(make('summary',c.crop+' · '+fmt(c.grossHarvestKg)+' kg brutto'));for(const [k,v] of Object.entries(c.flows))details.append(make('p',names[k]+': '+fmt(v)+' kg'));for(const x of c.conversions)details.append(make('p',productNames[x.foodId]+': '+fmt(x.edible)+' kg spiselig, '+fmt(x.byproduct)+' kg biprodukt, '+fmt(x.loss)+' kg tap'));out.append(details);}
   if(r.nutrition?.status==='planning-scenario'){
    const nutrients=make('details');nutrients.open=true;nutrients.append(make('summary','35 separate næringsmål'));
    for(const n of r.nutrition.totals){const p=make('p',n.metric+': '+(n.value===null?'Ukjent eller kildeavvik':fmt(n.value)+' '+n.unit));p.dataset.harvestNutrient=n.metric;nutrients.append(p);}out.append(nutrients);
   }
   out.append(make('p','Dette er et hypotetisk masseregnskap, ikke dokumentert produksjon. Fôrtap ved omlegging, arbeidsbehov, faktisk forsyning og selvforsyning er ikke beregnet.'));
  }catch{if(current===revision)status.textContent='Næringsregisteret kunne ikke valideres.';}
 });
 reset();return {reset,show};
}
