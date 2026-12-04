import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import './indoor.css';
import {buildFicct,FLOOR_DESCRIPTIONS,FLOOR_HEIGHT} from './ficct-model';

/** Maqueta local ilustrativa: PB + cuatro plantas, sin coordenadas interiores verificadas. */
export function openIndoorTour(officeName:string){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const dialog=document.createElement('dialog');dialog.className='indoor-dialog';
 dialog.setAttribute('aria-labelledby','indoor-title');
 dialog.innerHTML=`<div class="indoor-shell">
  <header class="indoor-header"><div><span class="indoor-eyebrow">FICCT · RECORRIDO INTERIOR</span><h1 id="indoor-title"></h1></div><button class="indoor-close" aria-label="Cerrar recorrido interior">Volver al campus <span aria-hidden="true">×</span></button></header>
  <div class="indoor-layout"><section class="indoor-scene" aria-label="Maqueta 3D del edificio FICCT"><div class="indoor-view"></div><div class="indoor-scene-top"><span>Maqueta ilustrativa</span><button class="indoor-reset">Restablecer cámara</button></div><div class="indoor-legend"><span><i class="red"></i>Trayecto por escaleras</span><span><i class="yellow"></i>Oficina · tercer piso</span></div><p class="indoor-gesture">Arrastrá para girar · rueda o dos dedos para acercar</p></section>
  <aside class="indoor-guide"><span class="indoor-eyebrow">ESTÁS EN LA FACULTAD</span><h2>De la entrada <br>al tercer piso.</h2><p class="indoor-intro">Seguí la línea roja. Subí tres pisos por las escaleras con pasamanos de madera y entrá por la puerta de vidrio.</p><label class="indoor-floor-label">Explorar nivel<select class="indoor-floor"><option value="all">Edificio completo</option><option value="0">Planta baja</option><option value="1">Piso 1 · Balcón</option><option value="2">Piso 2 · Habitaciones</option><option value="3">Piso 3 · Decanatura y vice</option><option value="4">Piso 4 · Auditorio</option></select></label><p class="indoor-floor-description"></p><button class="indoor-plan">Ver desde arriba</button><ol class="indoor-steps"></ol><div class="indoor-playback"><button class="indoor-play">Ver recorrido</button><button class="indoor-all">Ver todo</button></div><p class="indoor-status" role="status"></p><label class="indoor-cut"><input type="checkbox" checked> Abrir edificio para ver el interior</label><p class="indoor-note">Modelo basado en tus croquis: 5 niveles (PB + pisos 1 a 4). Medidas y proporciones aproximadas, pendientes de confirmar en sitio. No es un plano de evacuación.</p></aside></div></div>`;
 dialog.querySelector('h1')!.textContent=`${officeName} · FICCT`;
 document.body.append(dialog);dialog.showModal();
 const host=dialog.querySelector<HTMLElement>('.indoor-view')!;
 const status=dialog.querySelector<HTMLElement>('.indoor-status')!;
 let renderer:THREE.WebGLRenderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{
  host.textContent='No se pudo iniciar la vista 3D. Activá la aceleración gráfica del navegador e intentá de nuevo.';
  dialog.querySelector<HTMLButtonElement>('.indoor-close')!.onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});return;
 }
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor('#edf2f6');host.append(renderer.domElement);
 renderer.domElement.setAttribute('aria-label','Edificio de cinco niveles con recorrido rojo hasta la oficina del tercer piso');
 const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xffffff,0x8095aa,2.6));
 const light=new THREE.DirectionalLight(0xfff4df,3);light.position.set(12,24,16);scene.add(light);
 const camera=new THREE.PerspectiveCamera(45,1,.1,180);camera.position.set(27,23,32);
 const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,4,0);controls.enableDamping=!reduced;controls.minDistance=12;controls.maxDistance=65;controls.maxPolarAngle=Math.PI*.49;
 const vice=officeName==='Vicedecanatura';
 const model=buildFicct(scene,vice);
 const {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops}=model;
 const floorSelect=dialog.querySelector<HTMLSelectElement>('.indoor-floor')!;
 const floorDescription=dialog.querySelector<HTMLElement>('.indoor-floor-description')!;
 const cut=dialog.querySelector<HTMLInputElement>('.indoor-cut input')!;
 const home=new THREE.Vector3(43,35,47);
 camera.position.copy(home);controls.target.set(0,7,0);controls.maxDistance=140;
 const path=new THREE.CurvePath<THREE.Vector3>();for(let i=1;i<points.length;i++)if(points[i].distanceTo(points[i-1])>0)path.add(new THREE.LineCurve3(points[i-1],points[i]));
 const routeGeometry=new THREE.TubeGeometry(path,1400,.065,6,false);
 const route=new THREE.Mesh(routeGeometry,new THREE.MeshBasicMaterial({color:0xe83e4f,depthTest:false}));route.renderOrder=3;scene.add(route);
 const visitor=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false}));visitor.renderOrder=4;scene.add(visitor);
 const instructions=['Entrá por la izquierda, pasá junto a los bancos sin respaldo y acercate a las escaleras.',
 'Subí hacia el fondo por el tramo izquierdo, girá en U y regresá por el derecho hasta el piso 1.',
 'Repetí el giro de las escaleras para llegar al piso 2.',
 'Continuá por las escaleras hasta el piso 3. El ascensor queda del lado del pasillo.',
 `Entrá por la puerta de vidrio del ala izquierda y girá a la ${vice?'izquierda: vicedecanatura':'derecha: decanatura'}. Seguí hasta el punto amarillo.`];
 const list=dialog.querySelector('ol')!;
 let progress=1,playing=false,previous=0,frame=0,closed=false;
 const play=dialog.querySelector<HTMLButtonElement>('.indoor-play')!;
 const stepButtons=instructions.map((instruction,i)=>{const li=document.createElement('li');const button=document.createElement('button');button.innerHTML=`<span>${String(i+1).padStart(2,'0')}</span><strong></strong>`;button.querySelector('strong')!.textContent=instruction;button.onclick=()=>{playing=false;progress=stops[i];floorSelect.value='all';focusFloor();update(i);play.textContent='Ver recorrido'};li.append(button);list.append(li);return button});
 function update(step:number){
  stepButtons.forEach((button,i)=>button.setAttribute('aria-current',i===step?'step':'false'));
  status.textContent=playing?instructions[step]:(progress===1?'Destino ilustrativo · tercer piso':instructions[step]);
  routeGeometry.setDrawRange(0,Math.max(6,Math.floor(routeGeometry.index!.count*progress/6)*6));visitor.position.copy(path.getPoint(progress));
 }
 function cutaway(){
  const selected=floorSelect.value==='all'?null:Number(floorSelect.value);
  floors.forEach((floor,i)=>floor.visible=selected===null||selected===i);
  floors.forEach((floor,i)=>floor.traverse(object=>{if(object instanceof THREE.Sprite)object.visible=object===floorLabels[i]||selected!==null||i===3}));
  stairGroups.forEach((stairs,i)=>stairs.visible=selected===null||i===selected||i===selected-1);
  upperWalls.forEach(wall=>wall.visible=!cut.checked);
  roof.visible=!cut.checked&&selected===null;outside.visible=selected===null||selected===0;
  const showRoute=selected===null;
  route.visible=showRoute;visitor.visible=showRoute;
  // Un piso aislado muestra solo su tramo; evita líneas flotantes de otros niveles.
  floorRoutes.forEach((segment,i)=>segment.visible=selected===i);
  floorDescription.textContent=selected===null?'Elegí un piso para revisar su distribución según tus dibujos.':FLOOR_DESCRIPTIONS[selected];
 }
 const floorRoutes:THREE.Group[]=[];
 for(let f=0;f<5;f++){
  const coords:number[]=[];
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i];const low=f*FLOOR_HEIGHT+.15,high=(f+1)*FLOOR_HEIGHT+.15;
   if(Math.min(a.y,b.y)>=low&&Math.max(a.y,b.y)<high)coords.push(a.x,a.y,a.z,b.x,b.y,b.z);
  }
  // Un pequeño tubo por segmento conserva la lectura del trayecto en planta.
  const group=new THREE.Group();
  for(let i=0;i<coords.length;i+=6){const a=new THREE.Vector3(...coords.slice(i,i+3) as [number,number,number]);const b=new THREE.Vector3(...coords.slice(i+3,i+6) as [number,number,number]);if(a.distanceTo(b)===0)continue;const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a,b),1,.065,6,false),new THREE.MeshBasicMaterial({color:0xe83e4f,depthTest:false}));tube.renderOrder=3;group.add(tube)}
  scene.add(group);floorRoutes.push(group);
 }
 function focusFloor(){
  const selected=floorSelect.value==='all'?null:Number(floorSelect.value);
  controls.target.set(0,selected===null?7:selected*FLOOR_HEIGHT+1,0);
  camera.position.copy(controls.target).add(new THREE.Vector3(32,24,35).normalize().multiplyScalar((selected===null?76:62)*Math.max(1,1/camera.aspect)));controls.update();cutaway();
 }
 floorSelect.onchange=()=>{playing=false;play.textContent='Ver recorrido';focusFloor()};
 cut.onchange=cutaway;cutaway();update(4);
 dialog.querySelector<HTMLButtonElement>('.indoor-plan')!.onclick=()=>{const y=floorSelect.value==='all'?8:Number(floorSelect.value)*FLOOR_HEIGHT;controls.target.set(0,y,0);camera.position.set(0,y+Math.max(54,54/camera.aspect),.1);controls.update()};
 play.onclick=()=>{if(playing){playing=false;play.textContent='Continuar';return}if(progress>=1)progress=0;floorSelect.value='all';focusFloor();playing=true;play.textContent='Pausar';update(Math.min(4,stops.findIndex(stop=>progress<=stop)))};
 dialog.querySelector<HTMLButtonElement>('.indoor-all')!.onclick=()=>{playing=false;progress=1;floorSelect.value='all';focusFloor();play.textContent='Ver recorrido';update(4)};
 dialog.querySelector<HTMLButtonElement>('.indoor-reset')!.onclick=()=>{focusFloor()};
 const resize=new ResizeObserver(()=>{const {width,height}=host.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();focusFloor()});resize.observe(host);

 function animate(now:number){if(closed)return;const delta=previous?Math.min((now-previous)/1000,.1):0;previous=now;
  if(playing){progress=Math.min(1,progress+delta/18);update(Math.max(0,stops.findIndex(stop=>progress<=stop)));if(progress>=1){playing=false;play.textContent='Repetir recorrido';update(4)}}

  controls.update();renderer.render(scene,camera);frame=requestAnimationFrame(animate);
 }
 frame=requestAnimationFrame(animate);
 dialog.querySelector<HTMLButtonElement>('.indoor-close')!.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{closed=true;cancelAnimationFrame(frame);resize.disconnect();controls.dispose();scene.traverse(object=>{if(object instanceof THREE.Mesh||object instanceof THREE.Sprite||object instanceof THREE.LineSegments){if(object instanceof THREE.Mesh||object instanceof THREE.LineSegments)object.geometry.dispose();const materials=Array.isArray(object.material)?object.material:[object.material];for(const material of materials){if('map' in material)(material.map as THREE.Texture|null)?.dispose();material.dispose()}}});renderer.dispose();dialog.remove()},{once:true});
}

