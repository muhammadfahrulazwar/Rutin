const fs=require('fs'),{chromium}=require('playwright'),{spawn}=require('child_process')
;(async()=>{
const browser=await chromium.launch({channel:'msedge'})
try{
const p=await browser.newPage()
await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html')
await p.setContent('<style>@font-face{font-family:J;src:url(node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff2)}</style><canvas width="1920" height="1080"></canvas>')
await p.evaluate(async sources=>{
await document.fonts.load('90px J')
let imgs=await Promise.all(['07-habit-baru','03-timeline','04-sesi-fokus','05-statistik','icon-light'].map(async n=>{let im=new Image;im.src=sources[n];await im.decode();return im}))
let c=document.querySelector('canvas'),g=c.getContext('2d'),coral='#ff5937',mint='#27bdae',ink='#141416',W=1920,H=1080
function box(x,y,w,h,r,color){g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function text(s,x,y,size,col,max=1600){g.font=size+'px J';g.fillStyle=col;g.fillText(s,x,y,max)}
function ball(x,y,r,color){let a=g.createRadialGradient(x-r*.36,y-r*.44,0,x,y,r*1.3);a.addColorStop(0,color===coral?'#ffaf8d':'#9bf9df');a.addColorStop(.56,color);a.addColorStop(1,color===coral?'#bf3621':'#147f78');box(x-r,y-r,2*r,2*r,r,a)}
function brand(x,y,k,col){g.save();g.translate(x,y);g.scale(k,k);g.drawImage(imgs[4],0,0,90,90);text('rutin',112,74,76,col);text('.',112+g.measureText('rutin').width,74,76,coral);g.restore()}
const ease=x=>1-(1-Math.max(0,Math.min(1,x)))**4
window.frame=i=>{
const t=i/30,j=Math.floor(t/3),u=t-j*3,z=ease(u*1.5),out=ease((u-2.7)/.3),dark=j===2,fg=dark?'white':ink
g.fillStyle=['#eee6ff','#daf2ff','#151517','#d6f8ed','#fff4e4'][j];g.fillRect(0,0,W,H)
g.save()
if(j<4){
let left=j%2===1,x=left?845:170,px=left?440:1465
ball(px+(left?-1:1)*(230+100*Math.cos(u*.6)),212+60*Math.sin(u*2),192,coral)
ball(px+(left?1:-1)*295,830+38*Math.cos(u*2),103,mint)
g.save();g.translate(x,0);brand(0,191,.93,fg)
let a=[['Mulai kebiasaan','baru.','Pilih ikon, warna, dan frekuensi.'],['Atur jadwal','harianmu.','Dari jalan pagi sampai waktu tidur.'],['Fokus satu','per satu.','Pilih suara latar dan mulai timer.'],['Lihat progres','harianmu.','Pantau konsistensi dari bulan ke bulan.']][j]
a.forEach((s,k)=>{let q=ease((u-.085*k)*2.4+.1);g.globalAlpha=q;text(s,0,[475,635,754][k]+(1-q)*70,k===2?42:141,k===1?coral:fg,855)})
g.globalAlpha=1
for(let k=0;k<4;k++){box(k*92,855,79,9,5,dark?'#414144':'#00000017');if(k<=j)box(k*92,855,k===j?Math.max(9,79*u/3):79,9,5,coral)}
g.restore()
g.save();g.translate(px,83+(1-z)*300+out*175);g.rotate((left?-1:1)*(.026+.027*Math.cos(u*1.3)));let scale=.77+.018*u;g.scale(scale,scale)
g.shadowBlur=54;g.shadowOffsetY=24;g.shadowColor='#0003';box(-410,-20,820,1728,89,'#38383b');g.shadowBlur=0;g.shadowOffsetY=0;box(-406,-16,812,1720,86,'#111')
g.beginPath();g.roundRect(-390,0,780,1688,72);g.clip();g.fillStyle='white';g.fillRect(-390,0,780,1688)
let scroll=[202+242*ease((u-1)/2),0,0,90*ease((u-1)/2)][j]
g.drawImage(imgs[j],-390,-scroll)
if(j===2){
g.fillStyle='#f7f7f9';g.fillRect(-178,575,356,125);g.textAlign='center';text(['15:00','14:59','14:58'][Math.floor(u)],0,682,89,ink)
g.strokeStyle=coral;g.lineWidth=21;g.lineCap='round';g.beginPath();g.arc(0,674,221,-Math.PI/2,-Math.PI/2+u*.12);g.stroke()
}
g.restore()
}else{
g.save();g.translate(960,532)
for(let k=0;k<6;k++){let theta=k*Math.PI/3+.15*u;ball(Math.cos(theta)*(902-80*z),Math.sin(theta)*548,(k%2?102:74)*(.1+.9*z),k%2?coral:mint)}
g.scale(.83+.17*z,.83+.17*z);brand(-361,-218,2.42,ink)
g.textAlign='center';g.globalAlpha=ease(u*2);text('Bangun ritme harianmu.',0,159,97,ink);g.globalAlpha=ease((u-.45)*2);text('Mulai hari ini.',0,267,58,coral);g.restore()
}
g.restore()
if(j<4&&out>0){g.fillStyle=coral;g.fillRect(0,0,W*out,H)}
if(j>0&&u<.26){g.fillStyle=coral;g.fillRect(W*ease(u/.26),0,W,H)}
return c.toDataURL('image/jpeg',.94).split(',')[1]
}
},Object.fromEntries(['07-habit-baru','03-timeline','04-sesi-fokus','05-statistik','icon-light'].map(n=>[n,'data:image/png;base64,'+fs.readFileSync('screenshots/'+n+'.png').toString('base64')])))
let proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i','video-rutin/music.wav','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','Rutin-Landscape.mp4'],{stdio:['pipe','inherit','inherit']})
let finished=new Promise(r=>proc.on('close',r))
for(let i=0;i<450;i++){let buf=Buffer.from(await p.evaluate(n=>window.frame(n),i),'base64');if(i%90===48)fs.writeFileSync('video-rutin/shot'+i+'.jpg',buf);if(!proc.stdin.write(buf))await new Promise(r=>proc.stdin.once('drain',r))}
proc.stdin.end();console.log(await finished)
}finally{await browser.close()}})()
