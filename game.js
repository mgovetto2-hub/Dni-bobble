(()=>{'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false}),W=960,H=600,$=id=>document.getElementById(id);
const VERSION='10.7';
const bossFrames={idle:[],walk:[],attack:[],damage:[]};
for(const mode of Object.keys(bossFrames)){const count=mode==='idle'||mode==='walk'?6:mode==='attack'?4:3;for(let i=0;i<count;i++){const img=new Image();img.src=`./boss_frames/${mode}_${i}.png?v=10.5`;bossFrames[mode].push(img)}}
let state='title',agentId=0,score=0,best=+(localStorage.getItem('dniBobbleBestV10')||0),lives=3,stage=1,frame=0,special=0,shots=[],enemyShots=[],enemies=[],drops=[],particles=[],keys={},boss=null,invuln=0,fireCd=0,passCd=0,contactCd=0,stageIntro=0;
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
function hud(){ $('score').textContent=String(score).padStart(6,'0');$('world').textContent=String(stage).padStart(2,'0')+' / 25';$('lives').textContent='♥ '.repeat(Math.max(0,lives))||'—';$('best').textContent=String(best).padStart(6,'0');$('mission').textContent=boss?`JEFE ${stage}/25 · ${Math.ceil(100*boss.hp/boss.max)}% · FASE ${boss.phase}`:`STAGE ${stage}/25 · ${enemies.filter(e=>!e.dead).length} ciudadanos · Pasaporte ${Math.floor(special)}%`;}
function start(){score=0;lives=3;stage=1;special=0;keys={};newStage();state='playing';['overlay','pauseOverlay','resultOverlay'].forEach(id=>$(id).classList.add('hidden'));hud()}
function makeEnemy(typeId,pl,x){let t=types[typeId],w=typeId===4?46:36,h=typeId===4?49:44;return{x,y:pl[1]-h,w,h,vx:0,vy:0,hp:t.hp,max:t.hp,type:typeId,platform:pl,think:rand(1.5,3.2),attack:rand(4.5,6.5),trapped:0,escape:0,dead:false,stun:0,face:Math.random()<.5?-1:1,on:true,spawnGrace:1.1,walkPhase:rand(0,6),attackAnim:0}}
function newStage(){frame=0;shots=[];enemyShots=[];drops=[];particles=[];boss=null;invuln=2.2;contactCd=1.2;p.x=460;p.y=494;p.vx=p.vy=0;p.hp=agents[agentId].hp;p.on=true;p.coyote=0;p.jumpBuffer=0;let count=Math.min(7,2+Math.floor(stage*.28));enemies=[];if(stage%5===0){let hp=160+stage*9;boss={x:405,y:368,w:150,h:180,hp,max:hp,vx:0,vy:0,attack:5.8,jump:5.2,phase:1,flash:0,face:1};}else{
// Spread enemies across platforms and keep the opening seconds calm.
let available=platforms.slice(1);for(let i=0;i<count;i++){let maxType=stage<4?1:stage<8?2:stage<13?3:5;let pool=Array.from({length:maxType},(_,n)=>n);let typeId=pool[Math.floor(Math.random()*pool.length)];if(typeId===3&&Math.random()>.38)typeId=stage<8?0:1;if(typeId===4&&Math.random()>.18)typeId=0;let pl=available[(i+Math.floor(Math.random()*available.length))%available.length];let x=rand(pl[0]+22,pl[0]+pl[2]-58);if(Math.abs(x-p.x)<210)x=x<480?pl[0]+pl[2]-58:pl[0]+22;enemies.push(makeEnemy(typeId,pl,x));}}
stageIntro=1.5;hud()}
function round(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
function background(){let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#86c9e9');g.addColorStop(.62,'#d7e9ed');g.addColorStop(1,'#f0d8b6');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let i=0;i<5;i++){round(28+i*185,60,150,118,10,'#d8f2f8','#8ab9c9');ctx.fillStyle='#8ac4d3';ctx.fillRect(40+i*185,72,126,94);ctx.strokeStyle='#eefaff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(103+i*185,72);ctx.lineTo(103+i*185,166);ctx.moveTo(40+i*185,119);ctx.lineTo(166+i*185,119);ctx.stroke()}round(20,190,920,330,16,'#f2e8d7','#d3bfa6');for(let x=45;x<920;x+=145){round(x,255,110,105,8,'#b9c9c7','#8da7a5');ctx.fillStyle='#e8f4ef';ctx.fillRect(x+9,265,92,76);ctx.fillStyle='#83aab0';ctx.fillRect(x+18,278,72,7);ctx.fillRect(x+18,294,56,5);ctx.fillRect(x+18,310,64,5)}ctx.fillStyle='#9e765e';ctx.fillRect(0,548,W,52);for(let x=0;x<W;x+=80){ctx.strokeStyle='#c49a7c';ctx.strokeRect(x,548,80,52)}platforms.slice(1).forEach(q=>{round(q[0],q[1],q[2],q[3],7,'#456c7c','#e9f4ef');ctx.fillStyle='#f4d18a';ctx.fillRect(q[0]+5,q[1]+4,q[2]-10,4)})}
function agent(){
// Procedural cartoon animation: idle breathing, alternating walk cycle, jump pose and firing gesture.
ctx.save();
const moving=Math.abs(p.vx)>18,airborne=!p.on;
const bob=airborne?0:(moving?Math.abs(Math.sin(p.anim*.095))*2.2:Math.sin(frame*.075)*1.35);
const swing=moving?Math.sin(p.anim*.085):0;
ctx.translate(p.x+p.w/2,p.y+p.h/2+bob);
if(p.face<0)ctx.scale(-1,1);
const a=agents[agentId],attack=(p.attackAnim||0)>0;
// legs swing around the hips; airborne legs tuck slightly
ctx.save();ctx.translate(-7,7);ctx.rotate(airborne?-.32:swing*.58);round(-6,0,12,22,4,'#24344d');round(-8,17,18,8,3,'#342b2b');ctx.restore();
ctx.save();ctx.translate(7,7);ctx.rotate(airborne?.32:-swing*.58);round(-6,0,12,22,4,'#24344d');round(-8,17,18,8,3,'#342b2b');ctx.restore();
// torso and arms
round(-17,-18,34,31,8,a.shirt,'#183d60');
ctx.save();ctx.translate(-17,-12);ctx.rotate(attack?-.82:(moving?-swing*.62:.06*Math.sin(frame*.07)));round(-5,-3,12,25,5,a.shirt,'#183d60');round(-5,16,12,9,4,'#e7b18d','#9a604b');ctx.restore();
ctx.save();ctx.translate(17,-12);ctx.rotate(attack?-.45:(moving?swing*.62:-.06*Math.sin(frame*.07)));round(-7,-3,12,25,5,a.shirt,'#183d60');round(-7,16,12,9,4,'#e7b18d','#9a604b');ctx.restore();
round(-7,-12,14,13,3,'#e9f4f4');ctx.fillStyle='#28618a';ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillText('DNI',0,-3);
// head nod and blink
ctx.save();ctx.translate(0,-34);ctx.rotate(airborne?-.06:Math.sin(frame*.045)*.025);ctx.beginPath();ctx.ellipse(0,0,15,17,0,0,Math.PI*2);ctx.fillStyle='#e7b18d';ctx.fill();ctx.strokeStyle='#9a604b';ctx.stroke();ctx.fillStyle='#49362d';ctx.beginPath();ctx.ellipse(0,-10,15,9,0,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='#273447';ctx.fillRect(3,-2,3,3);ctx.restore();
round(10,-9,5,7,2,a.accent);
if((p.damageAnim||0)>0){ctx.globalAlpha=.22;round(-24,-48,48,86,10,'#fff');}
ctx.restore();
}
function citizen(e){
ctx.save();
const t=types[e.type],moving=Math.abs(e.vx)>8&&!e.trapped,phase=e.walkPhase||0;
const bob=e.trapped>0?Math.sin(frame*.18)*2:(moving?Math.abs(Math.sin(phase))*2.1:Math.sin(frame*.06+e.x*.02)*1.1);
const swing=moving?Math.sin(phase):0;
ctx.translate(e.x+e.w/2,e.y+e.h/2+bob);
if(e.face<0)ctx.scale(-1,1);
if(e.trapped>0){ctx.globalAlpha=.55+.12*Math.sin(frame*.2);ctx.strokeStyle='#8cecff';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,28,31,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
// walking feet and swinging arms
ctx.save();ctx.translate(-7,13);ctx.rotate(e.trapped>0?0:swing*.52);round(-5,0,10,13,3,'#3c4350');ctx.restore();
ctx.save();ctx.translate(7,13);ctx.rotate(e.trapped>0?0:-swing*.52);round(-5,0,10,13,3,'#3c4350');ctx.restore();
round(-e.w/2,-12,e.w,30,7,t.color,'#684c45');
ctx.save();ctx.translate(-e.w/2+2,-7);ctx.rotate(moving?-swing*.55:0);round(-5,0,10,22,5,t.color,'#684c45');ctx.restore();
ctx.save();ctx.translate(e.w/2-2,-7);ctx.rotate(moving?swing*.55:(e.type===3?-.15:0));round(-5,0,10,22,5,t.color,'#684c45');ctx.restore();
round(-12,-29,24,21,8,'#e9b994','#986b58');
ctx.fillStyle=['#42352e','#5d4034','#262a38','#78543a','#282c32'][e.type];ctx.beginPath();ctx.ellipse(0,-29,13,7,0,Math.PI,Math.PI*2);ctx.fill();
ctx.fillStyle='#28313d';ctx.fillRect(-6,-29,3,3);ctx.fillRect(5,-29,3,3);
if(e.hp>1&&!e.trapped){ctx.fillStyle='#fff';ctx.fillRect(-16,-39,32,4);ctx.fillStyle='#e45c52';ctx.fillRect(-16,-39,32*e.hp/e.max,4)}
ctx.restore();
}
function drawBoss(){if(!boss)return;let b=boss;ctx.save();const mode=b.flash>0?'damage':b.animState||'idle';const list=bossFrames[mode]||bossFrames.idle;const rate=mode==='walk'?7:mode==='attack'?6:mode==='damage'?5:3;const idx=Math.floor(frame/rate)%list.length;const sprite=list[idx];const sw=196,sh=214,dx=b.x-23,dy=b.y-34+Math.sin(frame*.055)*1.5;if(b.face<0){ctx.translate(dx+sw,0);ctx.scale(-1,1)}if(sprite&&sprite.complete&&sprite.naturalWidth){ctx.globalAlpha=1;ctx.drawImage(sprite,0,dy,sw,sh)}else{round(b.x,b.y,b.w,b.h,18,'#d77b68','#512b32')}ctx.restore();let pct=clamp(b.hp/b.max,0,1);round(260,90,440,23,8,'#293044','#fff');round(264,94,432*pct,15,5,pct>.5?'#f3c85a':pct>.25?'#ef914d':'#e43e58');ctx.fillStyle='#fff';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.fillText(`JEFE · ${Math.ceil(pct*100)}% · FASE ${b.phase}`,480,80)}
function draw(){background();shots.forEach(s=>{ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.rot);round(-14,-9,28,18,4,s.type==='pass'?'#f4c64f':'#8ce9f4','#fff');ctx.fillStyle='#2b5570';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText(s.type==='pass'?'PAS':'DNI',0,4);ctx.restore()});enemyShots.forEach(s=>{ctx.fillStyle='#d45d43';ctx.beginPath();ctx.arc(s.x,s.y,s.r||7,0,Math.PI*2);ctx.fill()});enemies.forEach(e=>{if(!e.dead)citizen(e)});drops.forEach(d=>{ctx.save();ctx.translate(d.x,d.y);ctx.rotate(Math.sin(frame*.08)*.12);round(-12,-10,24,20,4,'#ffe08a','#9c672e');ctx.fillStyle='#624525';ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillText('DNI',0,3);ctx.restore()});drawBoss();if(invuln<=0||frame%8<4)agent();particles.forEach(q=>{ctx.globalAlpha=Math.max(0,q.life/28);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1});ctx.fillStyle='#29475b';ctx.font='bold 14px sans-serif';ctx.fillText(`STAGE ${stage} · ${agents[agentId].name}`,18,28);if(stageIntro>0){ctx.fillStyle='#15334f';ctx.textAlign='center';ctx.font='bold 30px sans-serif';ctx.fillText(`STAGE ${stage}`,480,290);ctx.textAlign='left'}}
function burst(x,y,c,n=12){for(let i=0;i<n;i++)particles.push({x,y,vx:rand(-180,180),vy:rand(-260,100),life:rand(.3,.8),c,r:rand(2,5)})}
function shoot(type){if(state!=='playing')return;p.attackAnim=.2;if(type==='pass'){if(special<100||passCd>0)return;special=0;passCd=1.1;shots.push({x:p.x+p.w/2,y:p.y+18,vx:p.face*570,type:'pass',life:1.25,rot:0,damage:22})}else if(fireCd<=0){fireCd=.38;shots.push({x:p.x+p.w/2+p.face*20,y:p.y+18,vx:p.face*560,type:'dni',life:1.1,rot:0,damage:4})}}
function defeat(e){if(e.dead)return;e.dead=true;score+=100+stage*12;special=clamp(special+12,0,100);drops.push({x:e.x+e.w/2,y:e.y+e.h/2,vx:rand(-45,45),vy:-160,life:10});burst(e.x+e.w/2,e.y+20,'#ffe16a',16);hud()}
function hitEnemy(e,s){if(e.trapped>0){defeat(e);return}e.trapped=3.8;e.vx=0;e.vy=0;e.escape=0;burst(e.x+e.w/2,e.y+20,'#8cecff',8);if(s.type==='pass'){e.trapped=0;defeat(e)}}
function hurt(){if(invuln>0||contactCd>0||state!=='playing')return;invuln=1.8;contactCd=.85;p.damageAnim=.24;p.hp--;burst(p.x+18,p.y+25,'#ff9b70',8);if(p.hp<=0){lives--;if(lives<=0){finish(false);return}p.hp=agents[agentId].hp;p.x=460;p.y=494;p.vx=p.vy=0;invuln=2.5;contactCd=1.5}hud()}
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
function playerPhysics(dt){p.attackAnim=Math.max(0,(p.attackAnim||0)-dt);p.damageAnim=Math.max(0,(p.damageAnim||0)-dt);let a=agents[agentId],dir=(keys.right?1:0)-(keys.left?1:0);let accel=p.on?1750:1050,friction=p.on?2100:420;if(dir){p.vx+=dir*accel*dt;p.face=dir}else{let f=friction*dt;p.vx=Math.abs(p.vx)<=f?0:p.vx-Math.sign(p.vx)*f}p.vx=clamp(p.vx,-a.speed,a.speed);if(keys.jump&&!p.jumpWas)p.jumpBuffer=.16;p.jumpWas=!!keys.jump;if(p.on)p.coyote=.12;else p.coyote=Math.max(0,p.coyote-dt);if(keys.down&&keys.jump&&p.on){p.dropTimer=.22;p.y+=3;p.on=false;p.vy=80;p.jumpBuffer=0}else if(p.jumpBuffer>0&&p.coyote>0){p.vy=-a.jump;p.on=false;p.coyote=0;p.jumpBuffer=0}p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);moveBody(p,dt,1450,true);p.anim+=Math.abs(p.vx)*dt}
function enemyAI(e,dt){if(e.dead)return;e.attackAnim=Math.max(0,(e.attackAnim||0)-dt);if(e.spawnGrace>0){e.spawnGrace-=dt;return}if(e.trapped>0){e.trapped-=dt;if(e.trapped<=0){e.stun=.45;e.vy=-80;burst(e.x+e.w/2,e.y+10,'#ffb65b',8)}return}if(e.stun>0){e.stun-=dt;return}let dx=(p.x+p.w/2)-(e.x+e.w/2),dy=(p.y+p.h/2)-(e.y+e.h/2),dist=Math.abs(dx),t=types[e.type];e.face=Math.sign(dx)||e.face;e.think-=dt;e.attack-=dt;let desired=0;if(t.kind==='ranged'){desired=dist>270?Math.sign(dx)*t.speed*.6:dist<185?-Math.sign(dx)*t.speed*.35:0;if(dist<390&&e.attack<=0){let a=Math.atan2(dy,dx);enemyShots.push({x:e.x+e.w/2,y:e.y+18,vx:Math.cos(a)*155,vy:Math.sin(a)*155,life:4,r:7});e.attackAnim=.24;e.attack=rand(5,7)-Math.min(1,stage*.025)}}else{desired=Math.sign(dx)*t.speed*(1+Math.min(.18,stage*.006));if(t.kind==='runner')desired*=1.12;if(t.kind==='tank'&&dist<95)desired=0}e.vx=desired;e.walkPhase=(e.walkPhase||0)+Math.abs(e.vx)*dt*.045;moveBody(e,dt,1300,false);let jumpChance=t.kind==='jumper'||(t.kind==='runner'&&Math.abs(dy)>85);if(jumpChance&&e.on&&e.think<=0&&dist<330&&dy<-35){e.vy=-(t.kind==='jumper'?475:400);e.on=false;e.think=rand(2.4,3.8)}if(rect(e,p))hurt()}
function bossAI(dt){if(!boss)return;let b=boss,dx=(p.x+p.w/2)-(b.x+b.w/2),dist=Math.abs(dx);b.face=dx<0?-1:1;b.flash=Math.max(0,(b.flash||0)-dt);b.animTimer=Math.max(0,(b.animTimer||0)-dt);b.animState=b.animTimer>0?'attack':dist>24?'walk':'idle';b.phase=b.hp/b.max<.3?3:b.hp/b.max<.65?2:1;const speed=b.phase===3?54:b.phase===2?42:32;b.x+=Math.sign(dx)*speed*dt;b.x=clamp(b.x,12,W-b.w-12);b.attack-=dt;b.jump-=dt;if(b.jump<=0){b.vy=-(b.phase===3?430:365);b.jump=b.phase===3?4.2:b.phase===2?4.8:5.4}b.vy=(b.vy||0)+1200*dt;b.y+=b.vy*dt;if(b.y+b.h>=548){b.y=548-b.h;b.vy=0}if(b.attack<=0){b.animTimer=.62;b.animState='attack';let n=b.phase===3?2:1;for(let i=0;i<n;i++){let spread=n===2?(i-.5)*.3:0;let a=Math.atan2((p.y+25)-(b.y+95),(p.x+20)-(b.x+75))+spread;enemyShots.push({x:b.x+b.w/2,y:b.y+82,vx:Math.cos(a)*125,vy:Math.sin(a)*125,life:4.8,r:8})}b.attack=b.phase===1?5.8:b.phase===2?4.8:3.9}if(rect({x:b.x+25,y:b.y+35,w:b.w-50,h:b.h-40},p))hurt()}
function update(dt){if(state!=='playing')return;frame++;invuln=Math.max(0,invuln-dt);contactCd=Math.max(0,contactCd-dt);fireCd=Math.max(0,fireCd-dt);passCd=Math.max(0,passCd-dt);stageIntro=Math.max(0,stageIntro-dt);playerPhysics(dt);if(keys.dni)shoot('dni');if(keys.pass)shoot('pass');
for(let s of shots){s.x+=s.vx*dt;s.life-=dt;s.rot+=dt*5;let target=null;if(boss&&rect({x:s.x-12,y:s.y-8,w:24,h:16},boss))target=boss;else target=enemies.find(e=>!e.dead&&rect({x:s.x-12,y:s.y-8,w:24,h:16},e));if(target){if(target===boss){boss.hp=Math.max(0,boss.hp-(s.type==='pass'?s.damage*1.5:s.damage));boss.flash=.12;burst(s.x,s.y,'#ffd66b',4);if(boss.hp<=0){let bx=boss.x,by=boss.y;boss=null;score+=2500+stage*100;drops.push({x:bx+70,y:by+50,vx:0,vy:-220,life:12});burst(bx+60,by+50,'#ffd66b',45);nextStage()}}else hitEnemy(target,s);s.life=0}}shots=shots.filter(s=>s.life>0);
for(let s of enemyShots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(rect({x:s.x-(s.r||7),y:s.y-(s.r||7),w:(s.r||7)*2,h:(s.r||7)*2},p)){hurt();s.life=0}}enemyShots=enemyShots.filter(s=>s.life>0&&s.x>-30&&s.x<W+30&&s.y>-30&&s.y<H+30);
enemies.forEach(e=>{enemyAI(e,dt);if(!e.dead&&e.trapped>0&&rect({x:e.x-9,y:e.y-22,w:e.w+18,h:e.h+28},p)&&p.vy<0){defeat(e);p.vy=-250;p.on=false}});bossAI(dt);for(let d of drops){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=500*dt;d.life-=dt;if(d.y>520){d.y=520;d.vy=-100}}drops=drops.filter(d=>d.life>0);for(let d of drops){if(rect({x:d.x-12,y:d.y-10,w:24,h:20},p)){score+=250;special=clamp(special+3,0,100);d.life=0;burst(d.x,d.y,'#ffe16a',6)}}drops=drops.filter(d=>d.life>0);
particles.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=350*dt;q.life-=dt});particles=particles.filter(q=>q.life>0);if(!boss&&enemies.length&&enemies.every(e=>e.dead))nextStage();hud()}
function bind(){document.querySelectorAll('.control-btn[data-key]').forEach(b=>{let k=b.dataset.key;const down=e=>{e.preventDefault();keys[k]=true;b.classList.add('pressed');try{b.setPointerCapture(e.pointerId)}catch(_){}};const up=e=>{if(e)e.preventDefault();keys[k]=false;b.classList.remove('pressed')};b.addEventListener('pointerdown',down,{passive:false});['pointerup','pointercancel','lostpointercapture'].forEach(v=>b.addEventListener(v,up,{passive:false}))});$('agent1').onclick=()=>selectAgent(0);$('agent2').onclick=()=>selectAgent(1);$('startBtn').onclick=start;$('startGameBtn').onclick=()=>{if(state!=='playing')start()};$('againBtn').onclick=start;$('resumeBtn').onclick=()=>{state='playing';$('pauseOverlay').classList.add('hidden')};$('pauseBtn').onclick=()=>{if(state==='playing'){state='paused';keys={};$('pauseOverlay').classList.remove('hidden')}};$('homeBtn').onclick=()=>{state='title';keys={};$('overlay').classList.remove('hidden');$('pauseOverlay').classList.add('hidden');$('resultOverlay').classList.add('hidden')};$('helpBtn').onclick=()=>{$('helpText').classList.toggle('hidden')};$('soundBtn').onclick=()=>{$('soundBtn').textContent=$('soundBtn').textContent==='🔊'?'🔇':'🔊'}}
function selectAgent(n){agentId=n;$('agent1').classList.toggle('selected',n===0);$('agent2').classList.toggle('selected',n===1)}
let last=0,acc=0;function loop(t){let dt=Math.min(.05,(t-last)/1000||.016);last=t;acc+=dt;if(acc>.1)acc=.1;while(acc>=1/60){update(1/60);acc-=1/60}draw();requestAnimationFrame(loop)}
bind();hud();requestAnimationFrame(loop);
})();
