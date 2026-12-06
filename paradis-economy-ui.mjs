import {sectors,fields,calculateEconomy,parseMillions} from './paradis-economy.mjs';
import {scopeFor} from './paradis-shared.mjs';
import {shared,persist,showShared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id);
const fmt=n=>n===null?'–':(n/1e6).toLocaleString('nb-NO',{maximumFractionDigits:3});
const scope=scopeFor(shared);
const rows=scope.economy;
const notes=scope.economyNotes;let active=sectors[0][0];
const controls=new Map();
for(const [id,name] of sectors){const option=document.createElement('option');option.value=id;option.textContent=name;el('sector').append(option);}
for(const [key,label] of fields){const wrapper=document.createElement('label');wrapper.textContent=label;const input=document.createElement('input');input.type='text';input.inputMode='decimal';input.id='econ-'+key;input.autocomplete='off';input.placeholder='Ukjent';wrapper.append(input);el('fields').append(wrapper);controls.set(key,input);input.addEventListener('input',()=>{rows[active][key]=input.value;persist();render();});}
function numeric(){return Object.fromEntries(sectors.map(([id])=>[id,Object.fromEntries(fields.map(([key])=>[key,parseMillions(rows[id][key]??'')]))]));}
function render(){
 const state=calculateEconomy(numeric());const chosen=state.detail.find(row=>row.id===active);
 for(const [key,input] of controls)input.setAttribute('aria-invalid',String(chosen.invalid?.includes(key)??false));
 el('complete').textContent=state.complete+' / '+sectors.length;
 for(const [id,k] of [['annual-gap','annualGap'],['investment-gap','investmentGap'],['year-gap','yearGap'],['operating-change','operatingChange'],['funding-before','fundingBefore'],['steady-change','steadyOperatingChange']])el(id).textContent=fmt(state.totals?.[k]??null);
 const overview=el('overview');overview.replaceChildren();
 for(const row of state.detail){const button=document.createElement('button');button.type='button';button.className='econ-row';button.setAttribute('aria-current',String(row.id===active));const name=document.createElement('span');name.textContent=row.name;const value=document.createElement('span');value.textContent=row.complete?fmt(row.yearGap)+' mill. kr':row.invalid.length?'Ugyldig beløp':row.missing.length+' ukjent';button.append(name,value);button.addEventListener('click',()=>{select(row.id);el('sector').focus();});overview.append(button);}
 el('result-status').textContent=state.totals?'Alle sektorer er utfylt. Beregnet scenario, ikke dokumentert finansiering.':'Samlet merbehov kan ikke beregnes: '+(sectors.length-state.complete)+' sektorer mangler gyldige tall.';
}
function select(id){active=id;el('sector').value=id;for(const [key,input] of controls)input.value=rows[id][key]??'';el('notes').value=notes[id]??'';render();}
el('sector').addEventListener('change',()=>select(el('sector').value));el('notes').addEventListener('input',()=>{notes[active]=el('notes').value;persist();});
el('clear').addEventListener('click',()=>{for(const [id] of sectors){rows[id]={};delete notes[id];}persist();select(sectors[0][0]);});
showShared();
select(active);
