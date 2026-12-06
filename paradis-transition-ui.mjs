import {moneyFields,calculateTransition,parseMillions,parseHours} from './paradis-transition.mjs';
import {scopeFor,economicsReference,transferEconomy,splitMatches} from './paradis-shared.mjs';
import {shared,persist,showShared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id);
const scope=scopeFor(shared),rows=scope.transition;
const controls=new Map();let count=scope.duration,active=0;
const fmt=n=>n==null?'–':(n/1e6).toLocaleString('nb-NO',{maximumFractionDigits:3})+' mill. kr';
const hours=n=>n==null?'–':n.toLocaleString('nb-NO')+' t';
function options(select,n){select.replaceChildren();for(let i=1;i<=n;i++){const o=document.createElement('option');o.value=i;o.textContent=i+' år';if(select.id==='year')o.textContent='År '+i;select.append(o);}}
options(el('duration'),10);options(el('year'),count);el('duration').value=count;
const fields=[...moneyFields,['hoursAvailable','Netto tilgjengelige timer'],['hoursRequired','Nødvendige timer']];
for(const [key,label] of fields){const wrap=document.createElement('label');wrap.textContent=label;const input=document.createElement('input');input.type='text';input.inputMode=key.startsWith('hours')?'numeric':'decimal';input.id='tr-'+key;input.autocomplete='off';input.placeholder='Ukjent';wrap.append(input);el(key.startsWith('hours')?'labor':'money').append(wrap);controls.set(key,input);input.addEventListener('input',()=>{rows[active][key]=input.value;persist();render();});}
function numeric(){return rows.slice(0,count).map(row=>({...Object.fromEntries(fields.map(([key])=>[key,(key.startsWith('hours')?parseHours:parseMillions)(row[key]??'')])),protection:row.protection===true}));}
function render(){
 const state=calculateTransition(numeric()),tot=state.totals,selected=state.detail[active];
 const ref=economicsReference(scope),match=splitMatches(ref,rows[active]);
 el('v2-reference').textContent=ref.values?'V2: Ny drift '+fmt(ref.values.newOps)+'; inntektsendring '+fmt(ref.values.revenueChange)+'. Fordeling i valgt år: '+(match===null?'ikke avklart':match?'samsvarer med V2':'avviker fra V2 (kontroller avgrensning)')+'.':'V2: '+ref.complete+' / 9 sektorer utfylt.';
 el('import-v2').disabled=!ref.values;
 for(const [key,input] of controls){const h=key.startsWith('hours')?parseHours(input.value):null;input.setAttribute('aria-invalid',String(selected.invalid.includes(key)||(h!==null&&(!Number.isSafeInteger(h)||h<0||h>1e9))));}
 el('complete').textContent=state.complete+' / '+count;
 for(const [id,key] of [['before','beforeDebt'],['total','cumulativeCashGap'],['debt','endingNewDebt'],['peak','peakAnnualCashGap']])el(id).textContent=fmt(tot?.[key]);
 el('steady').textContent=fmt(state.detail.at(-1).steadyOperatingChange);
 const timeline=el('timeline');timeline.replaceChildren();
 for(const y of state.detail){const item=document.createElement('div');item.className='transition-row';item.setAttribute('aria-current',String(y.year===active+1));const button=document.createElement('button');button.type='button';button.textContent='År '+y.year+' – '+(y.complete?'utfylt':y.missing.length+' ukjent, '+y.invalid.length+' ugyldig');button.addEventListener('click',()=>{select(y.year-1);el('year').focus();});item.append(button);
 for(const [label,value] of [['Før lån og avdrag',fmt(y.beforeDebt)],['Etter lån og avdrag',fmt(y.cashGap)],['Gjeld ved årsslutt',fmt(y.debt)],['Akkumulert merbehov',fmt(y.cumulative)],['Timebalanse',hours(y.labor?.margin)],['Rettigheter',y.protection?'Forutsatt beholdt':'Ikke avklart']]){const span=document.createElement('span');span.textContent=label;const strong=document.createElement('strong');strong.textContent=value;span.append(strong);item.append(span);}
 if(y.debtError){const warning=document.createElement('small');warning.textContent='Avdrag overstiger tilgjengelig ny gjeld.';item.append(warning);}timeline.append(item);}
 el('status').textContent=tot?'Alle år har gyldige økonomitall. Scenario, ikke verifisert.':'Samlet resultat holdes tilbake: ukjente/ugyldige beløp eller inkonsistent gjeldsforløp.';
 el('gate').textContent=state.readiness?'Grunnkontroll bestått i scenarioet: alle år har økonomitall, tilstrekkelig timevolum og forutsetning om videreførte rettigheter. Ingen faktisk gjennomførbarhet er dokumentert.':'Ikke avklart: ett eller flere år mangler gyldige økonomitall, tilstrekkelig arbeidskapasitet eller forutsetning om videreførte rettigheter.';
}
function select(index){active=index;el('year').value=index+1;for(const [key,input] of controls)input.value=rows[index][key]??'';el('protection').checked=rows[index].protection===true;el('notes').value=rows[index].notes??'';render();}
el('duration').addEventListener('change',()=>{count=Number(el('duration').value);scope.duration=count;persist();options(el('year'),count);select(Math.min(active,count-1));});
el('year').addEventListener('change',()=>select(Number(el('year').value)-1));
el('protection').addEventListener('change',()=>{rows[active].protection=el('protection').checked;persist();render();});
el('notes').addEventListener('input',()=>{rows[active].notes=el('notes').value;persist();});
el('clear').addEventListener('click',()=>{for(let i=0;i<10;i++)rows[i]={};count=5;scope.duration=count;persist();el('duration').value=count;options(el('year'),count);select(0);});
el('import-v2').addEventListener('click',()=>{const result=transferEconomy(scope,rows[active]);if(result.ok){persist();select(active);}el('import-status').textContent=result.reason;});
showShared();
select(0);
