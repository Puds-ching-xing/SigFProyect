import * as THREE from 'three';

export const HUMANIDADES_FLOOR_HEIGHT=3.3;
export const HUMANIDADES_FLOOR_DESCRIPTIONS=[
 'Solo planta baja: entrada por el extremo izquierdo y acceso por el borde superior, puertas de vidrio de decanato y vicedecanato al fondo, cuatro puertas de madera y divisiones interiores según las líneas del usuario. Proporciones aproximadas según el dibujo.'
];

export function buildHumanidades(scene:THREE.Scene,vice:boolean){
 const floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
 const outside=new THREE.Group(),roof=new THREE.Group(),floor=new THREE.Group();scene.add(outside,roof,floor);floors.push(floor);
 function box(parent:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,color:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function wall(w:number,d:number,x:number,z:number){
  box(floor,w,.95,d,x,.475,z,0xe8e1d0);upperWalls.push(box(floor,w,2.05,d,x,1.975,z,0xe8e1d0));
 }
 function label(parent:THREE.Object3D,value:string,x:number,y:number,z:number,width=6,color='#244e68'){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=112;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#fffffff0';ctx.roundRect(0,0,768,112,14);ctx.fill();ctx.fillStyle=color;ctx.font='bold 36px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,384,56,735);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width*112/768,1);sprite.renderOrder=5;parent.add(sprite);return sprite;
 }
 box(outside,56,.35,52,0,-.55,5,0xd8e0d2);
 const grid=new THREE.GridHelper(56,28,0xb8c9bd,0xe3e9df);grid.position.set(0,-.36,5);outside.add(grid);
 const pond=new THREE.Shape();pond.moveTo(-1,-2);pond.lineTo(15,-1);pond.quadraticCurveTo(22,-2,22,-10);pond.lineTo(21,-23);pond.quadraticCurveTo(9,-27,-2,-22);pond.lineTo(-3,-7);pond.quadraticCurveTo(-3,-2,-1,-2);
 const water=new THREE.Mesh(new THREE.ShapeGeometry(pond),new THREE.MeshStandardMaterial({color:0x43b3c7,roughness:.55,side:THREE.DoubleSide}));water.rotation.x=-Math.PI/2;water.position.y=-.32;outside.add(water);
 const edge=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pond.getPoints(64).map(p=>new THREE.Vector3(p.x,-.3,-p.y))),new THREE.LineBasicMaterial({color:0xb3d8ba}));outside.add(edge);
 label(outside,'CURICHI',9,.4,14,7,'#24708c');
 // Bloque horizontal del croquis, sin pisos superiores.
 box(floor,26,.22,11,9,-.12,-8.5,0xede8d9);
 // Puertas según la captura: vidrio al norte y madera en los laterales / frente.
 const glassDoors=[4.8,10.6],woodDoors=[5.2,20.5];
 function facadeWithDoors(z:number,positions:number[]){
  let cursor=-4;
  for(const x of positions){wall(x-.8-cursor,.16,(cursor+x-.8)/2,z);cursor=x+.8}
  wall(22-cursor,.16,(cursor+22)/2,z);
 }
 function door(x:number,z:number,material:'glass'|'wood',side=false){
  const pivot=new THREE.Group();pivot.position.set(x,0,z);if(side)pivot.rotation.y=Math.PI/2;floor.add(pivot);
  const panel=box(pivot,1.4,2.3,.08,0,1.15,0,material==='glass'?0x93b5bd:0x885634);
  panel.material.transparent=material==='glass';panel.material.opacity=material==='glass'?.42:1;
  for(const dx of [-.75,.75])box(pivot,.08,2.4,.12,dx,1.2,0,0x607d87);
  box(pivot,1.6,.1,.12,0,2.4,0,0x607d87);box(pivot,.05,.5,.08,.45,1.1,.12,0xcbd7da);
  pivot.name='humanidades-door-'+material;
 }
 facadeWithDoors(-14,glassDoors);facadeWithDoors(-3,woodDoors);wall(.16,11,22,-8.5);
 // Dos vanos cafés en la fachada izquierda.
 const sideOpenings=[-12,-6];let start=-14;
 for(const z of sideOpenings){wall(.16,z-.8-start,-4,(start+z-.8)/2);start=z+.8;door(-4,z,'wood',true)}
 wall(.16,-3-start,-4,(start-3)/2);
 for(const x of woodDoors)door(x,-3,'wood');
 for(const [x,w,title] of [[4.8,3.2,'DECANATO'],[10.6,4,'VICEDECANATO']] as const){
  for(const side of [x-w/2,x+w/2])wall(.13,3,side,-12.5);
  wall(w,.13,x,-11);
  door(x,-14,'glass');label(floor,title,x,2.8,-14,title==='DECANATO'?4.8:5.8);
 }
 // Líneas interiores añadidas sobre la misma planta del dibujo.
 wall(.15,11,.2,-8.5);
 wall(4.2,.15,-1.9,-10.1);
 wall(18.3,.15,9.35,-6.6);
 wall(.15,7.6,18.5,-6.8);
 wall(9.4,.15,17.3,-10.6);
 // Bloque auxiliar vertical y pequeño volumen, sin usos deducidos.
 box(floor,9,.22,20,-16,-.12,10,0xede8d9);
 for(const x of [-20.5,-11.5])wall(.16,20,x,10);
 for(const z of [0,20])wall(9,.16,-16,z);
 box(floor,4.5,.22,3.5,-7.5,-.12,-13,0xede8d9);
 // Entrada al extremo izquierdo, rodeando por el borde superior del bloque.
 for(let step=0;step<3;step++)box(floor,3,.1,1.1,-23,-.25+step*.1,2.5-step*1.1,0xc0b8a6);
 box(floor,3,.18,13,-23,-.12,-3.5,0xd8d2c1);
 box(floor,14,.18,3,-17,-.12,-8,0xd8d2c1);
 box(floor,3,.18,10,-11,-.12,-12,0xd8d2c1);
 box(floor,33,.18,3,5.5,-.12,-16,0xd8d2c1);
 label(floor,'ENTRADA · ACCESO SUPERIOR',-23,.7,4,8);
 floorLabels.push(label(floor,'HUMANIDADES · PLANTA BAJA',8,.8,-4,9));
 box(roof,26.3,.22,11.3,9,HUMANIDADES_FLOOR_HEIGHT,-8.5,0xbab8a9);
 box(roof,9.3,.22,20.3,-16,HUMANIDADES_FLOOR_HEIGHT,10,0xbab8a9);
 const end=new THREE.Vector3(vice?10.6:4.8,.35,-12.2);
 const points=[new THREE.Vector3(-26,.05,3),new THREE.Vector3(-23,.2,3),new THREE.Vector3(-23,.35,-8),new THREE.Vector3(-11,.35,-8),new THREE.Vector3(-11,.35,-16),new THREE.Vector3(end.x,.35,-16),new THREE.Vector3(end.x,.35,-14),end];
 const indices=[2,4,points.length-1],distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=indices.map(i=>distances[i]/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floor.add(destination);
 box(floor,1.8,.06,1.2,end.x,.03,end.z,0xf1d160);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
