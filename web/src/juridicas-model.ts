import * as THREE from 'three';

export const JURIDICAS_FLOOR_HEIGHT=3.3;
export const JURIDICAS_FLOOR_DESCRIPTIONS=[
 'Planta baja: decanatura, Dirección de Carrera de Derecho y vicedecanatura, con puertas de vidrio al pasillo y pilares. Escalera alrededor del pilar central.',
 'Piso 1: aulas y pasillo; escalera alrededor del pilar central hacia el siguiente nivel.',
 'Piso 2: aulas y pasillo; continúa la escalera al piso 3.',
 'Piso 3: aulas y pasillo, último nivel del bloque principal.'
];

export function buildJuridicas(scene:THREE.Scene,vice:boolean){
 const floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
 const outside=new THREE.Group(),roof=new THREE.Group();scene.add(outside,roof);
 function box(parent:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,color:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function wall(floor:THREE.Object3D,w:number,d:number,x:number,z:number){
  box(floor,w,.95,d,x,.475,z,0xe9e2d3);upperWalls.push(box(floor,w,2.05,d,x,1.975,z,0xe9e2d3));
 }
 function label(parent:THREE.Object3D,value:string,x:number,y:number,z:number,width=6,color='#2b526b'){
  const canvas=document.createElement('canvas');canvas.width=900;canvas.height=112;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#fffffff0';ctx.roundRect(0,0,900,112,15);ctx.fill();ctx.fillStyle=color;ctx.font='bold 36px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,450,56,865);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width*112/900,1);sprite.renderOrder=5;parent.add(sprite);return sprite;
 }
 function glassDoor(parent:THREE.Object3D,x:number,z:number,name:string,rotate=false){
  const group=new THREE.Group();group.position.set(x,0,z);if(rotate)group.rotation.y=Math.PI/2;parent.add(group);
  const panel=box(group,1.5,2.3,.08,0,1.15,0,0x98bdc5);panel.material.transparent=true;panel.material.opacity=.32;panel.material.roughness=.2;group.name='juridicas-door-'+name;
  for(const dx of [-.82,.82])box(group,.08,2.4,.13,dx,1.2,0,0x6a7c7b);
  box(group,1.72,.1,.13,0,2.4,0,0x6a7c7b);box(group,.045,.5,.08,.5,1.1,.12,0xcbd5d4);return group;
 }
 function rail(parent:THREE.Object3D,a:THREE.Vector3,b:THREE.Vector3){
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,a.distanceTo(b),6),new THREE.MeshStandardMaterial({color:0x796045}));bar.position.copy(a).add(b).multiplyScalar(.5);bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());parent.add(bar);
 }
 // Vías de contexto: esquema del 2do anillo, Av. Centenario y parte de la rotonda.
 box(outside,78,.3,73,-4,-.5,0,0xdce1d8);
 box(outside,8,.08,69,-27,-.28,-1,0x687477);box(outside,73,.08,8,3,-.28,27,0x687477);
 box(outside,66,.1,1.5,6,-.20,27,0xc0c2a1);
 const roundabout=new THREE.Mesh(new THREE.RingGeometry(6,10,40),new THREE.MeshStandardMaterial({color:0x687477,side:THREE.DoubleSide}));roundabout.rotation.x=-Math.PI/2;roundabout.position.set(-27,-.23,27);outside.add(roundabout);
 for(let z=-29;z<22;z+=6)box(outside,.12,.02,2.3,-27,-.22,z,0xf2eee0);
 label(outside,'2DO ANILLO',-28,.5,-11,9);label(outside,'AV. CENTENARIO',9,.5,30,12);
 // El bloque vecino permanece íntegro al activar el corte del principal.
 const neighbor=new THREE.Group();neighbor.name='juridicas-secondary-closed';outside.add(neighbor);
 for(let f=0;f<2;f++){
  const base=f*JURIDICAS_FLOOR_HEIGHT;
  box(neighbor,18,.22,16,11,base-.12,10,0xe8e1cf);
  box(neighbor,.18,3.1,16,2,base+1.55,10,0xe7e0cc);
  for(const [doorX,z] of [[7,2],[8,18]]){
   box(neighbor,doorX-.9-2,3.1,.18,(2+doorX-.9)/2,base+1.55,z,0xe7e0cc);
   box(neighbor,20-doorX-.9,3.1,.18,(20+doorX+.9)/2,base+1.55,z,0xe7e0cc);
   box(neighbor,1.8,.65,.18,doorX,base+2.775,z,0xe7e0cc);
  }
  box(neighbor,.18,3.1,8.1,20,base+1.55,6.05,0xe7e0cc);box(neighbor,.18,3.1,6.1,20,base+1.55,14.95,0xe7e0cc);box(neighbor,.18,.65,1.8,20,base+2.775,11,0xe7e0cc);
  for(const [x,z,r] of [[7,2,0],[8,18,0],[20,11,1]]){
   const door=glassDoor(neighbor,x,z,'ANEXO-'+f+'-'+x,r===1);door.position.y=base;
  }
  for(const x of [4.5,12,16])box(neighbor,2,1,.1,x,base+1.8,1.88,0x8eabb4);
 }
 box(neighbor,18.4,.25,16.4,11,6.6,10,0xbfbcae);label(neighbor,'BLOQUE VECINO · 2 NIVELES',11,7.2,10,12);
 box(outside,6,.18,3,-1,-.1,6,0xd6cebd);label(outside,'PASILLO DE CONEXIÓN',-.5,.6,6,9);
 for(let level=0;level<4;level++){
  const floor=new THREE.Group();floor.position.y=level*JURIDICAS_FLOOR_HEIGHT;scene.add(floor);floors.push(floor);
  box(floor,12,.22,30,-10,-.12,-7,0xeee9dc);
  // Laterales y descanso: el vacío central deja pasar las escaleras entre losas.
  box(floor,3,.22,9,-12.5,-.12,12.5,0xeee9dc);box(floor,3,.22,9,-3.5,-.12,12.5,0xeee9dc);box(floor,12,.22,2,-8,-.12,17,0xeee9dc);
  wall(floor,.16,30,-16,-7);wall(floor,9,.16,-11.5,-22);if(level===0){wall(floor,.16,26,-4,-9);glassDoor(floor,-4,6,'CONEXIÓN',true)}else wall(floor,.16,30,-4,-7);
  wall(floor,.16,10,-14,13);wall(floor,12,.16,-8,18);wall(floor,.16,10,-2,13);
  const rooms=level===0?[{z:-15,title:'DECANATURA'},{z:-7.5,title:'DIRECCIÓN · CARRERA DE DERECHO'},{z:.5,title:'VICEDECANATURA'}]:[{z:-15,title:'AULA '+level+'01'},{z:-7.5,title:'AULA '+level+'02'},{z:.5,title:'AULA '+level+'03'}];
  let cursor=-22;
  for(const room of rooms){
   wall(floor,.13,room.z-.85-cursor,-7,(cursor+room.z-.85)/2);cursor=room.z+.85;
   glassDoor(floor,-7,room.z,room.title,true);
   // Nombre en el nodo de la puerta; los marcos son independientes del corte.
   label(floor,room.title,-11,2.8,room.z,room.title.includes('DERECHO')?9:6.5);
  }
  wall(floor,.13,8-cursor,-7,(cursor+8)/2);
  for(const z of [-19,-11,-3,8])wall(floor,9,.13,-11.5,z);
  for(const z of [-21,-13,-5,3,9])box(floor,.36,3.3,.36,-4.3,1.65,z,0xc9c4b7);
  box(floor,.8,3.3,.8,-8,1.65,12.5,0xbeb8aa).name='juridicas-stair-pillar';
  for(const z of [-18,-10,-2])box(floor,.08,1.2,2.3,-16.1,1.7,z,0x88a6b2);
  floorLabels.push(label(floor,level===0?'PB · DECANATURA Y VICE':'PISO '+level+' · AULAS',-11,.8,-24,12));
  if(level<3){
   const stairs=new THREE.Group();stairs.position.y=level*JURIDICAS_FLOOR_HEIGHT;scene.add(stairs);stairGroups.push(stairs);
   // Sube por el lado izquierdo, rodea el pilar y vuelve por la derecha.
   const steps=24;
   for(let i=0;i<steps;i++){
    const t=i/(steps-1),angle=Math.PI-t*Math.PI;
    const x=-8+4.2*Math.cos(angle),z=12.5+3.2*Math.sin(angle),y=(i+1)*JURIDICAS_FLOOR_HEIGHT/steps;
    const tread=box(stairs,2.6,.16,.68,x,y-.08,z,0xc3c8c6);tread.rotation.y=-Math.atan2(-3.2*Math.cos(angle),4.2*Math.sin(angle));
    const nextAngle=Math.PI-Math.min(1,(i+1)/(steps-1))*Math.PI;
    const a=new THREE.Vector3(-8+3*Math.cos(angle),y+.95,12.5+2.1*Math.sin(angle));
    const b=new THREE.Vector3(-8+3*Math.cos(nextAngle),Math.min(3.3,y+3.3/steps)+.95,12.5+2.1*Math.sin(nextAngle));
    if(a.distanceTo(b)>.01)rail(stairs,a,b);
    if(i%3===0)rail(stairs,new THREE.Vector3(a.x,y,a.z),a);
   }
   // Pasarela al pasillo del siguiente piso, sin atravesar el pilar.
   box(stairs,2.5,.2,4.8,-3.8,3.2,10,0xd2d3c7);
   label(stairs,'SUBIDA',-12,.8,10,4,'#a17b12');
  }
 }
 box(roof,12.4,.25,30.4,-10,13.2,-7,0xbdb9a9);box(roof,12.4,.25,10.4,-8,13.2,13,0xbdb9a9);
 box(outside,3,.08,5,-5.5,-.24,-24,0xd4cbb6);label(outside,'ENTRADA DESDE EL 2DO ANILLO',-7,.7,-28,14);
 const end=new THREE.Vector3(-8.5,.35,vice?.5:-15);
 const points=[new THREE.Vector3(-5.5,.2,-26),new THREE.Vector3(-5.5,.35,-21.5),new THREE.Vector3(-5.5,.35,end.z),new THREE.Vector3(-7,.35,end.z),end];
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=[1,2,4].map(i=>distances[i]/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floors[0].add(destination);
 box(floors[0],1.7,.06,1.8,end.x,.03,end.z,0xf1cf61);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
