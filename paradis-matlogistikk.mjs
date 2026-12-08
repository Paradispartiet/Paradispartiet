import {readFoodReference} from './paradis-food-reference.mjs';
export function logisticsReference(data){
 const m=readFoodReference(data);
 const ids=['M01','M04','M33','M34','M41','M42'];
 const rows=ids.map(id=>m.rows.find(r=>r.id===id));
 if(rows.some(r=>!r||r.period!=='2025'))throw Error('Ugyldig referanseperiode');
 return {rows,localFoodCoverage:null,actualRouteKm:null,actualTransportHours:null,actualFuelLitres:null};
}
const valid=(v,max=1e9)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
export function compareRoutes(plan={}){
 const issues=[],before=plan.before??{},after=plan.after??{};
 if(!['milk','slaughter','other'].includes(plan.stream)||typeof plan.boundary!=='string'||!plan.boundary.trim()||typeof plan.period!=='string'||!plan.period.trim())issues.push('Varestrøm, systemgrense og sammenlignbart årsgrunnlag');
 if(plan.sameDelivery!==true||plan.qualityProtected!==true||plan.overlapReviewed!==true)issues.push('Likeverdig leveranse, kvalitet og overlappskontroll');
 for(const [label,row] of [['Før',before],['Etter',after]]){
  for(const [k,max] of [['delivered',1e9],['trips',1e6],['km',1e8],['minutes',1e9],['fuelDecilitres',1e9]]){
   if(!valid(row[k],max))issues.push(label+': '+k+' mangler eller er ugyldig');
  }
  if(valid(row.delivered)&&valid(row.trips)&&row.delivered>0&&row.trips===0)issues.push(label+': positiv transportmengde krever turer');
  if(valid(row.trips)&&valid(row.km)&&row.trips>0&&row.km===0)issues.push(label+': positivt antall turer krever kjørelengde');
  if(row.trips===0&&(row.km>0||row.minutes>0||row.fuelDecilitres>0))issues.push(label+': ressursbruk uten registrerte turer');
 }
 if(valid(before.delivered)&&valid(after.delivered)&&(before.delivered===0||before.delivered!==after.delivered))issues.push('Leveransemengden må være positiv og lik før og etter');
 if(issues.length)return {status:'incomplete',issues,totals:null};
 return {status:'scenario',unit:plan.stream==='milk'?'liter':'kg',delivered:before.delivered,totals:{tripReduction:before.trips-after.trips,kmReduction:before.km-after.km,minuteReduction:before.minutes-after.minutes,fuelDecilitreReduction:before.fuelDecilitres-after.fuelDecilitres},verifiedGain:null,availableWorkMinutes:null,netGainNok:null,localFoodCoverage:null};
}
