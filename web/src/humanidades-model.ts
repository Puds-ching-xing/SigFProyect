import * as THREE from 'three';

export const HUMANIDADES_FLOOR_HEIGHT=3.3;
export const HUMANIDADES_FLOOR_DESCRIPTIONS=[
 'Planta baja: acceso exterior por detrás del bloque, pilares, decanatura y vicedecanatura en la fila posterior con puertas de vidrio. Escaleras alrededor de un pilar central; curichi de contexto.',
 'Piso 1: aulas a ambos lados del pasillo y escaleras alrededor del pilar central.',
 'Piso 2: aulas, pasillo y puente diagonal amplio hacia el último piso del bloque vecino.'
];

export function buildHumanidades(scene:THREE.Scene,vice:boolean){
 const floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
 const outside=new THREE.Group(),roof=new THREE.Group();scene.add(outside,roof);
 function box(parent:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,color:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function wall(floor:THREE.Object3D,w:number,d:number,x:number,z:number){
  box(floor,w,.95,d,x,.475,z,0xe8e1d0);upperWalls.push(box(floor,w,2.05,d,x,1.975,z,0xe8e1d0));
 }
 function label(parent:THREE.Object3D,value:string,x:number,y:number,z:number,width=6,color='#244e68'){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=112;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#fffffff0';ctx.roundRect(0,0,768,112,14);ctx.fill();ctx.fillStyle=color;ctx.font='bold 36px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,384,56,735);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width*112/768,1);sprite.renderOrder=5;parent.add(sprite);return sprite;
 }
 function rail(parent:THREE.Object3D,a:THREE.Vector3,b:THREE.Vector3){
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,a.distanceTo(b),6),new THREE.MeshStandardMaterial({color:0x796045}));bar.position.copy(a).add(b).multiplyScalar(.5);bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());parent.add(bar);
 }
 function door(parent:THREE.Object3D,x:number,z:number,glass:boolean,name:string,side=false){
  const pivot=new THREE.Group();pivot.position.set(x,0,z);if(side)pivot.rotation.y=Math.PI/2;parent.add(pivot);
  const panel=box(pivot,1.4,2.3,.08,0,1.15,0,glass?0x93b5bd:0x885634);
  panel.material.transparent=glass;panel.material.opacity=glass?.38:1;panel.material.roughness=glass?.2:.85;
  for(const dx of [-.75,.75])box(pivot,.08,2.4,.12,dx,1.2,0,0x607d87);
  box(pivot,1.6,.1,.12,0,2.4,0,0x607d87);box(pivot,.05,.5,.08,.45,1.1,.12,0xcbd7da);
  pivot.name='humanidades-door-'+name;return pivot;
 }
 box(outside,58,.35,57,0,-.55,4,0xd8e0d2);
 const grid=new THREE.GridHelper(58,29,0xb8c9bd,0xe3e9df);grid.position.set(0,-.36,4);outside.add(grid);
 const pond=new THREE.Shape();pond.moveTo(-1,-2);pond.lineTo(15,-1);pond.quadraticCurveTo(22,-2,22,-10);pond.lineTo(21,-23);pond.quadraticCurveTo(9,-27,-2,-22);pond.lineTo(-3,-7);pond.quadraticCurveTo(-3,-2,-1,-2);
 const water=new THREE.Mesh(new THREE.ShapeGeometry(pond),new THREE.MeshStandardMaterial({color:0x43b3c7,roughness:.55,side:THREE.DoubleSide}));water.rotation.x=-Math.PI/2;water.position.y=-.32;outside.add(water);
 const edge=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pond.getPoints(64).map(p=>new THREE.Vector3(p.x,-.3,-p.y))),new THREE.LineBasicMaterial({color:0xb3d8ba}));outside.add(edge);label(outside,'CURICHI',9,.4,14,7,'#24708c');
 // Segundo bloque cerrado: no se agrega a upperWalls ni a roof.
 const auxiliary=new THREE.Group();auxiliary.name='humanidades-secondary-closed';outside.add(auxiliary);
 for(let level=0;level<3;level++){
  const y=level*HUMANIDADES_FLOOR_HEIGHT;
  box(auxiliary,9.2,.22,20.2,-16,y-.12,10,0xede8d9);
  for(const x of [-20.5,-11.5])box(auxiliary,.18,3.1,20,x,y+1.55,10,0xe8e1d0);
  for(const z of [0,20]){
   for(const x of [-18.65,-13.35])box(auxiliary,3.7,3.1,.18,x,y+1.55,z,0xe8e1d0);
   box(auxiliary,1.6,.65,.18,-16,y+2.775,z,0xe8e1d0);
   const entrance=door(auxiliary,-16,z,false,'AUX-'+level+'-'+z);entrance.position.y=y;
  }
  for(const z of [4,10,16])for(const x of [-20.61,-11.39])box(auxiliary,.08,1.2,1.9,x,y+1.7,z,0x8eabb4);
 }
 box(auxiliary,9.5,.24,20.5,-16,9.9,10,0xbab8a9);label(auxiliary,'BLOQUE CONECTADO',-16,10.5,10,10);
 // Puente diagonal exclusivo del último nivel. Su altura la aporta floors[2].
 const bridge=new THREE.Group();bridge.name='humanidades-bridge';
 const a=new THREE.Vector3(-16,0,0),b=new THREE.Vector3(-4,0,-10.5),length=a.distanceTo(b),mid=a.clone().add(b).multiplyScalar(.5);
 const deck=box(bridge,4.2,.24,length+.6,mid.x,-.13,mid.z,0xc8c7ba);deck.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);deck.name='humanidades-bridge-deck';
 const dx=(b.z-a.z)/length*1.95,dz=-(b.x-a.x)/length*1.95;
 for(const sign of [-1,1]){
  const ra=new THREE.Vector3(a.x+sign*dx,1.05,a.z+sign*dz),rb=new THREE.Vector3(b.x+sign*dx,1.05,b.z+sign*dz);rail(bridge,ra,rb);
  const divisions=Math.ceil(length/2);
  for(let i=0;i<=divisions;i++){const top=ra.clone().lerp(rb,i/divisions);rail(bridge,new THREE.Vector3(top.x,0,top.z),top)}
 }
 label(bridge,'PUENTE DIAGONAL · PISO 2',mid.x,1.8,mid.z,12);
 // Camino a nivel del suelo: exterior al bloque, sin utilizar el puente elevado.
 const walk=[new THREE.Vector3(-23,0,-3),new THREE.Vector3(-7,0,-3),new THREE.Vector3(-7,0,-18),new THREE.Vector3(20,0,-18)];
 for(let i=1;i<walk.length;i++){
  const from=walk[i-1],to=walk[i],center=from.clone().add(to).multiplyScalar(.5);
  const paving=box(outside,2.6,.12,from.distanceTo(to)+1,center.x,-.15,center.z,0xd4d0c1);paving.rotation.y=Math.atan2(to.x-from.x,to.z-from.z);paving.name='humanidades-exterior-path';
 }
 for(let level=0;level<3;level++){
  const floor=new THREE.Group();floor.position.y=level*HUMANIDADES_FLOOR_HEIGHT;floors.push(floor);scene.add(floor);
  // Se deja el hueco de escaleras en las losas de los pisos superiores.
  box(floor,26,.22,8,9,-.12,-12,0xede8d9);
  box(floor,9,.22,6,.5,-.12,-5,0xede8d9);box(floor,8,.22,6,18,-.12,-5,0xede8d9);
  box(floor,9,.22,1.5,9.5,-.12,-2.75,0xede8d9);
  if(level===0)box(floor,9,.22,4.5,9.5,-.12,-5.75,0xede8d9);
  if(level===0){
   let rear=-4;
   for(const x of [8,16]){wall(floor,x-.8-rear,.16,(rear+x-.8)/2,-16);rear=x+.8;door(floor,x,-16,true,(x===8?'DECANATURA':'VICEDECANATURA')+'-EXTERIOR-glass')}
   wall(floor,22-rear,.16,(rear+22)/2,-16);
  }else wall(floor,26,.16,9,-16);
  wall(floor,.16,14,22,-9);wall(floor,26,.16,9,-2);
  if(level===0||level===2){wall(floor,.16,4.7,-4,-13.65);wall(floor,.16,7.7,-4,-5.85);door(floor,-4,-10.5,true,level===2?'PUENTE-glass':'ENTRADA-glass',true)}else wall(floor,.16,14,-4,-9);
  const rooms=[{x:0,title:'AMBIENTE',glass:false},{x:8,title:level===0?'DECANATURA':'AULA '+level+'01',glass:level===0},{x:16,title:level===0?'VICEDECANATURA':'AULA '+level+'02',glass:level===0}];
  let cursor=-4;
  for(const room of rooms){
   wall(floor,room.x-.8-cursor,.15,(cursor+room.x-.8)/2,-12);cursor=room.x+.8;
   door(floor,room.x,-12,room.glass,(level===0?room.title:'AULA')+(room.glass?'-glass':'-wood'));
   label(floor,room.title,room.x,2.8,-14,room.title.includes('VICE')?7:6);
  }
  wall(floor,22-cursor,.15,(cursor+22)/2,-12);
  for(const x of [4,12])wall(floor,.15,4,x,-14);
  for(const [left,right,x] of [[-4,5,.5],[14,22,18]]){
   wall(floor,x-.8-left,.15,(left+x-.8)/2,-8);wall(floor,right-x-.8,.15,(right+x+.8)/2,-8);
   door(floor,x,-8,false,'AULA-FRENTE-wood');label(floor,'AULA',x,2.8,-5,5);
  }
  for(const x of [4.4,14.6])wall(floor,.15,6,x,-5);
  for(const x of [-3.5,4,12,21.5])box(floor,.35,3.3,.35,x,1.65,-10,0xc8c3b6);
  box(floor,.8,3.3,.8,9.5,1.65,-6,0xbdb7ab).name='humanidades-stair-pillar';
  for(const x of [-1,5,13,19])box(floor,1.5,1.1,.08,x,1.7,-16.1,0x8aabb3);
  floorLabels.push(label(floor,level===0?'PB · OFICINAS':'PISO '+level+' · AULAS',18,.8,-18,10));
  if(level<2){
   const stairs=new THREE.Group();stairs.position.set(17.5,level*HUMANIDADES_FLOOR_HEIGHT,-18.5);scene.add(stairs);stairGroups.push(stairs);
   const steps=24;
   for(let i=0;i<steps;i++){
    const t=i/(steps-1),angle=Math.PI-t*Math.PI;
    const x=-8+4.2*Math.cos(angle),z=12.5+3.2*Math.sin(angle),y=(i+1)*HUMANIDADES_FLOOR_HEIGHT/steps;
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
 floors[2].add(bridge);
 box(roof,26.4,.24,14.4,9,9.9,-9,0xbab8a9);
 label(outside,'ENTRADA',-23,.6,-3,5);
 const end=new THREE.Vector3(vice?16:8,.35,-14);
 const points=[new THREE.Vector3(-23,.2,-3),new THREE.Vector3(-7,.35,-3),new THREE.Vector3(-7,.35,-18),new THREE.Vector3(end.x,.35,-18),new THREE.Vector3(end.x,.35,-16),end];
 const indices=[1,3,points.length-1],distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=indices.map(i=>distances[i]/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floors[0].add(destination);box(floors[0],1.8,.06,1.2,end.x,.03,end.z,0xf1d160);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination,contextLevels:[0,2]};
}
