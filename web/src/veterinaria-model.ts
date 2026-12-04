import * as THREE from 'three';

export const VETERINARIA_FLOOR_HEIGHT=3.3;
export const VETERINARIA_FLOOR_DESCRIPTIONS=[
 'Planta baja: entrada y pasillo longitudinal; aulas al frente, escaleras a ambos lados, decanatura, salón de actos y vicedecanatura a la izquierda; oficina y biblioteca a la derecha, con bancos y salida posterior.',
 'Piso 1: aulas a ambos lados del pasillo longitudinal y descansos de las dos escaleras.',
 'Piso 2: aulas y pasillo, último nivel del edificio rectangular.'
];

export function buildVeterinaria(scene:THREE.Scene,vice:boolean){
 const h=VETERINARIA_FLOOR_HEIGHT,floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
 const outside=new THREE.Group(),roof=new THREE.Group();scene.add(outside,roof);
 function box(parent:THREE.Object3D,w:number,height:number,d:number,x:number,y:number,z:number,color=0xe8e3d5){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,height,d),new THREE.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function wall(parent:THREE.Object3D,w:number,d:number,x:number,z:number){box(parent,w,.95,d,x,.475,z);upperWalls.push(box(parent,w,2.1,d,x,2,z));}
 function label(parent:THREE.Object3D,value:string,x:number,y:number,z:number,width=7){
  const canvas=document.createElement('canvas');canvas.width=900;canvas.height=112;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#fffffff0';ctx.roundRect(0,0,900,112,15);ctx.fill();ctx.fillStyle='#275c67';ctx.font='bold 34px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,450,56,870);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width*112/900,1);sprite.renderOrder=5;parent.add(sprite);return sprite;
 }
 function door(parent:THREE.Object3D,x:number,z:number,name:string,side=false,color=0x805a3e){
  const group=new THREE.Group();group.position.set(x,0,z);if(side)group.rotation.y=Math.PI/2;group.name='veterinaria-door-'+name;parent.add(group);
  box(group,1.45,2.3,.08,0,1.15,0,color);for(const dx of [-.78,.78])box(group,.08,2.4,.13,dx,1.2,0,0x687c82);box(group,1.65,.1,.13,0,2.4,0,0x687c82);box(group,.05,.45,.1,.5,1.1,.12,0xd0d8db);return group;
 }
 function splitWall(parent:THREE.Object3D,start:number,end:number,z:number,openings:number[]){let cursor=start;for(const x of openings){wall(parent,x-.85-cursor,.15,(cursor+x-.85)/2,z);cursor=x+.85}wall(parent,end-cursor,.15,(cursor+end)/2,z);}
 function rail(parent:THREE.Object3D,a:THREE.Vector3,b:THREE.Vector3){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,a.distanceTo(b),6),new THREE.MeshStandardMaterial({color:0x64817f}));mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());parent.add(mesh);}
 function stairs(x:number,z:number,level:number,name:string){
  const group=new THREE.Group();group.name='veterinaria-stairs-'+name;group.position.set(x,level*h,z);scene.add(group);stairGroups.push(group);
  group.userData.lowerFloor=level;
  for(let i=0;i<12;i++){const rise=(i+1)*h/24;box(group,2.2,.16,.5,-1.4,rise-.08,-3+i*.5,0xc4cbc9);box(group,2.2,.16,.5,1.4,h/2+rise-.08,2.5-i*.5,0xc4cbc9)}
  box(group,5.2,.18,1.1,0,h/2-.09,3,0xcbd0c9);
  for(const [a,b] of [[new THREE.Vector3(-2.55,1,-3),new THREE.Vector3(-2.55,h/2+1,3)],[new THREE.Vector3(2.55,h/2+1,3),new THREE.Vector3(2.55,h+1,-3)]]){rail(group,a,b);for(let i=0;i<5;i++){const p=a.clone().lerp(b,i/4);rail(group,new THREE.Vector3(p.x,p.y-1,p.z),p)}}
 }
 function sideWall(parent:THREE.Object3D,x:number,start:number,end:number,openings:number[]){let cursor=start;for(const z of openings){wall(parent,.15,z-.85-cursor,x,(cursor+z-.85)/2);cursor=z+.85}wall(parent,.15,end-cursor,x,(cursor+end)/2);}
 function bench(x:number,z:number,rotate=0){
  const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=rotate;group.name='veterinaria-bench';outside.add(group);
  box(group,2.8,.14,.65,0,.5,0,0xa77945);box(group,2.8,.55,.12,0,.88,-.3,0xa77945);
  for(const dx of [-1,1])for(const dz of [-.23,.23])box(group,.1,.75,.1,dx,.125,dz,0x64716d);
 }
 function paving(points:THREE.Vector3[],width=1.8,curved=false){
  const samples=curved?new THREE.CatmullRomCurve3(points).getPoints(40):points;
  for(let i=1;i<samples.length;i++){
   const a=samples[i-1],b=samples[i],mid=a.clone().add(b).multiplyScalar(.5),length=Math.hypot(b.x-a.x,b.z-a.z);
   const piece=box(outside,width,.09,length+.15,mid.x,-.17,mid.z,0xd1d1c7);piece.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);piece.name='veterinaria-cement-path';
  }
 }
 box(outside,80,.3,77,9,-.5,4,0xdde3d7);
 const grid=new THREE.GridHelper(80,40,0xbccac1,0xe6ebe4);grid.position.set(9,-.34,4);outside.add(grid);
 box(outside,76,.08,7,9,-.27,33,0x738080);box(outside,72,.12,3,9,-.18,28,0xd1d0c3);
 for(let x=-25;x<46;x+=6)box(outside,2,.02,.13,x,-.2,33,0xf0eadb);
 label(outside,'VÍA VEHICULAR',8,.7,35.5,14);
 paving([new THREE.Vector3(0,0,29),new THREE.Vector3(0,0,24)],3.5);
 // Jardín lateral con borde curvo, sendas de cemento y plazoleta.
 const gardenPoints=[[15,-21],[26,-24],[37,-20],[40,-9],[37,3],[39,17],[34,26],[21,28],[15,20],[16,6]];
 const boundary=new THREE.CatmullRomCurve3(gardenPoints.map(([x,z])=>new THREE.Vector3(x,0,z)),true).getPoints(90);
 const shape=new THREE.Shape(boundary.map(p=>new THREE.Vector2(p.x,-p.z)));
 const lawn=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshStandardMaterial({color:0x78a65e,roughness:1,side:THREE.DoubleSide}));lawn.rotation.x=-Math.PI/2;lawn.position.y=-.28;lawn.name='veterinaria-green-area';outside.add(lawn);
 paving([new THREE.Vector3(15,0,28),new THREE.Vector3(18,0,18),new THREE.Vector3(19,0,7),new THREE.Vector3(18,0,-5),new THREE.Vector3(21,0,-20)],2,true);
 paving([new THREE.Vector3(12,0,-18),new THREE.Vector3(22,0,-18)],2);
 paving([new THREE.Vector3(12,0,7),new THREE.Vector3(23,0,7),new THREE.Vector3(35,0,4)],2.2,true);
 paving([new THREE.Vector3(26,0,-22),new THREE.Vector3(27,0,-8),new THREE.Vector3(29,0,6)],1.8,true);
 const plaza=new THREE.Mesh(new THREE.CylinderGeometry(3.1,3.1,.1,36),new THREE.MeshStandardMaterial({color:0xd5d2c5}));plaza.position.set(20,-.15,7);outside.add(plaza);
 for(const [x,z,r] of [[16,10,-Math.PI/2],[23,4,0],[21,-13,Math.PI/2],[20,21,Math.PI/2]])bench(x,z,r);
 // Árboles y flores son elementos de contexto, no un inventario botánico.
 const trunkGeo=new THREE.CylinderGeometry(.16,.24,2,7),crownGeo=new THREE.IcosahedronGeometry(1,1);
 const trunkMat=new THREE.MeshStandardMaterial({color:0x806345}),crownMat=new THREE.MeshStandardMaterial({color:0x4c8247,roughness:1});
 for(const [x,z] of [[23,-17],[34,-16],[35,-7],[23,-2],[34,11],[29,20],[22,25],[35,23]]){
  const trunk=new THREE.Mesh(trunkGeo,trunkMat);trunk.position.set(x,.72,z);outside.add(trunk);
  const crown=new THREE.Mesh(crownGeo,crownMat);crown.position.set(x,3,z);crown.scale.set(1.8,2.1,1.8);crown.name='veterinaria-tree';outside.add(crown);
 }
 const flowerGeo=new THREE.SphereGeometry(.11,6,4),petals=new THREE.InstancedMesh(flowerGeo,new THREE.MeshStandardMaterial({color:0xe8a4af}),160),centers=new THREE.InstancedMesh(new THREE.SphereGeometry(.075,6,4),new THREE.MeshStandardMaterial({color:0xf4cb56}),32);
 const stems=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.02,.25,4),new THREE.MeshStandardMaterial({color:0x4c8247}),32);
 let flower=0;const matrix=new THREE.Matrix4();
 for(const [x,z] of [[30,-20],[37,-1],[33,25],[17,-10]]){
  box(outside,3.4,.16,1.2,x,-.13,z,0x77684c);
  for(let i=0;i<8;i++){
   const px=x-1.2+(i%4)*.8,pz=z+(i<4?-.28:.28);
   stems.setMatrixAt(flower,matrix.makeTranslation(px,.075,pz));centers.setMatrixAt(flower,matrix.makeTranslation(px,.22,pz));
   for(let k=0;k<5;k++){const angle=k*Math.PI*2/5;petals.setMatrixAt(flower*5+k,matrix.makeTranslation(px+.13*Math.cos(angle),.2,pz+.13*Math.sin(angle)))}flower++;
  }
 }
 petals.name='veterinaria-flowers';outside.add(petals,centers,stems);label(outside,'JARDÍN · CAMINOS Y BANCOS',29,.6,16,15);
 for(let level=0;level<3;level++){
  const floor=new THREE.Group();floor.position.y=level*h;scene.add(floor);floors.push(floor);
  if(level===0)box(floor,24,.22,50,0,-.12,0,0xf0ebdd);
  else{box(floor,24,.22,25,0,-.12,-12.5,0xf0ebdd);box(floor,24,.22,18,0,-.12,16,0xf0ebdd);box(floor,3.6,.22,7,0,-.12,3.5,0xf0ebdd);for(const x of [-10.5,10.5])box(floor,3,.22,7,x,-.12,3.5,0xf0ebdd)}
  wall(floor,.16,50,-12,0);
  if(level===0){sideWall(floor,12,-25,25,[-18]);door(floor,12,-18,'BIBLIOTECA-EXTERIOR',true,0x477b85)}else wall(floor,.16,50,12,0);
  splitWall(floor,-12,12,25,[0]);splitWall(floor,-12,12,-25,[0]);door(floor,0,25,'ENTRADA',false,0x477b85);door(floor,0,-25,'SALIDA',false,0x477b85);
  // Aulas frontales y pasillo longitudinal.
  for(const side of [-1,1]){
   sideWall(floor,side*1.8,7,25,[12,21]);for(const z of [12,21]){door(floor,side*1.8,z,'AULA',true);label(floor,'AULA',side*7,2.8,z,5)}wall(floor,10.2,.14,side*6.9,17);
  }
  if(level===0){
   sideWall(floor,-1.8,-25,0,[-23,-15,-6]);door(floor,-1.8,-23,'VICEDECANATURA',true,0x477b85);door(floor,-1.8,-15,'SALÓN DE ACTOS',true);door(floor,-1.8,-6,'DECANATURA',true,0x477b85);
   wall(floor,10.2,.14,-6.9,-10);wall(floor,10.2,.14,-6.9,-2);wall(floor,.14,4,-6,-23);wall(floor,4.2,.14,-3.9,-21);
   label(floor,'VICEDECANATURA',-3.9,2.8,-23,8);label(floor,'SALÓN DE ACTOS',-8.3,2.8,-17,8);label(floor,'DECANATURA',-6.5,2.8,-6,7);
   sideWall(floor,1.8,-25,0,[-17,-5]);door(floor,1.8,-17,'BIBLIOTECA',true);door(floor,1.8,-5,'OFICINA',true);
   wall(floor,.14,7,6,-5.5);wall(floor,4.2,.14,3.9,-9);wall(floor,10.2,.14,6.9,-2);label(floor,'OFICINA · LICITACIÓN',3.9,2.8,-5.5,8);label(floor,'BIBLIOTECA',8,2.8,-17,7);
   // Bancos de la biblioteca según el croquis, independientes de los del jardín.
   for(const x of [4,7,10]){box(floor,2.2,.14,.65,x,.5,-23,0xa77945);for(const dx of [-.8,.8])box(floor,.09,.5,.5,x+dx,.2,-23,0x64716d)}
  }else{
   for(const side of [-1,1]){sideWall(floor,side*1.8,-25,0,[-20,-10]);for(const z of [-20,-10]){door(floor,side*1.8,z,'AULA',true);label(floor,'AULA',side*7,2.8,z,5)}wall(floor,10.2,.14,side*6.9,-15)}
  }
  for(const side of [-1,1])for(const z of [-24,-11,0,7,18,24])box(floor,.25,h,.25,side*1.6,h/2,z,0xc8c1b2);
  for(const z of [-22,-14,-6,11,21]){box(floor,.08,1.2,2,-12.1,1.7,z,0x91b4bd);if(level>0||z!==-14)box(floor,.08,1.2,2,12.1,1.7,z,0x91b4bd)}
  label(floor,'PASILLO',0,.7,16,6);floorLabels.push(label(floor,level===0?'PB · VETERINARIA':'PISO '+level+' · AULAS',-3,.8,-28,12));
  if(level<2){stairs(-6,3,level,'IZQUIERDA');stairs(6,3,level,'DERECHA')}
 }
 box(roof,24.4,.25,50.4,0,3*h,0,0xbcb8a9);label(outside,'ENTRADA',0,.7,27,6);label(outside,'ACCESO BIBLIOTECA',14,.7,-18,9);
 const end=new THREE.Vector3(vice?-3.9:-6.2,.35,vice?-23:-6);
 const points=[new THREE.Vector3(0,.2,32),new THREE.Vector3(0,.25,25),new THREE.Vector3(0,.35,22),new THREE.Vector3(0,.35,end.z),new THREE.Vector3(-1.8,.35,end.z),end];
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));const stops=[2,3,5].map(i=>distances[i]/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floors[0].add(destination);box(floors[0],1.8,.06,1.5,end.x,.03,end.z,0xf1d263);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
