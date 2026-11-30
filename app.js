const $=id=>document.getElementById(id);
let rounds=JSON.parse(localStorage.getItem('aviator_rounds_v1')||'[]');
const fmt=n=>Number(n).toFixed(2)+'x';
function save(){localStorage.setItem('aviator_rounds_v1',JSON.stringify(rounds));render()}
function add(v){const n=Number(v);if(!Number.isFinite(n)||n<1){alert('Enter a valid multiplier of 1.00x or higher.');return}rounds.push(Math.round(n*100)/100);save();$('multiplier').value=''}
$('add').onclick=()=>add($('multiplier').value);
$('multiplier').addEventListener('keydown',e=>{if(e.key==='Enter')add($('multiplier').value)});
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>add(b.dataset.v));
$('clear').onclick=()=>{if(rounds.length&&confirm('Delete all locally saved rounds?')){rounds=[];save()}};
$('target').onchange=render;
$('export').onclick=()=>{if(!rounds.length){alert('No history to export yet.');return}const csv='round,multiplier\\n'+rounds.map((v,i)=>`${i+1},${v.toFixed(2)}`).join('\\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='aviator-history.csv';a.click();URL.revokeObjectURL(a.href)};
function render(){
 const n=rounds.length,sorted=[...rounds].sort((a,b)=>a-b),sum=rounds.reduce((a,b)=>a+b,0);
 $('count').textContent=n;$('average').textContent=n?fmt(sum/n):'—';$('median').textContent=n?fmt(sorted.length%2?sorted[(n-1)/2]:(sorted[n/2-1]+sorted[n/2])/2):'—';$('highest').textContent=n?fmt(Math.max(...rounds)):'—';
 const buckets=[rounds.filter(x=>x<2).length,rounds.filter(x=>x>=2&&x<=5).length,rounds.filter(x=>x>5).length];
 $('distribution').innerHTML=n?buckets.map(v=>`<span style="width:${v/n*100}%"></span>`).join(''):'';
 $('bars').innerHTML=n?rounds.slice(-32).map(v=>`<div class="bar ${v<2?'':v<=5?'mid':'high'}" title="${fmt(v)}" style="height:${Math.max(5,Math.min(100,Math.log(v+1)/Math.log(101)*100))}%"></div>`).join(''):'<p class="muted">Add rounds to see the chart.</p>';
 const target=Number($('target').value),hits=rounds.filter(x=>x>=target).length,rate=n?hits/n*100:0;
 $('hitRate').textContent=n?rate.toFixed(1)+'%':'—';$('hitText').textContent=n?`${hits} of ${n} recorded rounds reached ${target.toFixed(2)}x or higher. This describes only your saved sample.`:'Add at least one round to calculate historical frequency.';
 $('history').innerHTML=n?rounds.slice(-20).reverse().map((v,i)=>`<li class="${v<2?'low':v<=5?'mid':'high'}"><b>${fmt(v)}</b> <span class="muted">— recent round ${n-i}</span></li>`).join(''):'<li class="muted">No rounds recorded yet.</li>';
}
render();
if('serviceWorker' in navigator && location.protocol.startsWith('http')) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));