export function scenario(input){
  const limits={population:[100,10000],participants:[0,100],hours:[10,15],weeks:[1,52],energy:[40,100],kcal:[2300,2600]};
  for(const [key,[lo,hi]] of Object.entries(limits)){const v=input[key];if(typeof v!=="number"||!Number.isFinite(v)||v<lo||v>hi)throw RangeError(key);}
  for(const key of ["population","weeks"])if(!Number.isInteger(input[key]))throw RangeError(key);
  const {population,participants,hours,weeks,energy,kcal}=input;
  const contributors=Math.floor(population*participants/100);
  const annualHours=contributors*hours*weeks, area=population*60;
  const health=803500000*population/5627400,education=319600000*population/5627400;
  const shares=[["Bolig",.225],["Mat",.225],["Helse og omsorg",.275],["Utdanning",.125],["Drift og beredskap",.15]];
  return {contributors,annualHours,area,foodKcal:population*kcal*365,homeEnergyKwh:area*energy,health,education,remaining:annualHours-health-education,allocation:shares.map(([name,share])=>({name,hours:annualHours*share,share})),healthPublicNok:391954e6*population/5627400,educationPublicNok:254554e6*population/5627400};
}
export const defaults={"population":1000,"participants":62,"hours":12.5,"weeks":52,"energy":60,"kcal":2450};
