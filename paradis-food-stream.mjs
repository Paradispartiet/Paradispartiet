// R11.4. All masses are integer kg at the SAME specified product boundary.
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const mass=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e12;
const INPUTS=['production','imports','openingStock'];
const OUTPUTS=['exports','closingStock','feed','seed','processingOut','loss','otherNonFood','humanFood'];
const KEYS=[...INPUTS,...OUTPUTS];
const nullResult=()=>({inputKg:null,outputKg:null,unallocatedKg:null,humanFoodKg:null,verifiedHumanFoodKg:null,selfSufficiency:null,localShare:null,actualWorkMinutes:null});
export function reconcileFoodStream(plan={}){
 const issues=[],m=plan.flows??{};
 if(!['scenario','observed'].includes(plan.basis))issues.push('Angi scenario eller dokumentert observasjon');
 if(!['national','local'].includes(plan.scope)||!nonempty(plan.geography)||!nonempty(plan.productId)||!nonempty(plan.weightBasis)||!nonempty(plan.period)||!nonempty(plan.boundary))issues.push('Produkt, vektgrunnlag, geografi, periode og systemgrense må angis');
 if(plan.sameProduct!==true||plan.sameWeightBasis!==true||plan.disjointFlows!==true||plan.stockBoundaryReviewed!==true)issues.push('Produktavgrensning, vektgrunnlag, lagergrense og overlapp må kontrolleres');
 const seen=new Set();
 for(const k of KEYS){
  const r=m[k];
  if(!r||!mass(r.kg)){issues.push(k+': mengde mangler eller er ugyldig');continue;}
  if(!nonempty(r.id)||seen.has(r.id)){issues.push(k+': unik post-ID kreves');}else seen.add(r.id);
  if(r.productId!==plan.productId||r.weightBasis!==plan.weightBasis||r.period!==plan.period||r.geography!==plan.geography||r.boundary!==plan.boundary)issues.push(k+': ikke sammenlignbar avgrensning');
  if(!nonempty(r.note))issues.push(k+': forklaring kreves, også for null');
  if(plan.basis==='observed'&&(!nonempty(r.source)||!nonempty(r.locator)||r.qualityReviewed!==true))issues.push(k+': dokumentasjon og kvalitetskontroll mangler');
 }
 if(Object.keys(m).some(k=>!KEYS.includes(k)))issues.push('Ukjente varestrømmer');
 if(issues.length)return {status:'incomplete',issues,...nullResult()};
 const inputKg=INPUTS.reduce((s,k)=>s+m[k].kg,0),outputKg=OUTPUTS.reduce((s,k)=>s+m[k].kg,0);
 const unallocatedKg=inputKg-outputKg;
 if(unallocatedKg!==0)return {status:unallocatedKg<0?'overallocated':'unallocated',issues:['Varestrømmene er ikke avstemt'],...nullResult(),inputKg,outputKg,unallocatedKg};
 return {status:plan.basis==='observed'?'documented-balance':'scenario-balance',issues:[],...nullResult(),inputKg,outputKg,unallocatedKg:0,humanFoodKg:m.humanFood.kg,verifiedHumanFoodKg:plan.basis==='observed'?m.humanFood.kg:null};
}
// No residual is automatically declared food. Processing output is a separate
// flow at this product boundary, not edible food or output of a new product.
export const foodStreamKeys=Object.freeze([...KEYS]);
