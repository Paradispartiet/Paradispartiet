export const annualFields=[['cases','Saker mottatt'],['completed','Ferdigbehandlede saker'],['rework','Ferdigbehandlede saker med omarbeiding'],['processing','Saksbehandling og registrering (min)'],['support','Brukerstøtte og koordinering (min)'],['technical','IT-drift, sikkerhet og kontroll (min)'],['user','Brukernes aktive tidsbruk (min)'],['cash','Avgrensede driftsutbetalinger (kr)']];
export const changeFields=[['staff','Ekstra arbeid til innføring og migrering (min)'],['user','Ekstra brukerarbeid ved innføring (min)'],['cash','Ekstra overgangs- og investeringsutbetalinger (kr)']];
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e12;
const staff=x=>x.processing+x.support+x.technical;
export function compareDigital(p={}){
 const issues=[];
 for(const k of ['process','boundary','beforePeriod','afterPeriod','transitionPeriod','source'])if(typeof p[k]!=='string'||!p[k].trim())issues.push('Mangler '+k);
 if(!Number.isSafeInteger(p.priceYear)||p.priceYear<1900||p.priceYear>2200)issues.push('Mangler gyldig prisår');
 for(const k of ['equalScope','rights','privacy','access','disjoint'])if(p[k]!==true)issues.push('Bekreftelse mangler: '+k);
 for(const side of ['before','after']){
  const x=p[side]??{};
  for(const [k] of annualFields)if(!valid(x[k]))issues.push(side+': '+k);
  if(valid(x.rework)&&valid(x.completed)&&x.rework>x.completed)issues.push(side+': omarbeidede saker overstiger ferdigbehandlede');
 }
 for(const [k] of changeFields)if(!valid(p.transition?.[k]))issues.push('Overgang: '+k);
 const a=p.before??{},b=p.after??{};
 if(valid(a.cases)&&valid(b.cases)&&(a.cases===0||a.cases!==b.cases))issues.push('Mottatt saksmengde må være positiv og lik');
 if(valid(a.completed)&&valid(b.completed)&&(a.completed===0||a.completed!==b.completed))issues.push('Ferdigbehandlet saksmengde må være positiv og lik');
 if(valid(a.rework)&&valid(b.rework)&&b.rework>a.rework)issues.push('Omarbeiding øker – kvalitetsavvik må avklares før gevinst beregnes');
 if(issues.length)return {status:'incomplete',issues,totals:null};
 const staffGain=staff(a)-staff(b),userGain=a.user-b.user,cashGain=a.cash-b.cash;
 return {status:'scenario',issues:[],before:{staffMinutes:staff(a),userMinutes:a.user,totalMinutes:staff(a)+a.user},after:{staffMinutes:staff(b),userMinutes:b.user,totalMinutes:staff(b)+b.user},totals:{staffGain,userGain,totalGain:staffGain+userGain,cashGain,yearStaffGain:staffGain-p.transition.staff,yearUserGain:userGain-p.transition.user,yearTotalGain:staffGain+userGain-p.transition.staff-p.transition.user,yearCashGain:cashGain-p.transition.cash,reworkReduction:a.rework-b.rework},warnings:[...(userGain<0?['Økt brukerarbeid: mulig arbeidsforskyvning']:[]),...(staffGain<0?['Økt arbeid i tjenesteproduksjonen']:[])],verifiedGain:null,availableWorkMinutes:null};
}
