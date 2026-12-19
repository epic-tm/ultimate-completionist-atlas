const $=id=>document.getElementById(id),el=(tag,txt='')=>{let e=document.createElement(tag);e.textContent=txt;return e}
paint($('sky'),-1)
const planets=[0,1,3,2,0].map((k,i)=>{let c=el('canvas');paint(c,k);if(i===4)c.style.filter='hue-rotate(135deg)';return c})
let legacy=true,data
function show(){
if(!data)return
$('legacy').classList.toggle('active',legacy);$('box').classList.toggle('active',!legacy)
let names=legacy?['Physical','Mental','Creative','Social','Exploration']:['Physical','Mental','Intellectual','Creative']
let done=0,total=0
$('worlds').replaceChildren()
names.forEach((name,i)=>{
let groups=legacy?archive[i].map((tier,j)=>tier.map(([n,t],k)=>({n,t,won:data.wins.includes([i,j,k].join('-'))}))):[data.core.filter(x=>x.d===i)]
let list=groups.flat(),count=list.filter(x=>x.won).length
total+=list.length;done+=count
let section=el('section'),button=el('button','Explore'),div=el('div'),bar=el('progress')
bar.max=list.length||1;bar.value=count
div.append(el('h2',name),el('small',list.length?count+' / '+list.length+' earned':'No core goals yet'),bar)
section.append(planets[legacy?i:[0,1,3,2][i]],div,button);$('worlds').append(section)
button.onclick=()=>{
let p=$('panel'),close=el('button','Close');close.onclick=()=>p.close()
p.replaceChildren(close,el('h2',name))
if(!list.length)p.append(el('p','No core achievements selected yet.'))
else groups.forEach((g,j)=>{
let block=el('details');block.open=!legacy
block.append(el('summary',(legacy?['Initiate','Challenger','Warrior','Elite','Grandmaster'][j]:'Core')+' · '+g.filter(x=>x.won).length+' / '+g.length))
g.forEach(x=>{let e=el('div');e.className='entry';let b=el('b',(x.won?'✓ Earned · ':'◇ ')+x.n);if(x.won)b.className='won';e.append(b,el('p',x.t));block.append(e)});p.append(block)})
p.showModal();p.scrollTop=0}
})
$('total').textContent=done+' / '+total+' earned'+(total?'   ·   '+Math.floor(100*done/total)+'%':'')
$('note').textContent=legacy?'Original collection • Separate from the final title.':'Only selected core achievements appear here.'
}
async function refresh(){try{let r=await fetch('/progress');if(!r.ok)throw Error();data=await r.json();show()}catch{$('note').textContent='Unable to refresh. Try again later.'}}
$('legacy').onclick=()=>{legacy=true;show()};$('box').onclick=()=>{legacy=false;show()};$('refresh').onclick=refresh;refresh()
