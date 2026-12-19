let seed=433,rand=()=> (seed=seed*16807%2147483647)/2147483647,field=Float32Array.from({length:65536},rand)
function noise(x,y){let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b);let f=(i,j)=>field[(i&255)+256*(j&255)];return (1-b)*((1-a)*f(i,j)+a*f(i+1,j))+b*((1-a)*f(i,j+1)+a*f(i+1,j+1))}
function clouds(x,y){let n=0;for(let v=.54;v>.003;v*=.56){n+=v*noise(x,y);let t=x;x=x*1.73+y;y=y*1.73-t}return n}
function paint(c,k){
let sky=k<0,w=c.width=sky?1500:420,h=c.height=sky?950:w,ctx=c.getContext('2d'),im=ctx.createImageData(w,h),p=im.data
for(let j=0,i=0;j<h;j++)for(let a=0;a<w;a++,i+=4){
let x=a/w*2-1,y=j/h*2-1
if(sky){let n=clouds(x*3+30,y*3),m=clouds(x*5+n*3,y*4+n*2),v=Math.max(0,m-.38)**2*Math.exp(-4*(y+.42*x+n-.62)**2)*100
p[i]=4+v*.45;p[i+1]=9+v*.84;p[i+2]=18+v*1.36;p[i+3]=255;continue}
let r=x*x+y*y;if(r>1)continue
let z=Math.sqrt(1-r),u=x/(z+.79)*3+20*k,v=y/(z+.79)*3
let b=clouds(u,v),m=clouds(u*2+b*3,v*2+b*2),t=k==2?clouds(u*.8,v*6+b+m*.4):m
let l=Math.max(0,-x*.56-y*.67+z*.37),shine=(1-z)**4, f=(.04+l**.76)*(t*.8+Math.max(0,t-.65)*2+rand()*.1)+shine*.67
if(k==0||k==1) f*=t<.62?.48:1.1
let tint=[[255,93,53],[51,158,240],[255,172,66],[164,87,242]][k],glow=240*(shine*.67+Math.max(0,t-.69)*l*2.7)+(1-z)*l*55
for(let q=0;q<3;q++)p[i+q]=tint[q]*f+glow+6+q*3
p[i+3]=255}
ctx.putImageData(im,0,0)
if(sky)for(let i=0;i<3800;i++){let x=rand()*w,y=rand()*h,r=rand()**6;ctx.fillStyle='rgba(215,232,255,'+(.18+rand()*.72)+')';ctx.fillRect(x,y,.6+r*1.3,.6+r*1.3);if(r>.977){ctx.fillStyle='#b8dfff66';ctx.fillRect(x-4,y,10,.7);ctx.fillRect(x,y-4,.7,10)}}
}
