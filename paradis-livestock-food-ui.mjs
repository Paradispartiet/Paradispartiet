import {readLivestockDeliveries,livestockFoodForms,calculateLivestockNutrition} from './paradis-livestock-food.mjs';
import {readFoodLibrary} from './paradis-food-library.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;},fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:3}).format(n);
const read=async n=>{const r=await fetch('docs/'+n);if(!r.ok)throw Error(n);return r.json();};
const field=(host,key,label,type='number')=>{const l=make('label',label+' '),n=make('input');n.type=type;n.dataset.livestockField=key;if(type==='number'){n.min='0';n.step='any';n.placeholder='Angi, også 0';}l.append(n);host.append(l);return n;};
const num=n=>n.value.trim()===''?null:Number(n.value);
async function init(){
 const [r,p,...regs]=await Promise.all(['REGJERING-ASERAL-HUSDYRLEVERANSER-R129.json','REGJERING-HUSDYR-KILDEPLAN-R129.json','REGJERING-NAERINGSREFERANSER-R112.json','REGJERING-MIKRONAERING-REFERANSER-R118.json','REGJERING-NAERINGSUTVIDELSE-R121.json','REGJERING-MATVAREBIBLIOTEK-R123.json'].map(read));
 const data=readLivestockDeliveries(r,p),lib=readFoodLibrary(...regs),rows=el('livestock-delivery-rows'),host=el('livestock-food-fields'),out=el('livestock-food-result'),status=el('livestock-food-calc-status'),confirm=el('livestock-food-confirm'),calc=el('livestock-food-calculate');
 el('livestock-food-status').textContent='25 numeriske kildeaggregater, ett ukjent felt. Åseral 2025. Ikke spiselig forsyning.';
 const groups=[...data.slaughter,{id:'milk',label:'Kumelk',value:data.milkLiters,unit:'liter'}],fields=new Map();
 for(const g of [...groups,{id:'total',label:'Slakt totalt',value:data.slaughterTotalKg,unit:'kg'},{id:'goatmilk',label:'Geitemelk',value:data.goatMilkLiters,unit:'liter'},{id:'wool',label:'Ull (ikke mat)',value:data.woolKg,unit:'kg'}]){
  const n=make('p',g.label+': '+(g.value===null?'Ukjent':fmt(g.value)+' '+g.unit));n.dataset.livestockDelivery=g.id;rows.append(n);
 }
 const details=make('details');details.append(make('summary','26 originale leveransefelt'));
 for(const f of data.fields)details.append(make('p',f.field+': '+(f.value===null?'Ukjent':fmt(f.value)+' '+f.unit)+' · '+f.numeric+' numeriske, '+f.blank+' tomme'));
 rows.append(details);
 const source=make('a','Godkjent kildeimport');source.href=r.sourceRun;rows.append(source);
 const clear=()=>{out.replaceChildren();status.textContent='Ikke beregnet.';};
 for(const g of groups){
  const box=make('details');box.dataset.livestockGroup=g.id;box.append(make('summary',g.label+' · maks '+fmt(g.value)+' '+g.unit));
  const selected=field(box,'selected','Valgt mengde ('+g.unit+')'),note=field(box,'note','Avgrensning, også ved null','text'),byproduct=field(box,'byproduct','Biprodukt kg'),loss=field(box,'loss','Tap kg'),nonFood=field(box,'nonFood','Ikke-mat kg');
  selected.max=String(g.value);
  const density=g.id==='milk'?field(box,'density','Antatt kg/liter'):null,densityNote=g.id==='milk'?field(box,'densityNote','Tetthetsgrunnlag','text'):null;
  const productHost=make('div'),add=make('button','Legg til spiselig produkt');add.type='button';let serial=0;
  add.addEventListener('click',()=>{
   if(productHost.children.length>=50)return;
   const item=make('fieldset');item.dataset.livestockProduct=String(++serial);
   const select=make('select');select.dataset.livestockField='foodId';const empty=make('option','Velg eksakt vareform');empty.value='';select.append(empty);
   for(const id of livestockFoodForms[g.id]){const f=lib.profiles.find(x=>x.id===id);if(!f)throw Error('Manglende matvareprofil');const o=make('option',f.name);o.value=id;select.append(o);}
   item.append(select);field(item,'kg','Spiselig kg');field(item,'mapping','Begrunn samsvar med vareformen','text');
   const l=make('label'),check=make('input');check.type='checkbox';check.dataset.livestockField='sameForm';l.append(check,document.createTextNode(' Vareformen samsvarer.'));item.append(l);
   const remove=make('button','Fjern produkt');remove.type='button';remove.addEventListener('click',()=>{item.remove();clear();});item.append(remove);productHost.append(item);clear();
  });
  add.disabled=livestockFoodForms[g.id].length===0;
  box.append(productHost,add);if(add.disabled)box.append(make('p','Ingen egnet matvareprofil; spiselig produkt kan ikke beregnes for denne gruppen.'));
  host.append(box);fields.set(g.id,{selected,note,byproduct,loss,nonFood,density,densityNote,productHost});
 }
 host.addEventListener('input',clear);host.addEventListener('change',clear);confirm.addEventListener('change',clear);
 calc.addEventListener('click',()=>{
  clear();const allocations={};
  for(const [id,f] of fields){allocations[id]={selectedQuantity:num(f.selected),note:f.note.value,byproductKg:num(f.byproduct),lossKg:num(f.loss),nonFoodKg:num(f.nonFood),kgPerLiter:f.density?num(f.density):null,densityNote:f.densityNote?.value,products:[...f.productHost.children].map(n=>{const get=k=>n.querySelector('[data-livestock-field="'+k+'"]');return {id:n.dataset.livestockProduct,foodId:get('foodId').value,kg:num(get('kg')),mappingNote:get('mapping').value,sameFoodForm:get('sameForm').checked};})};}
  const plan={basis:'scenario',period:'2025',geography:'Åseral – illustrativt',boundary:'Utvalgte leveranser, foredling uten tilført masse',sameDeliveryPeriod:confirm.checked,disjointInputs:confirm.checked,disjointOutputs:confirm.checked,noAddedMass:confirm.checked,allocations};
  try{
   const result=calculateLivestockNutrition(data,plan,regs);
   if(result.food.status!=='hypothetical-livestock-food'){status.textContent=result.food.issues.join(' · ');return;}
   status.textContent='Avstemt hypotetisk foredling – ikke dokumentert lokal forsyning.';
   const n=make('p',fmt(result.food.edibleKg)+' kg spiselig mat');n.dataset.livestockResult='edible';out.append(n);
   if(result.nutrition?.status==='planning-scenario'){const d=make('details');d.open=true;d.append(make('summary','35 separate næringsmål'));for(const x of result.nutrition.totals){const n=make('p',x.metric+': '+(x.value===null?'Ukjent':fmt(x.value)+' '+x.unit));n.dataset.livestockNutrient=x.metric;d.append(n);}out.append(d);}
   out.append(make('p','Ukjent geitemelk og ull inngår ikke. Ingen målt spiselig produksjon, selvforsyning eller arbeidsinnsats beregnet.'));
  }catch{status.textContent='Næringsberegningen kunne ikke valideres.';}
 });
 confirm.disabled=false;calc.disabled=false;
}
init().catch(()=>{el('livestock-food-status').textContent='Leveranseregisteret kunne ikke avstemmes.';});
