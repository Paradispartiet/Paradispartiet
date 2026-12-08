export const competenceFields=[["demand","Behov for kvalifisert tjenestearbeid (min)"],["before","Eksisterende kvalifisert kapasitet før (min)"],["retained","Kvalifisert kapasitet etter, før mentorfratrekk (min)"],["mentoring","Mentorarbeid fra eksisterende fagkapasitet (min)"],["enrolled","Deltakere i opplæring"],["passed","Deltakere som oppfyller fagkrav etter opplæring"],["learning","Samlet opplæringstid, deltakere (min)"],["newService","Samlet kvalifisert tjenestetid fra nye deltakere etter godkjenning (min)"],["participantBudget","Samlet avstemt deltakerbudsjett i analyseperioden (min)"]];
const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
export function compareCompetence(p={}){
 const issues=[];
 for(const k of ['task','qualification','boundary','period','source'])if(typeof p[k]!=='string'||!p[k].trim())issues.push('Mangler '+k);
 for(const k of ['qualified','voluntary','disjoint','protected'])if(p[k]!==true)issues.push('Bekreftelse mangler: '+k);
 for(const [k] of competenceFields)if(!int(p[k],['enrolled','passed'].includes(k)?1000000:1e12))issues.push(k+' mangler eller er ugyldig');
 if(int(p.passed,1e6)&&int(p.enrolled,1e6)&&p.passed>p.enrolled)issues.push('Godkjente overstiger deltakere');
 if(int(p.mentoring,1e12)&&int(p.retained,1e12)&&p.mentoring>p.retained)issues.push('Mentortid overstiger eksisterende fagkapasitet');
 if(p.enrolled===0&&(p.learning>0||p.newService>0||p.mentoring>0||p.participantBudget>0))issues.push('Deltakerinnsats uten deltakere');
 if(p.passed===0&&p.newService>0)issues.push('Ingen godkjente deltakere kan levere ny kvalifisert tjenestetid');
 if(int(p.learning,1e12)&&int(p.newService,1e12)&&int(p.participantBudget,1e12)&&p.learning+p.newService>p.participantBudget)issues.push('Opplæring og tjenestetid overstiger deltakerbudsjett');
 if(issues.length)return {status:'incomplete',issues,totals:null};
 const capacity=p.retained-p.mentoring+p.newService,coveredBefore=Math.min(p.before,p.demand),coveredAfter=Math.min(capacity,p.demand);
 return {status:'scenario',issues:[],totals:{beforeCapacity:p.before,afterCapacity:capacity,coveredBefore,coveredAfter,gapBefore:p.demand-coveredBefore,gapAfter:p.demand-coveredAfter,coverageChange:coveredAfter-coveredBefore,learningMinutes:p.learning,mentorMinutes:p.mentoring,trainingMinutes:p.learning+p.mentoring,unusedParticipantBudget:p.participantBudget-p.learning-p.newService},coverageBefore:p.demand?coveredBefore/p.demand:null,coverageAfter:p.demand?coveredAfter/p.demand:null,actualQualifiedCapacity:null,availableWorkMinutes:null,verifiedSavingsNok:null};
}
