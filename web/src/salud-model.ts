import * as THREE from 'three';

export const SALUD_FLOOR_HEIGHT=3.3;
export const SALUD_FLOOR_DESCRIPTIONS=[
 'Planta baja: entrada con ascensor y escaleras, bloque de oficinas con decanatura y vicedecanatura, bloques de aulas alrededor del patio y área de esparcimiento. Paso peatonal cubierto junto a la avenida.',
 'Piso 1: aulas con pasillos, descansos de escaleras y baños en el nivel superior del área de esparcimiento. Distribución ilustrativa.',
 'Piso 2: aulas y pasillos de los bloques principales, conectados por sus escaleras.',
 'Piso 3: aulas y pasillos, último nivel de los bloques principales.'
];

/** Conjunto de Salud según el croquis aportado; geometría y usos no medidos son ilustrativos. */
export function buildSalud(scene:THREE.Scene,vice:boolean){
 const h=SALUD_FLOOR_HEIGHT,floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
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
  const group=new THREE.Group();group.position.set(x,0,z);if(side)group.rotation.y=Math.PI/2;group.name='salud-door-'+name;parent.add(group);
  box(group,1.45,2.3,.08,0,1.15,0,color);for(const dx of [-.78,.78])box(group,.08,2.4,.13,dx,1.2,0,0x687c82);box(group,1.65,.1,.13,0,2.4,0,0x687c82);box(group,.05,.45,.1,.5,1.1,.12,0xd0d8db);return group;
 }
 function splitWall(parent:THREE.Object3D,start:number,end:number,z:number,openings:number[]){let cursor=start;for(const x of openings){wall(parent,x-.85-cursor,.15,(cursor+x-.85)/2,z);cursor=x+.85}wall(parent,end-cursor,.15,(cursor+end)/2,z);}
 function rail(parent:THREE.Object3D,a:THREE.Vector3,b:THREE.Vector3){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,a.distanceTo(b),6),new THREE.MeshStandardMaterial({color:0x64817f}));mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());parent.add(mesh);}
 function stairs(x:number,z:number,level:number,name:string){
  const group=new THREE.Group();group.name='salud-stairs-'+name;group.position.set(x,level*h,z);scene.add(group);stairGroups.push(group);
  group.userData.lowerFloor=level;
  for(let i=0;i<12;i++){const rise=(i+1)*h/24;box(group,2.2,.16,.5,-1.4,rise-.08,-3+i*.5,0xc4cbc9);box(group,2.2,.16,.5,1.4,h/2+rise-.08,2.5-i*.5,0xc4cbc9)}
  box(group,5.2,.18,1.1,0,h/2-.09,3,0xcbd0c9);
  for(const [a,b] of [[new THREE.Vector3(-2.55,1,-3),new THREE.Vector3(-2.55,h/2+1,3)],[new THREE.Vector3(2.55,h/2+1,3),new THREE.Vector3(2.55,h+1,-3)]]){rail(group,a,b);for(let i=0;i<5;i++){const p=a.clone().lerp(b,i/4);rail(group,new THREE.Vector3(p.x,p.y-1,p.z),p)}}
 }
 box(outside,80,.3,72,4,-.5,4,0xdbe1d6);
 const grid=new THREE.GridHelper(80,40,0xb9c7bf,0xe4ebe2);grid.position.set(4,-.34,4);outside.add(grid);
 box(outside,74,.08,7,4,-.27,31,0x738083);box(outside,70,.12,3.8,4,-.18,24,0xd5cfbe);box(outside,71,.18,4.5,4,3,24,0x99a8a4);
 for(let x=-29;x<=37;x+=6)for(const z of [22,26])box(outside,.12,3.2,.12,x,1.4,z,0x617e7c);
 for(let x=-28;x<40;x+=6)box(outside,2,.02,.13,x,-.2,31,0xf0ecdf);
 label(outside,'AVENIDA · ACCESO VEHICULAR',4,.6,33,18);label(outside,'PASO PEATONAL CUBIERTO',4,3.6,24,17);
 box(outside,4,.12,5,-3,-.16,21.5,0xd4cebc);box(outside,25,.12,3,13.5,-.16,20,0xd4cebc);
 box(outside,43,.12,3,5,-.16,6,0xd4cebc);box(outside,3,.12,28,-16,-.16,-6,0xd4cebc);box(outside,3,.12,26,27,-.16,4,0xd4cebc);box(outside,44,.12,3,5,-.16,-7,0xd4cebc);
 box(outside,3,.12,3,4,-.16,-8,0xd4cebc);box(outside,3,.12,3,-3,-.16,7,0xd4cebc);
 box(outside,33,.05,10,5,-.28,-.5,0x8caa72);label(outside,'PATIO DEL CONJUNTO',5,.4,-.5,12);
 for(let level=0;level<4;level++){
  const floor=new THREE.Group();floor.position.y=level*h;floors.push(floor);scene.add(floor);
  // Bloque norte: dos filas de aulas y pasillo central; escalera a la derecha.
  const north=new THREE.Group();north.name='salud-north-'+level;floor.add(north);
  box(north,19,.22,16,3.5,-.12,-17,0xf0ebdd);box(north,5,.22,8,15.5,-.12,-21,0xf0ebdd);box(north,5,.22,1,15.5,-.12,-9.5,0xf0ebdd);
  if(level===0)box(north,5,.22,7,15.5,-.12,-13.5,0xf0ebdd);
  wall(north,24,.16,6,-25);wall(north,.16,16,-6,-17);wall(north,.16,16,18,-17);splitWall(north,-6,18,-9,[4]);door(north,4,-9,'ENTRADA-AULAS');
  for(const z of [-19,-16]){splitWall(north,-6,13,z,[-3,3,9.5]);for(const x of [-3,3,9.5]){door(north,x,z,'AULA');label(north,'AULA',x,2.8,z===-19?-22:-12.5,4)}for(const x of [0,6])wall(north,.14,z===-19?6:7,x,z===-19?-22:-12.5)}
  label(north,'PASILLO · AULAS',3,.8,-17.5,9);
  // Ala izquierda: aulas al lado del corredor y escaleras al extremo.
  const left=new THREE.Group();left.name='salud-left-'+level;floor.add(left);
  box(left,10,.22,25,-23,-.12,.5,0xf0ebdd);box(left,10,.22,1,-23,-.12,19.5,0xf0ebdd);if(level===0)box(left,10,.22,6,-23,-.12,16,0xf0ebdd);
  wall(left,.16,32,-28,4);wall(left,10,.16,-23,-12);wall(left,10,.16,-23,20);
  // Acceso lateral al corredor desde el patio.
  wall(left,.16,23,-18,-.5);wall(left,.16,7,-18,16.5);door(left,-18,12,'ENTRADA-LATERAL',true);
  let cursor=-12;for(const z of [-9,-3,3,9]){wall(left,.14,z-.85-cursor,-21,(cursor+z-.85)/2);cursor=z+.85;door(left,-21,z,'AULA',true);label(left,'AULA',-24.5,2.8,z,4)}wall(left,.14,12-cursor,-21,(cursor+12)/2);
  for(const z of [-6,0,6,12])wall(left,7,.14,-24.5,z);label(left,'PASILLO',-19.5,.7,3,5);
  // Acceso principal con ascensor y escalera, aulas en niveles superiores.
  const entry=new THREE.Group();entry.name='salud-entry-'+level;floor.add(entry);
  box(entry,10,.22,12,-5,-.12,14,0xf0ebdd);box(entry,6,.22,3,-13,-.12,9.5,0xf0ebdd);box(entry,6,.22,1,-13,-.12,19.5,0xf0ebdd);if(level===0)box(entry,6,.22,8,-13,-.12,15,0xf0ebdd);
  wall(entry,.16,12,-16,14);wall(entry,.16,12,0,14);splitWall(entry,-16,0,20,[-3]);door(entry,-3,20,'ENTRADA-PRINCIPAL',false,0x426e8c);splitWall(entry,-16,0,8,[-3]);door(entry,-3,8,'PATIO');
  box(entry,3,2.9,3,-7,1.45,13.5,0xaeb5b8);door(entry,-7,15.05,'ASCENSOR',false,0x8e999f);label(entry,'ASCENSOR',-7,3.05,13.5,6);
  if(level>0){wall(entry,.14,2.15,-4,9.075);wall(entry,.14,8.15,-4,15.925);wall(entry,6,.14,-7,17);door(entry,-4,11,'AULA',true);label(entry,'AULAS',-7,2.8,10,5)}
  // Fila administrativa en PB; aulas sobre ella en los demás niveles.
  const admin=new THREE.Group();admin.name='salud-offices-'+level;floor.add(admin);box(admin,22,.22,8,15,-.12,13,0xf0ebdd);
  wall(admin,22,.16,15,9);wall(admin,.16,8,4,13);wall(admin,.16,8,26,13);
  const xs=[6.2,10.6,15,19.4,23.8];splitWall(admin,4,26,17,xs);
  for(let i=0;i<xs.length;i++){
   const x=xs[i],title=level===0?['OFICINAS','DECANATURA','DIRECCIÓN · CARRERA','VICEDECANATURA','VICE · FARMACIA'][i]:'AULA';door(admin,x,17,title,false,level===0?0x426e8c:0x805a3e);label(admin,title,x,2.9,12.7,title.includes('DIRECCIÓN')?7:6);if(i<4)wall(admin,.14,level===0?8:6,x+2.2,level===0?13:14);
  }
  // En niveles superiores el corredor corre detrás de las aulas.
  if(level>0){for(const x of xs)door(admin,x,11,'AULA-INTERIOR');splitWall(admin,4,26,11,xs);label(admin,'PASILLO',15,.65,10,6)}
  if(level<2){
   const recreation=new THREE.Group();recreation.name='salud-recreation-'+level;floor.add(recreation);
   box(recreation,9,.22,12,33.5,-.12,5,0xf0ebdd);if(level===0)box(recreation,9,.22,6,33.5,-.12,14,0xf0ebdd);
   wall(recreation,.16,18,38,8);wall(recreation,.16,8.15,29,3.075);wall(recreation,.16,8.15,29,12.925);door(recreation,29,8,'ESPARCIMIENTO',true);wall(recreation,9,.16,33.5,-1);wall(recreation,9,.16,33.5,17);
   if(level===0){for(const z of [3,8])box(recreation,4,.45,.8,33.5,.25,z,0xa98152);label(recreation,'ÁREA DE ESPARCIMIENTO',33.5,1.3,6,11)}else{splitWall(recreation,29,38,5,[31.3,35.7]);wall(recreation,.14,6,33.5,2);door(recreation,31.3,5,'BAÑO');door(recreation,35.7,5,'BAÑO');label(recreation,'BAÑOS · NIVEL SUPERIOR',33.5,2.8,2,10)}
  }
  for(const [x,z] of [[-17,7],[1,7],[27,7],[-17,-7],[27,-7]])box(floor,.32,h,.32,x,h/2,z,0xc6c2b4);
  floorLabels.push(label(floor,level===0?'PB · SALUD HUMANA':'PISO '+level+' · AULAS',4,.8,-28,13));
  if(level<3){stairs(15.5,-14,level,'NORTE');stairs(-23,16,level,'IZQUIERDA');stairs(-13,14,level,'ENTRADA')}
 }
 stairs(33.5,14,0,'ESPARCIMIENTO');
 for(const [w,d,x,z] of [[24,16,6,-17],[10,32,-23,4],[16,12,-8,14],[22,8,15,13]])box(roof,w+.3,.25,d+.3,x,4*h,z,0xbebbad);
 box(roof,9.3,.25,18.3,33.5,2*h,8,0xbebbad);
 label(outside,'ENTRADA PRINCIPAL',-3,.8,21,10);
 const end=new THREE.Vector3(vice?19.4:10.6,.35,15);
 const points=[new THREE.Vector3(-3,.2,29),new THREE.Vector3(-3,.25,22),new THREE.Vector3(end.x,.35,20),new THREE.Vector3(end.x,.35,17),end];
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));const stops=[1,2,4].map(i=>distances[i]/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floors[0].add(destination);box(floors[0],1.8,.06,1.5,end.x,.03,end.z,0xf1d263);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
