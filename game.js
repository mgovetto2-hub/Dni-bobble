(()=>{'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false}),W=960,H=600,$=id=>document.getElementById(id);
const VERSION='11.0';
const bossFrames={idle:[],walk:[],attack:[],damage:[]};
const agentFrames=[];
for(let i=0;i<16;i++){const img=new Image();img.src=`./agent_frames/frame_${i}.png?v=11.0`;agentFrames.push(img)}
const specialistFrames={idle:[],walk:[],jump:[],throw:[]},enemyFrames=Array.from({length:4},()=>[]);
for(const mode of Object.keys(specialistFrames))for(let i=0;i<4;i++){const img=new Image();img.src=`./specialist_frames/${mode}_${i}.png?v=11.0`;specialistFrames[mode].push(img)}
for(let t=0;t<4;t++)for(let i=0;i<4;i++){const img=new Image();img.src=`./enemy_frames/type${t}_${i}.png?v=11.0`;enemyFrames[t].push(img)}
for(const mode of Object.keys(bossFrames)){const count=mode==='idle'||mode==='walk'?6:mode==='attack'?4:3;for(let i=0;i<count;i++){const img=new Image();img.src=`./boss_frames/${mode}_${i}.png?v=11.0`;bossFrames[mode].push(img)}}
let state='title',agentId=0,score=0,best=+(localStorage.getItem('dniBobbleBestV10')||0),lives=3,stage=1,frame=0,special=0,shots=[],enemyShots=[],enemies=[],drops=[],particles=[],keys={},boss=null,invuln=0,fireCd=0,passCd=0,contactCd=0,stageIntro=0,combo=0,comboTimer=0,soundOn=true,audioCtx=null;
const agents=[{name:'AGENTE CLÁSICO',speed:235,jump:590,hp:5,shirt:'#236fa8',accent:'#f2cf64'},{name:'AGENTE ESPECIALISTA',speed:275,jump:655,hp:4,shirt:'#8a4f9c',accent:'#ffcf70'}];
const platforms=[[0,548,960,52],[65,435,250,20],[645,435,250,20],[350,330,260,20],[70,225,220,20],[670,225,220,20]];
let p={x:460,y:494,vx:0,vy:0,w:38,h:54,on:true,face:1,hp:5,anim:0,coyote:0,jumpBuffer:0,dropTimer:0};
// Only the Gestor and bosses can launch projectiles. Other citizens use distinct movement patterns.
const types=[
{name:'COLADO',color:'#d99b62',hp:1,speed:62,kind:'walker'},
{name:'CORREDOR',color:'#8ac6dc',hp:1,speed:102,kind:'runner'},
{name:'SALTARÍN',color:'#d98a9e',hp:2,speed:72,kind:'jumper'},
{name:'GESTOR',color:'#b5a0df',hp:2,speed:48,kind:'ranged'},
{name:'TANQUE',color:'#8eb17b',hp:3,speed:38,kind:'tank'}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a),rect=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const worldNames=['REGISTRO CIVIL','CENTRO DE IMPRESIÓN','ARCHIVO GENERAL','ADMINISTRACIÓN','MINISTERIO DEL CAOS'];
function hud(){ $('score').textContent=String(score).padStart(6,'0');$('world').textContent=String(stage).padStart(2,'0')+' / 25';$('lives').textContent='♥ '.repeat(Math.max(0,lives))||'—';$('best').textContent=String(best).padStart(6,'0');$('mission').textContent=boss?`${worldNames[Math.floor((stage-1)/5)]} · JEFE ${stage}/25 · ${Math.ceil(100*boss.hp/boss.max)}% · FASE ${boss.phase}`:`${worldNames[Math.floor((stage-1)/5)]} · STAGE ${stage}/25 · ${enemies.filter(e=>!e.dead).length} ciudadanos · Pasaporte ${Math.floor(special)}%`;}
function start(){score=0;lives=3;stage=1;special=0;combo=0;comboTimer=0;keys={};audioInit();sound('start');newStage();state='playing';['overlay','pauseOverlay','resultOverlay'].forEach(id=>$(id).classList.add('hidden'));hud()}
function makeEnemy(typeId,pl,x){let t=types[typeId],w=typeId===4?46:36,h=typeId===4?49:44;return{x,y:pl[1]-h,w,h,vx:0,vy:0,hp:t.hp,max:t.hp,type:typeId,platform:pl,think:rand(1.5,3.2),attack:rand(4.5,6.5),trapped:0,escape:0,dead:false,stun:0,face:Math.random()<.5?-1:1,on:true,spawnGrace:1.1,walkPhase:rand(0,6),attackAnim:0}}
function newStage(){frame=0;shots=[];enemyShots=[];drops=[];particles=[];boss=null;invuln=2.2;contactCd=1.2;p.x=460;p.y=494;p.vx=p.vy=0;p.hp=agents[agentId].hp;p.on=true;p.coyote=0;p.jumpBuffer=0;let count=Math.min(7,2+Math.floor(stage*.28));enemies=[];if(stage%5===0){let hp=160+stage*9;boss={x:405,y:368,w:150,h:180,hp,max:hp,vx:0,vy:0,attack:5.8,jump:5.2,phase:1,flash:0,face:1};}else{
// Spread enemies across platforms and keep the opening seconds calm.
let available=platforms.slice(1);for(let i=0;i<count;i++){let maxType=stage<4?1:stage<8?2:stage<13?3:5;let pool=Array.from({length:maxType},(_,n)=>n);let typeId=pool[Math.floor(Math.random()*pool.length)];if(typeId===3&&Math.random()>.38)typeId=stage<8?0:1;if(typeId===4&&Math.random()>.18)typeId=0;let pl=available[(i+Math.floor(Math.random()*available.length))%available.length];let x=rand(pl[0]+22,pl[0]+pl[2]-58);if(Math.abs(x-p.x)<210)x=x<480?pl[0]+pl[2]-58:pl[0]+22;enemies.push(makeEnemy(typeId,pl,x));}}
stageIntro=1.5;hud()}
function round(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
function background(){
const world=Math.floor((stage-1)/5),palettes=[['#86c9e9','#d7e9ed','#f0d8b6','#f2e8d7'],['#829bd4','#d6d9f0','#e7d9c7','#ece3d5'],['#8bc4b5','#d8e8dc','#d8c9a7','#eee4cf'],['#a5a0d6','#e5d9ed','#e7d4bd','#f0e4d7'],['#d18b83','#efc6a1','#bca5a2','#f2dfc6']][world];
let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,palettes[0]);g.addColorStop(.62,palettes[1]);g.addColorStop(1,palettes[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
for(let i=0;i<5;i++){round(28+i*185,60,150,118,10,'#d8f2f8','#8ab9c9');ctx.fillStyle=world===2?'#91b8a6':world===4?'#d99b8a':'#8ac4d3';ctx.fillRect(40+i*185,72,126,94);ctx.strokeStyle='#eefaff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(103+i*185,72);ctx.lineTo(103+i*185,166);ctx.moveTo(40+i*185,119);ctx.lineTo(166+i*185,119);ctx.stroke()}
round(20,190,920,330,16,palettes[3],'#d3bfa6');for(let x=45;x<920;x+=145){round(x,255,110,105,8,world===2?'#b2c9bd':world===3?'#bcb9d2':'#b9c9c7','#8da7a5');ctx.fillStyle='#e8f4ef';ctx.fillRect(x+9,265,92,76);ctx.fillStyle='#83aab0';ctx.fillRect(x+18,278,72,7);ctx.fillRect(x+18,294,56,5);ctx.fillRect(x+18,310,64,5)}
// world-specific environmental props
if(world===1){for(let i=0;i<4;i++){round(110+i*205,205,64,32,5,'#5d718d','#fff');ctx.fillStyle='#d7eaff';ctx.fillRect(120+i*205,213,44,5)}}
if(world===2){for(let i=0;i<5;i++){ctx.fillStyle='#8d6d48';ctx.fillRect(30+i*185,180,7,345);for(let j=0;j<3;j++)round(40+i*185,195+j*92,90,60,4,['#d7b66c','#8fb8ad','#b9a0c9'][j],'#765d49')}}
if(world===3){for(let i=0;i<6;i++){ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.arc(90+i*150,210,20+(i%2)*10,0,Math.PI*2);ctx.fill()}}
if(world===4){for(let i=0;i<7;i++){ctx.fillStyle='rgba(255,220,160,.18)';ctx.beginPath();ctx.moveTo(i*150,190);ctx.lineTo(i*150+60,190);ctx.lineTo(i*150+30,520);ctx.closePath();ctx.fill()}}
ctx.fillStyle='#9e765e';ctx.fillRect(0,548,W,52);for(let x=0;x<W;x+=80){ctx.strokeStyle='#c49a7c';ctx.strokeRect(x,548,80,52)}platforms.slice(1).forEach(q=>{round(q[0],q[1],q[2],q[3],7,'#456c7c','#e9f4ef');ctx.fillStyle='#f4d18a';ctx.fillRect(q[0]+5,q[1]+4,q[2]-10,4)});
ctx.fillStyle='rgba(27,48,70,.65)';ctx.font='bold 13px sans-serif';ctx.fillText(['MUNDO 1 · REGISTRO CIVIL','MUNDO 2 · IMPRESIÓN','MUNDO 3 · ARCHIVO','MUNDO 4 · ADMINISTRACIÓN','MUNDO 5 · MINISTERIO'][world],18,22);
}
function agent(){
const moving=Math.abs(p.vx)>18,airborne=!p.on,attacking=(p.attackAnim||0)>0;
let mode=attacking?'throw':airborne?'jump':moving?'walk':'idle';
let idx=attacking?12+Math.min(3,Math.floor((.22-p.attackAnim)/.055)):airborne?8+(p.vy< -170?1:p.vy<30?2:3):moving?4+(Math.floor(p.anim/19)%4):Math.floor(frame/13)%4;
let sprite=agentId===0?agentFrames[idx]:specialistFrames[mode][mode==='idle'?Math.floor(frame/13)%4:mode==='walk'?Math.floor(p.anim/18)%4:mode==='jump'?clamp(p.vy< -170?1:p.vy<30?2:3,0,3):Math.min(3,Math.floor((.22-p.attackAnim)/.055))];
ctx.save();const drawW=70,drawH=78,drawX=p.x+p.w/2-drawW/2,drawY=p.y+p.h-drawH+7+(!airborne&&!moving?Math.sin(frame*.075)*1.1:0);
if(p.face<0){ctx.translate(drawX+drawW,0);ctx.scale(-1,1)}
if(sprite&&sprite.complete&&sprite.naturalWidth){ctx.drawImage(sprite,0,drawY,drawW,drawH)}else{ctx.translate(p.x+p.w/2,p.y+p.h/2);const a=agents[agentId];round(-17,-18,34,31,8,a.shirt,'#183d60');round(-12,-37,24,22,8,'#e7b18d','#9a604b');round(-12,12,12,25,4,'#24344d');round(2,12,12,25,4,'#24344d')}
ctx.restore();
}
function citizen(e){
ctx.save();const moving=Math.abs(e.vx)>8&&!e.trapped,phase=e.walkPhase||0;
if(e.trapped>0){const bob=Math.sin(frame*.18)*2;ctx.globalAlpha=.65;ctx.strokeStyle='#8cecff';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(e.x+e.w/2,e.y+e.h/2+bob,31,34,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
if(e.type<4){const list=enemyFrames[e.type],idx=e.type===1?Math.floor(phase/5)%4:e.type===2?(e.on?Math.floor(frame/14)%4:Math.min(3,Math.floor(frame/5)%4)):e.type===3?(e.attackAnim>0?2:Math.floor(frame/17)%4):moving?[0,1,3,1][Math.floor(phase/7)%4]:Math.floor(frame/18)%4;const sprite=list[idx]||list[0];const sw=e.type===1?72:e.type===2?70:68,sh=e.type===1?72:e.type===2?70:72,dx=e.x+e.w/2-sw/2,dy=e.y+e.h-sh+7+(moving?Math.abs(Math.sin(phase*.18))*1.2:0);if(e.face<0){ctx.translate(dx+sw,0);ctx.scale(-1,1)}if(sprite&&sprite.complete&&sprite.naturalWidth){ctx.drawImage(sprite,0,dy,sw,sh)}else{round(e.x,e.y,e.w,e.h,7,types[e.type].color,'#684c45')}}else{
// Heavy tank remains a bespoke vector character with weighty, slow movement.
const t=types[4],bob=moving?Math.abs(Math.sin(phase*.14))*1.5:0;ctx.translate(e.x+e.w/2,e.y+e.h/2+bob);if(e.face<0)ctx.scale(-1,1);round(-22,-9,44,35,10,t.color,'#435c45');round(-17,-34,34,27,10,'#e7b997','#684c45');round(-18,18,15,15,4,'#303747');round(3,18,15,15,4,'#303747');ctx.fillStyle='#242b35';ctx.fillRect(-9,-28,5,4);ctx.fillRect(5,-28,5,4);round(-25,-3,10,23,5,t.color,'#435c45');round(15,-3,10,23,5,t.color,'#435c45');}
if(e.hp>1&&!e.trapped){ctx.fillStyle='#fff';ctx.fillRect(e.x-2,e.y-9,e.w+4,4);ctx.fillStyle='#e45c52';ctx.fillRect(e.x,e.y-8,e.w*e.hp/e.max,2)}
if(e.stun>0){ctx.fillStyle='#f7d55b';ctx.font='bold 15px sans-serif';ctx.fillText('✦',e.x+e.w/2-4,e.y-15)}ctx.restore();
}
function drawBoss(){if(!boss)return;let b=boss;ctx.save();const mode=b.flash>0?'damage':b.animState||'idle';const list=bossFrames[mode]||bossFrames.idle;const rate=mode==='walk'?7:mode==='attack'?6:mode==='damage'?5:3;const idx=Math.floor(frame/rate)%list.length;const sprite=list[idx];const sw=196,sh=214,dx=b.x-23,dy=b.y-34+Math.sin(frame*.055)*1.5;if(b.face<0){ctx.translate(dx+sw,0);ctx.scale(-1,1)}if(sprite&&sprite.complete&&sprite.naturalWidth){ctx.globalAlpha=1;ctx.drawImage(sprite,0,dy,sw,sh)}else{round(b.x,b.y,b.w,b.h,18,'#d77b68','#512b32')}ctx.restore();let pct=clamp(b.hp/b.max,0,1);round(260,90,440,23,8,'#293044','#fff');round(264,94,432*pct,15,5,pct>.5?'#f3c85a':pct>.25?'#ef914d':'#e43e58');ctx.fillStyle='#fff';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.fillText(`JEFE · ${Math.ceil(pct*100)}% · FASE ${b.phase}`,480,80)}
function draw(){background();shots.forEach(s=>{ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.rot);round(-14,-9,28,18,4,s.type==='pass'?'#f4c64f':'#8ce9f4','#fff');ctx.fillStyle='#2b5570';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText(s.type==='pass'?'PAS':'DNI',0,4);ctx.restore()});enemyShots.forEach(s=>{ctx.fillStyle='#d45d43';ctx.beginPath();ctx.arc(s.x,s.y,s.r||7,0,Math.PI*2);ctx.fill()});enemies.forEach(e=>{if(!e.dead)citizen(e)});drops.forEach(d=>{ctx.save();ctx.translate(d.x,d.y);ctx.rotate(Math.sin(frame*.08)*.12);round(-12,-10,24,20,4,d.kind==='shield'?'#8cecff':d.kind==='charge'?'#c69cff':'#ffe08a','#9c672e');ctx.fillStyle='#34465b';ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillText(d.kind==='shield'?'ESC':d.kind==='charge'?'PAS':'DNI',0,3);ctx.restore()});drawBoss();if(invuln<=0||frame%8<4)agent();if(combo>1&&comboTimer>0){ctx.fillStyle='#fff1a3';ctx.strokeStyle='#263a58';ctx.lineWidth=4;ctx.font='bold 23px sans-serif';ctx.textAlign='center';ctx.strokeText(`${combo}x COMBO!`,480,52);ctx.fillText(`${combo}x COMBO!`,480,52);ctx.textAlign='left'}particles.forEach(q=>{ctx.globalAlpha=Math.max(0,q.life/28);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1});ctx.fillStyle='#29475b';ctx.font='bold 14px sans-serif';ctx.fillText(`STAGE ${stage} · ${agents[agentId].name}`,18,28);if(stageIntro>0){ctx.fillStyle='#15334f';ctx.textAlign='center';ctx.font='bold 30px sans-serif';ctx.fillText(`STAGE ${stage}`,480,290);ctx.textAlign='left'}}
function audioInit(){if(!soundOn)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume()}catch(_){soundOn=false}}
function sound(kind){if(!soundOn)return;audioInit();if(!audioCtx)return;const now=audioCtx.currentTime;const presets={start:[520,.12,'triangle'],dni:[760,.055,'square'],pass:[280,.22,'sawtooth'],jump:[390,.08,'triangle'],hit:[145,.12,'sawtooth'],capture:[620,.12,'sine'],pickup:[920,.09,'sine'],boss:[95,.2,'sawtooth'],win:[680,.35,'triangle']};const q=presets[kind]||presets.dni;try{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=q[2];o.frequency.setValueAtTime(q[0],now);o.frequency.exponentialRampToValueAtTime(Math.max(45,q[0]*.58),now+q[1]);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.045,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+q[1]);o.connect(g);g.connect(audioCtx.destination);o.start(now);o.stop(now+q[1]+.02)}catch(_){}}
function burst(x,y,c,n=12){for(let i=0;i<n;i++)particles.push({x,y,vx:rand(-180,180),vy:rand(-260,100),life:rand(.3,.8),c,r:rand(2,5)})}
function shoot(type){if(state!=='playing')return;p.attackAnim=.22;if(type==='pass'){if(special<100||passCd>0)return;special=0;passCd=1.1;sound('pass');shots.push({x:p.x+p.w/2,y:p.y+18,vx:p.face*570,type:'pass',life:1.25,rot:0,damage:22})}else if(fireCd<=0){fireCd=.38;sound('dni');shots.push({x:p.x+p.w/2+p.face*20,y:p.y+18,vx:p.face*560,type:'dni',life:1.1,rot:0,damage:4})}}
function defeat(e){if(e.dead)return;e.dead=true;combo=comboTimer>0?combo+1:1;comboTimer=2.4;score+=(100+stage*12)*Math.min(5,combo);special=clamp(special+12,0,100);const roll=Math.random(),kind=roll<.10?'shield':roll<.19?'charge':'dni';drops.push({x:e.x+e.w/2,y:e.y+e.h/2,vx:rand(-45,45),vy:-160,life:10,kind});sound('capture');burst(e.x+e.w/2,e.y+20,'#ffe16a',16);hud()}
function hitEnemy(e,s){if(e.trapped>0){defeat(e);return}e.trapped=3.8;sound('capture');e.vx=0;e.vy=0;e.escape=0;burst(e.x+e.w/2,e.y+20,'#8cecff',8);if(s.type==='pass'){e.trapped=0;defeat(e)}}
function hurt(){if(invuln>0||contactCd>0||state!=='playing')return;invuln=1.8;contactCd=.85;p.damageAnim=.24;sound('hit');p.hp--;burst(p.x+18,p.y+25,'#ff9b70',8);if(p.hp<=0){lives--;if(lives<=0){finish(false);return}p.hp=agents[agentId].hp;p.x=460;p.y=494;p.vx=p.vy=0;invuln=2.5;contactCd=1.5}hud()}
function finish(win){state='result';if(score>best){best=score;localStorage.setItem('dniBobbleBestV10',best)}hud();$('resultTitle').textContent=win?'¡OPERATIVO COMPLETADO!':'¡OPERATIVO INTERRUMPIDO!';$('resultText').textContent=`Puntaje: ${String(score).padStart(6,'0')} · Récord: ${String(best).padStart(6,'0')}`;$('resultOverlay').classList.remove('hidden')}
function nextStage(){if(stage>=25){finish(true);return}stage++;newStage()}
// Stable one-way platform physics: jump through from below, land from above, and allow down+jump drop-through.
function moveBody(o,dt,gravity=1450,isPlayer=false){
// Apply gravity every simulation tick. Previously velocity was integrated without
// gravity, so jump impulses never came back down and citizens appeared to hover.
const oldY=o.y,oldBottom=o.y+o.h;
if(isPlayer&&o.dropTimer>0)o.dropTimer=Math.max(0,o.dropTimer-dt);
const dropping=isPlayer&&o.dropTimer>0;
// Semi-implicit Euler keeps jumps stable at the fixed 60 Hz simulation rate.
if(!o.on||o.vy<0)o.vy=Math.min(o.vy+gravity*dt,980);
const nextY=o.y+o.vy*dt;
const nextBottom=nextY+o.h;
// Horizontal movement is independent from vertical landing.
o.x=clamp(o.x+o.vx*dt,0,W-o.w);
let landed=false;
if(o.vy>=0&&!dropping){
  for(const q of platforms){
    const top=q[1],overlap=o.x+o.w>q[0]+3&&o.x<q[0]+q[2]-3;
    if(overlap&&oldBottom<=top+5&&nextBottom>=top){o.y=top-o.h;o.vy=0;o.on=true;landed=true;break;}
  }
  if(isPlayer&&!landed){
    for(const e of enemies){
      if(!e.dead&&e.trapped>0){const top=e.y-20;if(o.x+o.w>e.x-8&&o.x<e.x+e.w+8&&oldBottom<=top+5&&nextBottom>=top){o.y=top-o.h;o.vy=0;o.on=true;landed=true;break;}}
    }
  }
}
if(!landed){o.y=nextY;o.on=false;}
// Safety floor: all actors remain inside the playfield even after a missed landing.
if(o.y+o.h>=548){o.y=548-o.h;o.vy=0;o.on=true;}
if(o.y>H+80){o.y=548-o.h;o.vy=0;o.on=true;}
}
function playerPhysics(dt){p.attackAnim=Math.max(0,(p.attackAnim||0)-dt);p.damageAnim=Math.max(0,(p.damageAnim||0)-dt);let a=agents[agentId],dir=(keys.right?1:0)-(keys.left?1:0);let accel=p.on?1750:1050,friction=p.on?2100:420;if(dir){p.vx+=dir*accel*dt;p.face=dir}else{let f=friction*dt;p.vx=Math.abs(p.vx)<=f?0:p.vx-Math.sign(p.vx)*f}p.vx=clamp(p.vx,-a.speed,a.speed);if(keys.jump&&!p.jumpWas)p.jumpBuffer=.16;p.jumpWas=!!keys.jump;if(p.on)p.coyote=.12;else p.coyote=Math.max(0,p.coyote-dt);if(keys.down&&keys.jump&&p.on){p.dropTimer=.22;p.y+=3;p.on=false;p.vy=80;p.jumpBuffer=0}else if(p.jumpBuffer>0&&p.coyote>0){p.vy=-a.jump;p.on=false;sound('jump');p.coyote=0;p.jumpBuffer=0}p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);moveBody(p,dt,1450,true);p.anim+=Math.abs(p.vx)*dt}
function enemyAI(e,dt){if(e.dead)return;e.attackAnim=Math.max(0,(e.attackAnim||0)-dt);if(e.spawnGrace>0){e.spawnGrace-=dt;return}if(e.trapped>0){e.trapped-=dt;if(e.trapped<=0){e.stun=.45;e.vy=-80;burst(e.x+e.w/2,e.y+10,'#ffb65b',8)}return}if(e.stun>0){e.stun-=dt;return}let dx=(p.x+p.w/2)-(e.x+e.w/2),dy=(p.y+p.h/2)-(e.y+e.h/2),dist=Math.abs(dx),t=types[e.type];e.face=Math.sign(dx)||e.face;e.think-=dt;e.attack-=dt;let desired=0;if(t.kind==='ranged'){desired=dist>270?Math.sign(dx)*t.speed*.6:dist<185?-Math.sign(dx)*t.speed*.35:0;if(dist<390&&e.attack<=0){let a=Math.atan2(dy,dx);enemyShots.push({x:e.x+e.w/2,y:e.y+18,vx:Math.cos(a)*155,vy:Math.sin(a)*155,life:4,r:7});e.attackAnim=.24;e.attack=rand(5,7)-Math.min(1,stage*.025)}}else{desired=Math.sign(dx)*t.speed*(1+Math.min(.18,stage*.006));if(t.kind==='runner')desired*=1.12;if(t.kind==='tank'&&dist<95)desired=0}e.vx=desired;e.walkPhase=(e.walkPhase||0)+Math.abs(e.vx)*dt*.045;moveBody(e,dt,1300,false);let jumpChance=t.kind==='jumper'||(t.kind==='runner'&&Math.abs(dy)>85);if(jumpChance&&e.on&&e.think<=0&&dist<330&&dy<-35){e.vy=-(t.kind==='jumper'?475:400);e.on=false;e.think=rand(2.4,3.8)}if(rect(e,p))hurt()}
function bossAI(dt){if(!boss)return;let b=boss,dx=(p.x+p.w/2)-(b.x+b.w/2),dist=Math.abs(dx);b.face=dx<0?-1:1;b.flash=Math.max(0,(b.flash||0)-dt);b.animTimer=Math.max(0,(b.animTimer||0)-dt);b.animState=b.animTimer>0?'attack':dist>24?'walk':'idle';b.phase=b.hp/b.max<.3?3:b.hp/b.max<.65?2:1;const speed=b.phase===3?54:b.phase===2?42:32;b.x+=Math.sign(dx)*speed*dt;b.x=clamp(b.x,12,W-b.w-12);b.attack-=dt;b.jump-=dt;if(b.jump<=0){b.vy=-(b.phase===3?430:365);b.jump=b.phase===3?4.2:b.phase===2?4.8:5.4}b.vy=(b.vy||0)+1200*dt;b.y+=b.vy*dt;if(b.y+b.h>=548){b.y=548-b.h;b.vy=0}if(b.attack<=0){sound('boss');b.animTimer=.62;b.animState='attack';let n=b.phase===3?2:1;for(let i=0;i<n;i++){let spread=n===2?(i-.5)*.3:0;let a=Math.atan2((p.y+25)-(b.y+95),(p.x+20)-(b.x+75))+spread;enemyShots.push({x:b.x+b.w/2,y:b.y+82,vx:Math.cos(a)*125,vy:Math.sin(a)*125,life:4.8,r:8})}b.attack=b.phase===1?5.8:b.phase===2?4.8:3.9}if(rect({x:b.x+25,y:b.y+35,w:b.w-50,h:b.h-40},p))hurt()}
function update(dt){if(state!=='playing')return;frame++;comboTimer=Math.max(0,comboTimer-dt);if(comboTimer<=0)combo=0;invuln=Math.max(0,invuln-dt);contactCd=Math.max(0,contactCd-dt);fireCd=Math.max(0,fireCd-dt);passCd=Math.max(0,passCd-dt);stageIntro=Math.max(0,stageIntro-dt);playerPhysics(dt);if(keys.dni)shoot('dni');if(keys.pass)shoot('pass');
for(let s of shots){s.x+=s.vx*dt;s.life-=dt;s.rot+=dt*5;let target=null;if(boss&&rect({x:s.x-12,y:s.y-8,w:24,h:16},boss))target=boss;else target=enemies.find(e=>!e.dead&&rect({x:s.x-12,y:s.y-8,w:24,h:16},e));if(target){if(target===boss){boss.hp=Math.max(0,boss.hp-(s.type==='pass'?s.damage*1.5:s.damage));boss.flash=.12;burst(s.x,s.y,'#ffd66b',4);if(boss.hp<=0){sound('win');let bx=boss.x,by=boss.y;boss=null;score+=2500+stage*100;drops.push({x:bx+70,y:by+50,vx:0,vy:-220,life:12});burst(bx+60,by+50,'#ffd66b',45);nextStage()}}else hitEnemy(target,s);s.life=0}}shots=shots.filter(s=>s.life>0);
for(let s of enemyShots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(rect({x:s.x-(s.r||7),y:s.y-(s.r||7),w:(s.r||7)*2,h:(s.r||7)*2},p)){hurt();s.life=0}}enemyShots=enemyShots.filter(s=>s.life>0&&s.x>-30&&s.x<W+30&&s.y>-30&&s.y<H+30);
enemies.forEach(e=>{enemyAI(e,dt);if(!e.dead&&e.trapped>0&&rect({x:e.x-9,y:e.y-22,w:e.w+18,h:e.h+28},p)&&p.vy<0){defeat(e);p.vy=-250;p.on=false}});bossAI(dt);for(let d of drops){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=500*dt;d.life-=dt;if(d.y>520){d.y=520;d.vy=-100}}drops=drops.filter(d=>d.life>0);for(let d of drops){if(rect({x:d.x-12,y:d.y-10,w:24,h:20},p)){if(d.kind==='charge')special=clamp(special+28,0,100);else if(d.kind==='shield')invuln=Math.max(invuln,4);else special=clamp(special+3,0,100);score+=250;d.life=0;sound('pickup');burst(d.x,d.y,d.kind==='shield'?'#8cecff':'#ffe16a',8)}}drops=drops.filter(d=>d.life>0);
particles.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=350*dt;q.life-=dt});particles=particles.filter(q=>q.life>0);if(!boss&&enemies.length&&enemies.every(e=>e.dead))nextStage();hud()}
function bind(){document.querySelectorAll('.control-btn[data-key]').forEach(b=>{let k=b.dataset.key;const down=e=>{e.preventDefault();keys[k]=true;b.classList.add('pressed');try{b.setPointerCapture(e.pointerId)}catch(_){}};const up=e=>{if(e)e.preventDefault();keys[k]=false;b.classList.remove('pressed')};b.addEventListener('pointerdown',down,{passive:false});['pointerup','pointercancel','lostpointercapture'].forEach(v=>b.addEventListener(v,up,{passive:false}))});$('agent1').onclick=()=>selectAgent(0);$('agent2').onclick=()=>selectAgent(1);$('startBtn').onclick=start;$('startGameBtn').onclick=()=>{if(state!=='playing')start()};$('againBtn').onclick=start;$('resumeBtn').onclick=()=>{state='playing';$('pauseOverlay').classList.add('hidden')};$('pauseBtn').onclick=()=>{if(state==='playing'){state='paused';keys={};$('pauseOverlay').classList.remove('hidden')}};$('homeBtn').onclick=()=>{state='title';keys={};$('overlay').classList.remove('hidden');$('pauseOverlay').classList.add('hidden');$('resultOverlay').classList.add('hidden')};$('helpBtn').onclick=()=>{$('helpText').classList.toggle('hidden')};$('soundBtn').onclick=()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'🔊':'🔇';if(soundOn){audioInit();sound('start')}}}
function selectAgent(n){agentId=n;$('agent1').classList.toggle('selected',n===0);$('agent2').classList.toggle('selected',n===1)}
let last=0,acc=0;function loop(t){let dt=Math.min(.05,(t-last)/1000||.016);last=t;acc+=dt;if(acc>.1)acc=.1;while(acc>=1/60){update(1/60);acc-=1/60}draw();requestAnimationFrame(loop)}
bind();hud();requestAnimationFrame(loop);
})();
