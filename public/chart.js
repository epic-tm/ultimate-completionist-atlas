const $=s=>document.getElementById(s),names=['Physical','Mental','Creative','Social','Exploration'],tiers25=['Initiate','Challenger','Warrior','Elite','Grandmaster'],el=(tag,txt,cls)=>{let e=document.createElement(tag);e.className=cls||'';e.textContent=txt;return e},btn=(txt,fn,cls)=>{let e=el('button',txt,cls);e.onclick=fn;return e},panel=$('panel')
let box=false,d=-1,t=-1,x=0,y=0,z=1,rev,db,busy=false,audio=false,ac,timer
let planets=Array.from({length:5},(_,i)=>{let c=el('canvas','');paint(c,i%4);return c})
paint($('sky'),-1)
function msg(s){$('message').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('message').textContent='',3200)}
function tone(f){if(!audio)return;ac??=new AudioContext();let o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.frequency.value=f;g.gain.value=.04;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.25);o.start();o.stop(ac.currentTime+.26)}
function dialog(title,...kids){panel.replaceChildren(el('div','','head'),...kids);panel.firstChild.append(el('h2',title),btn('✕',()=>panel.close()));panel.showModal();panel.scrollTop=0}
async function sync(){let before=rev;let r=await fetch('/sync');if(!r.ok)throw Error();let v=await r.json();if(before!==rev)return;rev=v.rev;db=v.data||{wins:{},plan:goals,audit:{}};draw()}
async function change(fn,cb){
if(busy)return msg('Saving…');busy=true
try{let data=structuredClone(db);fn(data);let r=await fetch('/sync',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({rev,data})})
if(!r.ok){if(r.status===409){panel.close();await sync();return msg('Another device saved first. Review and retry.')}throw Error()}
rev=(await r.json()).rev;db=data;panel.close();draw();tone(790);if(cb)cb();msg('Saved')
}catch{msg('Save failed. Check connection and reload.')}finally{busy=false}}
function go(i=-1,j=-1){$('space').getAnimations().forEach(a=>a.cancel());if(i>=0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('space').animate([{scale:.68,opacity:.35},{scale:1,opacity:1}],{duration:420,easing:'ease-out'});panel.close();d=i;t=j;x=y=0;z=1;tone(420);draw()}
function pos(){ $('space').style.transform='translate('+x+'px,'+y+'px) scale('+z+')'}
function zoom(f,px=0,py=0){let a=Math.max(.65,Math.min(z*f,3.8));x=px-(px-x)*a/z;y=py-(py-y)*a/z;z=a;pos()}
$('up').onclick=()=>zoom(1.25);$('down').onclick=()=>zoom(.8);$('center').onclick=()=>{x=y=0;z=1;pos()}
let drag
$('view').onwheel=e=>{e.preventDefault();let r=$('space').getBoundingClientRect();zoom(e.deltaY<0?1.14:.88,e.clientX-r.left-r.width/2+x,e.clientY-r.top-r.height/2+y)}
$('view').onpointerdown=e=>{if(e.target.closest('button'))return;drag=[e.clientX-x,e.clientY-y]}
onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];pos()}}
onpointerup=onpointercancel=()=>drag=null
$('sound').onclick=()=>{audio=!audio;$('sound').textContent=audio?'Audio on':'Audio off';tone(530)}
$('a').onclick=()=>{box=false;go()};$('b').onclick=()=>{box=true;go()};$('audit').onclick=()=>audit()
function orbit(i,n,r=385,h=235,phase=-Math.PI/2){let a=i*2*Math.PI/n+phase;return [500+r*Math.cos(a),335+h*Math.sin(a)]}
function spot(pt,cls,name,sub,fn,planet){
let b=btn('',fn,'body '+cls);b.style.left=pt[0]/10+'%';b.style.top=pt[1]/6.8+'%';b.setAttribute('aria-label',name+' '+sub)
if(planet!=null){let k=box?planet:[0,1,3,2,4][planet];b.style.setProperty('--glow',(colors[k%4])+'66');b.append(planets[k]);planets[k].style.filter=k===4?'hue-rotate(135deg)':'';if(k==2){b.classList.add('ring');b.append(el('i',''))}}
else if(cls.includes('node'))b.append(el('i',''))
let label=el('label',name);if(sub)label.append(el('em',sub));b.append(label);b.onmouseenter=()=>tone(330);$('stars').append(b);return b}
function count(i,j){return Object.keys(db.wins).filter(k=>k.startsWith(i+'-'+(j==null?'':j+'-'))).length}
function draw(){
pos();let list=box?domains:names,N=list.length,home=d<0,inner=t>=0
$('stars').replaceChildren();$('a').classList.toggle('active',!box);$('b').classList.toggle('active',box)
$('crumb').textContent=box?'PERSONAL • 2027':'ARCHIVE • 2025'
$('title').textContent=home?(box?'The Box':'Origin system'):inner?tiers25[t]:list[d]
let a=box?db.plan.filter(g=>(home||g.d===d)&&[1,2].includes(g.s)):[],won=box?a.filter(g=>g.s==2).length:home?Object.keys(db.wins).length:count(d,inner?t:null),total=box?a.length:home?500:inner?20:100
$('summary').textContent=won+' / '+total+(box?' core earned':' completed');$('bar').max=total||1;$('bar').value=won
let action=$('action');action.textContent=home?(box?'Review drafts':'Find a mission'):'← '+(inner?list[d]:'System');action.onclick=()=>home?(box?plans():find()):go(inner?d:-1)
let svg='',line=(p,q)=>svg+='<path stroke="#bce9ff66" d="M'+p.join(' ')+'L'+q.join(' ')+'"/>'
for(let r of [110,210,310,410,470])svg+='<ellipse cx="500" cy="335" rx="'+r+'" ry="'+r*.64+'" stroke-dasharray="'+(r%3?'3 6':'0')+'"/>'
if(home){
let pts=box?[[220,132],[780,132],[220,500],[780,500]]:[[170,226],[500,96],[836,226],[750,489],[250,489]]
spot([500,335],box?'cube':'sun',box?'Junction':'Core',box?'Final title':'5 domains',box?finalTitle:overview)
pts.forEach((p,i)=>{line([500,335],p);line(p,pts[box?[1,3,0,2][i]:(i+1)%N]);if(!box){for(let j=0;j<5;j++){let th=2*Math.PI*j/5-.65;let q=[p[0]+87*Math.cos(th),p[1]+87*Math.sin(th)];if(th>1&&th<2.1)q=[p[0]-75,p[1]+55];line(p,q);let mini=spot(q,'node mini'+(count(i,j)==20?' earned':''),'','',()=>go(i,j));mini.title=list[i]+' • '+tiers25[j];mini.setAttribute('aria-label',mini.title)}}
let s=box?db.plan.filter(g=>g.d===i):[]
spot(p,'world',list[i],box?s.filter(g=>g.s===0).length+' drafts':count(i)+' / 100',()=>go(i),i)})
}else{
spot([500,335],'world',list[d],box?'Review goals':inner?'All tiers':'Junction',()=>box?plans(d):inner?go(d):junction(),d)
if(!box&&!inner){
let pts=tiers25.map((_,i)=>orbit(i,5,360,234));pts.forEach((p,j)=>{line(p,pts[(j+1)%5]);line([500,335],p);spot(p,'node tier'+(count(d,j)==20?' earned':''),tiers25[j],count(d,j)+' / 20',()=>go(d,j))})
}else{
let arr=box?db.plan.map((g,i)=>({...g,i})).filter(g=>g.d==d&&g.s!==3):archive[d][t]
let pts=arr.map((_,i)=>orbit(i,arr.length,407,256))
arr.forEach((v,i)=>{let win=box?v.s===2:db.wins[d+'-'+t+'-'+i];line(pts[i],pts[(i+1)%arr.length]);let b=spot(pts[i],'node'+(win?' earned':''),String(i+1).padStart(2,'0'),'',()=>box?edit(v.i):mission(d,t,i));let title=box?v.n:v[0];b.title=title;b.setAttribute('aria-label',title);b.onmouseenter=b.onfocus=()=>msg(title);b.onmouseleave=()=>msg('')})
}}
$('paths').innerHTML=svg}
function row(name,...buttons){let e=el('div','','row');e.append(el('b',name),...buttons);return e}
function overview(){dialog('Origin • 2025',el('p','Your original 500 challenges. Select a planet, a tier and a numbered mission. All tiers can be explored. The archive is separate from the four-domain Box.'),...names.map((n,i)=>row(n,btn(count(i)+' / 100 →',()=>go(i)))))}
function junction(){let i=d;dialog(names[i]+' junction',el('p',count(i)===100?'Junction complete':'Complete all five tiers to light this junction. You can visit other planets at any time.'),...tiers25.map((n,j)=>row(n,btn(count(i,j)+' / 20 →',()=>go(i,j)))))}
function mission(i,j,k){let [n,desc]=archive[i][j][k],id=[i,j,k].join('-'),when=db.wins[id];dialog(n,el('small',names[i]+' • '+tiers25[j]+' • '+(k+1)),el('p',desc),el('p',when?'Completed '+when:'Original 2025 draft • Review suitability before attempting.'),btn(when?'Undo completion':'Mark complete',()=>change(v=>{if(when)delete v.wins[id];else v.wins[id]=new Date().toISOString().slice(0,10)}),'primary'),btn('Locate',()=>go(i,j)))}
function find(){let input=el('input',''),results=el('div','');input.placeholder='Search 500 original achievements';function search(){results.replaceChildren();let matches=0;archive.forEach((p,i)=>p.forEach((u,j)=>u.forEach(([n,r],k)=>{if((n+' '+r+' '+names[i]).toLowerCase().includes(input.value.toLowerCase())){matches++;results.append(row(n,btn(names[i]+' • '+(j+1),()=>mission(i,j,k))))}})));if(!matches)results.textContent='No matches'}dialog('Mission archive',input,results);search();input.oninput=search;input.focus()}
function plans(i=-1){dialog(i<0?'All achievements':domains[i],btn('+ New achievement',()=>edit(-1,i)),...db.plan.flatMap((g,k)=>i<0||g.d===i?[row(g.n,btn(['Draft','Core','Earned','Set aside'][g.s]+' ›',()=>edit(k)))]:[]))}
function select(arr,k){let s=el('select','');arr.forEach((n,j)=>s.add(new Option(n,j,false,k==j)));return s}
function edit(k,i=0){let g=db.plan[k]||{d:Math.max(i,0),n:'',t:'',s:0},n=el('input',''),u=el('textarea',''),dom=select(domains,g.d),state=select(['Draft','Core','Earned','Set aside'],g.s);n.value=g.n;n.placeholder='Achievement name';u.value=g.t;u.rows=4;u.placeholder='What earns this achievement?';dialog('Achievement',n,u,row('Domain',dom),row('Status',state),btn('Save',()=>{if(!n.value.trim()||!u.value.trim())return n.value.trim()?u.focus():n.focus();change(v=>v.plan[k<0?v.plan.length:k]={n:n.value.trim(),t:u.value.trim(),d:+dom.value,s:+state.value})},'primary'),btn('All goals',()=>plans()))}
function finalTitle(){let ok=domains.every((_,i)=>db.plan.some(g=>g.d===i&&g.s===2))&&db.plan.every(g=>g.s>=2);dialog('The One Who Remained Human',el('small',ok?'Unlocked':'Locked'),el('p','In an age where mankind could delegate everything, one chose to experience it all.'),el('p','Resolve every draft and earn all core goals, with at least one per domain. The 2025 archive is optional.'),btn('Review goals',()=>plans()))}
function audit(i=0,offset=0){let picker=select(domains,i);picker.onchange=()=>audit(+picker.value);let a=skills.filter(g=>g.d===i);dialog('Skill audit',picker,el('p',Object.keys(db.audit).length+' / '+skills.length+' reviewed. Suggestions are editable. Remove hides a skill from your plans without deleting it.'),...a.slice(offset,offset+6).map(g=>{let s=select([...tiers,'Unreviewed'],db.audit[g.n]??4);s.onchange=()=>change(v=>{if(s.value==4)delete v.audit[g.n];else v.audit[g.n]=+s.value},()=>audit(i,offset));return row(g.n+' · '+tiers[g.r]+'?',s)}),btn('← Previous',()=>audit(i,Math.max(0,offset-6))),btn('Next →',()=>offset+6<a.length?audit(i,offset+6):audit((i+1)%4)))}
$('account').onclick=()=>{let file=el('input','');file.type='file';file.accept='.json';file.onchange=async()=>{try{let v=JSON.parse(await file.files[0].text());if(!v.wins||!v.audit||!Array.isArray(v.plan)||!v.plan.every(g=>typeof g.n==='string'&&typeof g.t==='string'&&domains[g.d]&&[0,1,2,3].includes(g.s)))throw Error();if(confirm('Replace your current progress?'))change(o=>Object.assign(o,{wins:v.wins,plan:v.plan,audit:v.audit}))}catch{alert('Select an Origin backup.')}};dialog('Epic • Progress',el('p','Open the same private Codespace on every device. Export before deleting the Codespace.'),btn('Download backup',()=>{let a=el('a','');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='Origin.json';a.click()}),el('p','Restore a backup'),file)}
onkeydown=e=>{if(!panel.open&&e.key==='Escape')go(t>=0?d:-1)}
sync().catch(()=>msg('Start the private server and reload.'))
onfocus=()=>{if(db&&!panel.open&&!busy)sync().catch(()=>msg('Offline'))}
