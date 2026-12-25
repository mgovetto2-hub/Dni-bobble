(()=>{
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false});
const W=960,H=600,el=id=>document.getElementById(id);
let state='title',selectedAgent=0,score=0,lives=3,stage=1,frame=0,special=0,invuln=0,shots=[],enemyShots=[],enemies=[],particles=[],keys={},boss=null,last=0;
const bestKey='dniBobbleBestV10';let best=+(localStorage.getItem(bestKey)||0);
const agents=[
 {name:'AGENTE CLÁSICO',speed:3.65,jump:10.9,hp:4,shirt:'#236fa8',accent:'#f2cf64'},
 {name:'AGENTE ESPECIALISTA',speed:4.35,jump:12.2,hp:3,shirt:'#8a4f9c',accent:'#ffcf70'}
];
const platforms=[[0,548,960,52],[70,435,245,22],[645,435,245,22],[355,330,250,22],[75,225,220,22],[665,225,220,22]];
let player={x:460,y:500,vx:0,vy:0,w:38,h:54,on:true,face:1,anim:0,health:4};
const colors=['#d99b62','#8ac6dc','#d98a9e','#b5a0df'];
const bossNames=['LA IMPRESORA MALDITA'];
function fmt(n){return String(n).padStart(6,'0')}
function hud(){el('score').textContent=fmt(score);el('world').textContent=`${String(stage).padStart(2,'0')} / 25`;el('lives').textContent='♥ '.repeat(lives)||'—';el('best').textContent=fmt(best);el('mission').textContent=boss?`JEFE · ${Math.ceil(boss.hp/boss.max*100)}% · IMPRESORA MALDITA`:`Mundo 1 · Stage ${stage} · Capturá a todos`}
function start(){score=0;lives=3;stage=1;special=0;keys={};newStage();state='playing';el('overlay').classList.add('hidden');el('pauseOverlay').classList.add('hidden');el('resultOverlay').classList.add('hidden');hud()}
function newStage(){frame=0;shots=[];enemyShots=[];particles=[];boss=null;player.x=460;player.y=494;player.vx=0;player.vy=0;player.health=agents[selectedAgent].hp;player.on=true;let n=stage===5?1:Math.min(7,3+stage);enemies=[];if(stage===5){boss={x:420,y:430,w:120,h:105,hp:100+stage*15,max:100+stage*15,vx:1.3,attack:80,phase:1};}else{for(let i=0;i<n;i++){let p=platforms[1+Math.floor(Math.random()*5)],x=p[0]+30+Math.random()*(p[2]-70);if(Math.abs(x-player.x)<150)x=p[0]+p[2]-55;enemies.push({x,y:p[1]-43,w:34,h:43,vx:Math.random()<.5?-1:1,vy:0,hp:1,platform:p,think:0,attack:100+Math.random()*90,kind:i%4,trapped:0})}}hud()}
function rounded(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
function gradient(x,y,w,h,a,b){let g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function drawBackground(){let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#86c9e9');g.addColorStop(.62,'#d7e9ed');g.addColorStop(1,'#f0d8b6');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // windows and distant city
 for(let i=0;i<5;i++){rounded(28+i*185,60,150,118,10,'#d8f2f8','#8ab9c9');ctx.fillStyle='#8ac4d3';ctx.fillRect(40+i*185,72,126,94);ctx.strokeStyle='#eefaff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(103+i*185,72);ctx.lineTo(103+i*185,166);ctx.moveTo(40+i*185,119);ctx.lineTo(166+i*185,119);ctx.stroke()}
 // wall panels and desk silhouette
 rounded(20,190,920,330,16,'#f2e8d7','#d3bfa6');ctx.fillStyle='#d9c9b3';ctx.fillRect(30,500,900,18);
 for(let x=45;x<920;x+=145){rounded(x,255,110,105,8,'#b9c9c7','#8da7a5');ctx.fillStyle='#e8f4ef';ctx.fillRect(x+9,265,92,76);ctx.fillStyle='#83aab0';ctx.fillRect(x+18,278,72,7);ctx.fillRect(x+18,294,56,5);ctx.fillRect(x+18,310,64,5)}
 // plant
 ctx.fillStyle='#497e5b';for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(900+i%2*9,430-i*11,11,24,i*.4,0,Math.PI*2);ctx.fill()}rounded(882,435,40,43,6,'#bd7650','#874a39');
 // floor
 ctx.fillStyle='#9e765e';ctx.fillRect(0,548,W,52);for(let x=0;x<W;x+=80){ctx.strokeStyle='#c49a7c';ctx.lineWidth=2;ctx.strokeRect(x,548,80,52)}
 // platforms polished
 platforms.slice(1).forEach((p,i)=>{rounded(p[0],p[1],p[2],p[3],7,gradient(p[0],p[1],0,p[3],'#6d8e9b','#355c70'),'#e9f4ef');ctx.fillStyle='#f4d18a';ctx.fillRect(p[0]+5,p[1]+4,p[2]-10,4);for(let x=p[0]+18;x<p[0]+p[2]-10;x+=32){ctx.fillStyle='#9ab7b6';ctx.fillRect(x,p[1]+12,13,3)}})
}
function drawAgent(){let p=player,a=agents[selectedAgent];ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h/2);if(p.face<0)ctx.scale(-1,1);let bob=p.on?Math.sin(p.anim*.18)*1.5:0;ctx.translate(0,bob);
 // legs
 rounded(-14,8,12,22,'#24344d');rounded(3,8,12,22,'#24344d');rounded(-17,26,17,8,'#342b2b');rounded(1,26,17,8,'#342b2b');
 // torso, badge, arms
 rounded(-17,-18,34,31,8,a.shirt,'#183d60');rounded(-26,-14,12,25,a.shirt,'#183d60');rounded(14,-14,12,25,a.shirt,'#183d60');rounded(-7,-12,14,13,'#e9f4f4','#b2d0d0');ctx.fillStyle='#28618a';ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillText('DNI',0,-3);
 // neck/head/hair
 rounded(-7,-25,14,10,'#d99b76');ctx.beginPath();ctx.ellipse(0,-34,15,17,0,0,Math.PI*2);ctx.fillStyle='#e7b18d';ctx.fill();ctx.strokeStyle='#9a604b';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle=selectedAgent===0?'#49362d':'#302b38';ctx.beginPath();ctx.ellipse(0,-44,15,9,0,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-15,-44,5,12);
 ctx.fillStyle='#273447';ctx.beginPath();ctx.arc(5,-35,2,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#9a604b';ctx.beginPath();ctx.arc(5,-29,4,.2,1.8);ctx.stroke();
 // badge detail
 rounded(10,-9,5,7,a.accent);ctx.restore();
}
function drawCitizen(e){ctx.save();ctx.translate(e.x+e.w/2,e.y+e.h/2);if(e.vx<0)ctx.scale(-1,1);let c=colors[e.kind];rounded(-14,-13,28,31,c,'#7c594c');rounded(-12,-29,24,21,'#e9b994','#986b58');ctx.fillStyle=['#42352e','#5d4034','#262a38','#78543a'][e.kind];ctx.beginPath();ctx.ellipse(0,-29,13,7,0,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='#28313d';ctx.fillRect(-6,-29,3,3);ctx.fillRect(5,-29,3,3);rounded(-12,16,10,7,'#3c4350');rounded(3,16,10,7,'#3c4350');if(e.trapped){ctx.strokeStyle='#8cecff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,24,0,Math.PI*2);ctx.stroke()}ctx.restore()}
function drawBoss(){if(!boss)return;let b=boss;ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h/2);let pulse=Math.sin(frame*.09)*3;rounded(-56,-42+pulse,112,86,17,gradient(-50,-40,100,90,'#e66a63','#9b354b'),'#612b3c');rounded(-46,-56,92,23,8,'#454b5b','#1e2b3b');for(let x=-32;x<=32;x+=32){ctx.fillStyle='#ffe1a4';ctx.fillRect(x-8,-12,16,13);ctx.fillStyle='#283044';ctx.fillRect(x-3,-8,5,5)}rounded(-34,23,68,12,5,'#5a243b');for(let i=0;i<3;i++){ctx.fillStyle='#f5d68a';ctx.fillRect(-40+i*35,-48,20,5)}ctx.restore();
 const pct=Math.max(0,b.hp/b.max);rounded(290,92,380,22,8,'#293044','#fff');rounded(294,96,372*pct,14,5,gradient(294,96,372,0,'#ffcf62','#e43e58'));ctx.fillStyle='#fff';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.fillText(`IMPRESORA MALDITA · ${Math.ceil(pct*100)}%`,480,82)}
function drawShot(s){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.rot||0);rounded(-13,-9,26,18,4,s.type==='pass'?'#f4c64f':'#8ce9f4','#fff');ctx.fillStyle='#2b5570';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText(s.type==='pass'?'PAS':'DNI',0,4);ctx.restore()}
function draw(){drawBackground();shots.forEach(drawShot);enemyShots.forEach(s=>{ctx.fillStyle='#d45d43';ctx.beginPath();ctx.arc(s.x,s.y,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffe5a2';ctx.fillRect(s.x-3,s.y-3,6,6)});enemies.forEach(drawCitizen);drawBoss();drawAgent();particles.forEach(q=>{ctx.globalAlpha=Math.max(0,q.life/25);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1});ctx.fillStyle='#29475b';ctx.font='bold 14px sans-serif';ctx.fillText(`STAGE ${stage}`,18,28)}
function burst(x,y,c,n=12){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*5,vy:(Math.random()-.7)*5,life:25,c,r:2+Math.random()*4})}
function shoot(type){if(state!=='playing')return;if(type==='pass'){if(special<100)return;special=0;shots.push({x:player.x+player.w/2,y:player.y+18,vx:player.face*7,type:'pass',life:100,rot:0})}else shots.push({x:player.x+player.w/2+player.face*20,y:player.y+18,vx:player.face*8,type:'dni',life:85,rot:0})}
function hit(e,s){if(e.boss){boss.hp=Math.max(0,boss.hp-(s.type==='pass'?12:4));if(boss.hp<=0){let bx=boss.x,by=boss.y;boss=null;score+=3000;burst(bx+60,by+50,'#ffd66b',35);nextStage()}return}if(e.trapped&&s.type==='dni'){e.dead=true;score+=150;special=Math.min(100,special+12);burst(e.x,e.y,'#ffe16a');return}e.trapped=110;if(s.type==='pass'){e.dead=true;score+=250;special=Math.min(100,special+18);burst(e.x,e.y,'#ffd66b',18)}}
function nextStage(){if(stage<5){stage++;newStage();hud()}else{state='win';finish(true)}}
function finish(win){state='result';if(score>best){best=score;localStorage.setItem(bestKey,best)}hud();el('resultTitle').textContent=win?'¡MUNDO 1 COMPLETADO!':'¡OPERATIVO INTERRUMPIDO!';el('resultText').textContent=`Puntaje: ${fmt(score)} · Récord: ${fmt(best)}`;el('resultOverlay').classList.remove('hidden')}
function damage(){if(invuln>0)return;invuln=95;lives--;hud();if(lives<=0)finish(false)}
function update(){if(state!=='playing')return;frame++;if(invuln>0)invuln--;let a=agents[selectedAgent];let dir=(keys.right?1:0)-(keys.left?1:0);player.vx=dir*a.speed;player.x=Math.max(0,Math.min(W-player.w,player.x+player.vx));if(dir)player.face=dir;player.anim+=Math.abs(player.vx)+1;if((keys.up||keys.jump)&&player.on){player.vy=-a.jump;player.on=false}player.vy+=.52;let old=player.y;player.y+=player.vy;player.on=false;for(let p of platforms){if(player.vy>=0&&old+player.h<=p[1]+5&&player.y+player.h>=p[1]&&player.x+player.w>p[0]&&player.x<p[0]+p[2]){player.y=p[1]-player.h;player.vy=0;player.on=true}}if(player.y+player.h>548){player.y=548-player.h;player.vy=0;player.on=true}
 if(keys.dni){if(frame%14===0)shoot('dni')}if(keys.pass&&special>=100)shoot('pass');
 shots.forEach(s=>{s.x+=s.vx;s.life--;s.rot+=.1;if(boss&&Math.abs(s.x-(boss.x+boss.w/2))<boss.w/2+12&&Math.abs(s.y-(boss.y+boss.h/2))<boss.h/2+12){hit({...boss,boss:true},s);s.life=0}else enemies.forEach(e=>{if(!e.dead&&Math.abs(s.x-e.x-e.w/2)<e.w/2+10&&Math.abs(s.y-e.y-e.h/2)<e.h/2+12){hit(e,s);s.life=0}})});shots=shots.filter(s=>s.life>0);
 enemyShots.forEach(s=>{s.x+=s.vx;s.y+=s.vy;s.life--;if(Math.abs(s.x-player.x-player.w/2)<20&&Math.abs(s.y-player.y-player.h/2)<25){damage();s.life=0}});enemyShots=enemyShots.filter(s=>s.life>0);
 enemies.forEach(e=>{if(e.dead)return;if(e.trapped>0){e.trapped--;return}let dx=player.x-e.x,dy=player.y-e.y;e.vx=Math.sign(dx||1)*(1.1+stage*.12);if(Math.abs(dy)>45&&Math.abs(dx)<260&&Math.abs(e.vy)<.3)e.vy=-8;e.vy+=.4;let oy=e.y;e.y+=e.vy;e.x+=e.vx;if(e.x<0||e.x+e.w>W)e.vx*=-1;if(e.vy>=0){for(let p of platforms){if(oy+e.h<=p[1]&&e.y+e.h>=p[1]&&e.x+e.w>p[0]&&e.x<p[0]+p[2]){e.y=p[1]-e.h;e.vy=0;break}}}if(e.y+e.h>548){e.y=548-e.h;e.vy=0}e.attack--;if(e.attack<0&&Math.abs(dx)<500){let angle=Math.atan2(player.y-e.y,dx);enemyShots.push({x:e.x+17,y:e.y+15,vx:Math.cos(angle)*2.1,vy:Math.sin(angle)*2.1,life:180});e.attack=Math.max(70,190-stage*10)}if(Math.abs(dx)<30&&Math.abs(dy)<45)damage()});
 if(boss){let b=boss,dx=player.x-b.x;b.x+=Math.sign(dx)*1.1;b.attack--;if(b.attack<0){for(let n=-1;n<=1;n++)enemyShots.push({x:b.x+60,y:b.y+50,vx:n*2.2,vy:3.2,life:180});b.attack=Math.max(38,95-stage*8)}if(Math.abs(dx)<80&&Math.abs(player.y-b.y)<80)damage()}
 particles.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.12;q.life--});particles=particles.filter(q=>q.life>0);
 if(!boss&&enemies.length&&enemies.every(e=>e.dead)){if(stage===4){stage=5;newStage()}else nextStage()}hud()}
function bindControls(){document.querySelectorAll('.control-btn[data-key]').forEach(b=>{let k=b.dataset.key;const down=e=>{e.preventDefault();keys[k]=true;b.classList.add('pressed');try{b.setPointerCapture(e.pointerId)}catch(_){}};const up=e=>{if(e)e.preventDefault();keys[k]=false;b.classList.remove('pressed')};b.addEventListener('pointerdown',down,{passive:false});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,up,{passive:false}))})}
el('agent1').onclick=()=>{selectedAgent=0;el('agent1').classList.add('selected');el('agent2').classList.remove('selected')};el('agent2').onclick=()=>{selectedAgent=1;el('agent2').classList.add('selected');el('agent1').classList.remove('selected')};
el('startBtn').onclick=start;el('startGameBtn').onclick=()=>state==='playing'?null:start();el('againBtn').onclick=start;el('resumeBtn').onclick=()=>{state='playing';el('pauseOverlay').classList.add('hidden')};el('pauseBtn').onclick=()=>{if(state==='playing'){state='paused';el('pauseOverlay').classList.remove('hidden')}};
el('homeBtn').onclick=()=>{state='title';keys={};el('overlay').classList.remove('hidden');el('pauseOverlay').classList.add('hidden');el('resultOverlay').classList.add('hidden')};
el('soundBtn').onclick=()=>{el('soundBtn').textContent=el('soundBtn').textContent==='🔊'?'🔇':'🔊'};
function loop(t){let dt=Math.min(.033,(t-last)/1000||.016);last=t;update();draw();requestAnimationFrame(loop)}
bindControls();hud();requestAnimationFrame(loop);
})();