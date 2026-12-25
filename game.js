(()=>{
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const W=960,H=600,scoreEl=document.getElementById('score'),worldEl=document.getElementById('world'),livesEl=document.getElementById('lives'),bestEl=document.getElementById('best'),missionEl=document.getElementById('mission');
const overlay=document.getElementById('overlay'),pauseOverlay=document.getElementById('pauseOverlay'),resultOverlay=document.getElementById('resultOverlay');
let menuIndex=0;let state='title',score=0,best=+(localStorage.getItem('dniBobbleBest')||0),lives=3,world=1,frame=0,keys={},player,shots=[],enemies=[],particles=[],special=0,invuln=0,levelClear=0,sound=true,audioCtx=null,dniCooldown=0,passCooldown=0;
bestEl.textContent=fmt(best);
const platformsBase=[[0,548,960,52],[80,438,250,20],[630,438,250,20],[360,335,240,20],[80,235,220,20],[660,235,220,20]];
const citizens=[['EL APURADO','#e9a44a','🏃'],['SIN REQUISITOS','#74c7e8','📄'],['RECLAMADORA','#e77d9d','😤'],['PERDIÓ EL TURNO','#b5a0e8','🗂️']];
const bossNames=['EL MONSTRUO DEL PAPELEO','LA IMPRESORA MALDITA','EL JEFE DE MESA','EL ARCHIVADOR GIGANTE','EL BUROCRATÓN'];
function fmt(n){return String(n).padStart(6,'0')}
function beep(f=440,d=.06,type='square'){if(!sound)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.045,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+d);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+d)}catch(e){}}
function updateHud(){scoreEl.textContent=fmt(score);worldEl.textContent=String(world).padStart(2,'0')+' / 05';livesEl.textContent='♥ '.repeat(lives).trim()||'—';bestEl.textContent=fmt(best);missionEl.textContent=world===5?'Misión: derrotar al Burocratón':'Misión: ordenar el operativo '+world}
function start(){keys={};score=0;lives=3;world=1;special=0;newLevel();state='playing';overlay.classList.add('hidden');overlay.style.display='none';pauseOverlay.classList.add('hidden');resultOverlay.classList.add('hidden');updateHud();draw();beep(600,.12)}
function newLevel(){frame=0;levelClear=0;shots=[];particles=[];player={x:460,y:480,vx:0,vy:0,w:34,h:44,dir:1,on:false};enemies=[];let count=world===5?1:4+world;for(let i=0;i<count;i++){let p=platformsBase[(i%5)+1];enemies.push(makeEnemy(i,world===5&&i===0,p[0]+60+(i*65)%p[2],world===5))}updateHud()}
function makeEnemy(i,kind,x,boss=false){return{x,y:boss?430:390+(i%2)*20,vx:(i%2?1:-1)*(1.15+world*.12),vy:0,w:boss?104:34,h:boss?92:40,hp:boss?8:1,boss,trapped:0,dead:false,platform:0,color:boss?'#e35b6b':citizens[(i+world)%citizens.length][1],name:boss?bossNames[world-1]:citizens[(i+world)%citizens.length][0],jump:Math.random()*80}}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function text(t,x,y,size=16,color='#fff',align='left'){ctx.fillStyle=color;ctx.font=`bold ${size}px monospace`;ctx.textAlign=align;ctx.fillText(t,x,y)}
function drawBg(){let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#172c68');g.addColorStop(1,'#10183c');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let i=0;i<60;i++){let x=(i*173)%W,y=(i*97)%500;rect(x,y,3,3,'#ffffff22')}rect(0,510,W,38,'#273c72');rect(0,548,W,52,'#18264e');for(let x=0;x<W;x+=80){rect(x,548,3,52,'#334c82')}
 // back-office details
 rect(25,80,190,115,'#263d70');rect(35,90,170,9,'#65cde8');for(let i=0;i<4;i++){rect(42,112+i*17,150,5,'#9aadd8')}
 rect(735,80,190,115,'#263d70');rect(745,90,170,9,'#65cde8');for(let i=0;i<4;i++){rect(752,112+i*17,150,5,'#9aadd8')}
 text('REGISTRO CIVIL',480,50,20,'#9beaff','center');text('SISTEMA DE TURNOS',480,72,10,'#617ebc','center');
 platformsBase.slice(1).forEach((p,i)=>{rect(p[0],p[1],p[2],p[3],'#5478b7');rect(p[0],p[1],p[2],5,'#8ceaff');for(let x=p[0]+12;x<p[0]+p[2];x+=30)rect(x,p[1]+8,12,3,'#36548c')});
}
function drawAgent(){let p=player;ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h/2);if(p.dir<0)ctx.scale(-1,1);rect(-15,-19,30,36,'#2379a8');rect(-12,-30,24,18,'#f0bd8b');rect(-13,-34,26,7,'#233e6c');rect(-9,-24,5,4,'#15223e');rect(5,-24,5,4,'#15223e');rect(-9,-8,18,5,'#ffdf58');rect(-13,17,10,7,'#182344');rect(4,17,10,7,'#182344');rect(7,-5,9,9,'#e9f6ff');text('D',11,2,8,'#2379a8','center');if(invuln>0&&frame%8<4)ctx.globalAlpha=.4;ctx.restore()}
function drawEnemy(e){if(e.dead)return;ctx.save();ctx.translate(e.x+e.w/2,e.y+e.h/2);if(e.vx<0)ctx.scale(-1,1);if(e.trapped>0){ctx.globalAlpha=.7;ctx.strokeStyle='#8cf2ff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,e.w*.8,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1}
if(e.boss){rect(-48,-36,96,70,e.color);rect(-40,-48,80,16,'#f2bd6d');rect(-31,-14,12,12,'#fff');rect(19,-14,12,12,'#fff');rect(-25,-10,5,6,'#17203d');rect(25,-10,5,6,'#17203d');rect(-28,18,56,8,'#672b49');text('JEFE',0,53,10,'#fff','center');ctx.fillStyle='#23132e';ctx.fillRect(-52,-61,104,8);ctx.fillStyle='#ff526b';ctx.fillRect(-52,-61,104*Math.max(0,e.hp/8),8)}
else{rect(-15,-15,30,30,e.color);rect(-12,-25,24,12,'#e7b58c');rect(-10,-22,5,4,'#18213d');rect(5,-22,5,4,'#18213d');rect(-10,14,8,6,'#1a2548');rect(3,14,8,6,'#1a2548');text('!',0,4,12,'#fff','center')}
ctx.restore();if(e.trapped>0){text('¡CAPTURADO!',e.x+e.w/2,e.y-10,9,'#aaf5ff','center')}}
function draw(){drawBg();shots.forEach(s=>{ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.rot||0);rect(-12,-8,24,16,s.type==='pass'?'#f8d45a':'#8deeff');rect(-8,-5,16,10,s.type==='pass'?'#fff1a4':'#dffaff');text(s.type==='pass'?'P':'D',0,4,10,'#26416e','center');ctx.restore()});enemies.forEach(drawEnemy);drawAgent();particles.forEach(p=>{rect(p.x,p.y,4,4,p.c)});if(world===5){text('¡JEFE FINAL!',480,115,15,'#ffdd65','center')}text('DNI BOBBLE  •  OPERATIVO '+world,18,28,11,'#7da2e8')}
function platformAt(x,y){return platformsBase.find(p=>x+player.w>p[0]&&x<p[0]+p[2]&&y+player.h>=p[1]&&y+player.h<=p[1]+18)}
function shoot(type){if(state!=='playing')return;if(type==='pass'){if(special<100||passCooldown>0)return;passCooldown=38;special=0;let s={x:player.x+player.w/2,y:player.y+20,vx:player.dir*9,type:'pass',rot:0,life:80};shots.push(s);beep(180,.22,'sawtooth')}else{if(dniCooldown>0)return;dniCooldown=13;shots.push({x:player.x+player.w/2+player.dir*20,y:player.y+16,vx:player.dir*6,type:'dni',rot:0,life:85});beep(520,.05)}}
function hitEnemy(e,s){if(e.trapped>0&&s.type==='dni'){e.dead=true;score+=e.boss?500:150;special=Math.min(100,special+12);burst(e.x+e.w/2,e.y+e.h/2,'#ffe16a',14);beep(760,.09);return}if(s.type==='pass'){e.hp-=e.boss?2:1;if(e.hp<=0){e.dead=true;score+=e.boss?1500:200;special=Math.min(100,special+15)}else{e.trapped=100}burst(e.x+e.w/2,e.y+e.h/2,'#ffdd62',10)}else{e.trapped=150;e.vx=0;burst(e.x+e.w/2,e.y+e.h/2,'#8ceeff',8);special=Math.min(100,special+5)}}
function burst(x,y,c,n){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*6,vy:(Math.random()-.8)*6,c,life:25})}
function hurt(){if(invuln>0)return;lives--;invuln=100;player.vy=-7;beep(120,.2,'sawtooth');if(lives<=0)end(false);updateHud()}
function update(){if(state!=='playing')return;frame++;if(invuln>0)invuln--;if(dniCooldown>0)dniCooldown--;if(passCooldown>0)passCooldown--;let p=player;let move=(keys.right?1:0)-(keys.left?1:0);p.vx=move*4.2;if(move)p.dir=move;p.x+=p.vx;p.x=Math.max(0,Math.min(W-p.w,p.x));if((keys.jump||keys.up)&&p.on){p.vy=-11.5;p.on=false;beep(330,.05)}p.vy+=.48;p.y+=p.vy;p.on=false;let pl=platformAt(p.x,p.y);if(pl&&p.vy>=0){p.y=pl[1]-p.h;p.vy=0;p.on=true}if(p.y+p.h>548){p.y=548-p.h;p.vy=0;p.on=true}
if(keys.dni)shoot('dni');if(keys.pass)shoot('pass')
shots.forEach(s=>{s.x+=s.vx;s.life--;s.rot+=.08;if(s.x<0||s.x>W)s.life=0;enemies.forEach(e=>{if(!e.dead&&Math.abs((e.x+e.w/2)-s.x)<(e.w/2+12)&&Math.abs((e.y+e.h/2)-s.y)<(e.h/2+12)){hitEnemy(e,s);s.life=0}})});shots=shots.filter(s=>s.life>0);
enemies.forEach(e=>{if(e.dead)return;if(e.trapped>0){e.trapped--;if(e.trapped===0){e.vx=(Math.random()>.5?1:-1)*(1.3+world*.15)}return}e.jump--;if(e.jump<0&&Math.random()<.025){e.vy=-7;e.jump=90}e.vy=(e.vy||0)+.35;e.y+=e.vy;if(e.y+e.h>=548){e.y=548-e.h;e.vy=0}e.x+=e.vx;if(e.x<10||e.x+e.w>W-10)e.vx*=-1;if(Math.abs(e.x-p.x)<p.w&&Math.abs(e.y-p.y)<p.h)hurt();});
particles.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.12;q.life--});particles=particles.filter(q=>q.life>0);
if(enemies.every(e=>e.dead)){levelClear++;if(levelClear>55){if(world<5){world++;newLevel();beep(880,.2)}else end(true)}}updateHud()}
function end(win){state='result';if(score>best){best=score;localStorage.setItem('dniBobbleBest',best)}bestEl.textContent=fmt(best);document.getElementById('resultTitle').textContent=win?'¡OPERATIVO COMPLETADO!':'¡SE CAYÓ EL SISTEMA!';document.getElementById('resultText').textContent=win?`Derrotaste al Burocratón y salvaste el Registro Civil. Puntaje: ${fmt(score)}.`:`Te quedaste sin vidas. Puntaje: ${fmt(score)}. ¡El próximo operativo sale mejor!`;resultOverlay.classList.remove('hidden');beep(win?900:100,.35,win?'triangle':'sawtooth')}
function loop(){try{update();draw()}catch(err){console.error('DNI BOBBLE runtime:',err);state='error';const box=document.getElementById('resultOverlay');document.getElementById('resultTitle').textContent='ERROR DEL JUEGO';document.getElementById('resultText').textContent='Se produjo un error. Recargá la aplicación.';box.classList.remove('hidden')}requestAnimationFrame(loop)}
const menuChoices=[...document.querySelectorAll('.menu-choice')];
function setMenuFocus(){menuChoices.forEach((b,i)=>{b.classList.toggle('selected',i===menuIndex);});if(state==='title'&&menuChoices[menuIndex])menuChoices[menuIndex].focus({preventScroll:true});}
document.getElementById('helpBtn').onclick=()=>{const el=document.getElementById('helpText');el.classList.toggle('hidden');};
document.getElementById('startBtn').onclick=start;
menuChoices.forEach((b,i)=>b.addEventListener('focus',()=>{menuIndex=i;setMenuFocus()}));
setMenuFocus();document.getElementById('againBtn').onclick=start;document.getElementById('pauseBtn').onclick=()=>{if(state==='playing'){state='paused';pauseOverlay.classList.remove('hidden')}};document.getElementById('resumeBtn').onclick=()=>{state='playing';pauseOverlay.classList.add('hidden')};document.getElementById('soundBtn').onclick=()=>{sound=!sound;document.getElementById('soundBtn').textContent=sound?'🔊':'🔇'};
window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();
if(state==='title'&&(k==='arrowdown'||k==='arrowright'||k==='arrowup'||k==='arrowleft')){e.preventDefault();menuIndex=(menuIndex+((k==='arrowdown'||k==='arrowright')?1:menuChoices.length-1))%menuChoices.length;setMenuFocus();return}
if(state==='title'&&(k==='enter'||k===' ')){e.preventDefault();menuChoices[menuIndex]?.click();return}
if((k==='enter'||k===' ')&&state==='title'){e.preventDefault();start();return}if(['arrowleft','arrowright','arrowup',' ','z','x'].includes(k))e.preventDefault();if(k==='arrowleft'||k==='a')keys.left=true;if(k==='arrowright'||k==='d')keys.right=true;if(k===' '||k==='arrowup'||k==='w')keys.jump=true;if(k==='z')keys.dni=true;if(k==='x')keys.pass=true;if(k==='escape'&&state==='playing'){state='paused';pauseOverlay.classList.remove('hidden')}});
window.addEventListener('keyup',e=>{let k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')keys.left=false;if(k==='arrowright'||k==='d')keys.right=false;if(k===' '||k==='arrowup'||k==='w')keys.jump=false;if(k==='z')keys.dni=false;if(k==='x')keys.pass=false});
// Controles táctiles independientes: cada botón conserva su propio estado.
const controlButtons=[...document.querySelectorAll('.control-btn')];
function pressControl(key){keys[key]=true}
function releaseControl(key){keys[key]=false}
controlButtons.forEach(b=>{
 const key=b.dataset.key;
 b.style.touchAction='none';
 b.addEventListener('pointerdown',e=>{e.preventDefault();pressControl(key);try{b.setPointerCapture(e.pointerId)}catch(_){}},{passive:false});
 b.addEventListener('pointerup',e=>{e.preventDefault();releaseControl(key)},{passive:false});
 b.addEventListener('pointercancel',()=>releaseControl(key));
 b.addEventListener('lostpointercapture',()=>releaseControl(key));
 // Fallback explícito para WebViews/navegadores Android que no entregan PointerEvents correctamente.
 b.addEventListener('touchstart',e=>{e.preventDefault();pressControl(key)},{passive:false});
 b.addEventListener('touchend',e=>{e.preventDefault();releaseControl(key)},{passive:false});
 b.addEventListener('touchcancel',()=>releaseControl(key),{passive:false});
 b.addEventListener('mousedown',e=>{e.preventDefault();pressControl(key)});
 b.addEventListener('mouseup',()=>releaseControl(key));
 b.addEventListener('mouseleave',()=>releaseControl(key));
});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys={};if(state==='playing'){state='paused';pauseOverlay.classList.remove('hidden')}}});
updateHud();loop();
})();