import * as THREE from 'three';

export const HABITAT_FLOOR_HEIGHT=3.3;
export const HABITAT_FLOOR_DESCRIPTIONS=[
 'Planta baja según la referencia aportada: entrada lateral, pasillo y oficinas de decanatura y vicedecanatura. Las divisiones y distancias son aproximadas.'
];

export function buildHabitat(scene:THREE.Scene,vice:boolean){
 const floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
 const outside=new THREE.Group(),roof=new THREE.Group(),floor=new THREE.Group();scene.add(outside,roof,floor);floors.push(floor);
 function box(parent:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,color:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function wall(w:number,d:number,x:number,z:number){
  box(floor,w,.95,d,x,.475,z,0xe9e2d3);upperWalls.push(box(floor,w,2.05,d,x,1.975,z,0xe9e2d3));
 }
 function label(parent:THREE.Object3D,value:string,x:number,y:number,z:number,width=6,color='#2b526b'){
  const canvas=document.createElement('canvas');canvas.width=900;canvas.height=112;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#fffffff0';ctx.roundRect(0,0,900,112,15);ctx.fill();ctx.fillStyle=color;ctx.font='bold 36px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,450,56,865);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width*112/900,1);sprite.renderOrder=5;parent.add(sprite);return sprite;
 }
 // Bloque alargado: se desarrolla solo el nivel indicado por el usuario.
 box(outside,64,.25,28,0,-.4,0,0xdde2df);
 const grid=new THREE.GridHelper(66,33,0xb6c7c3,0xe5eae5);grid.position.y=-.26;outside.add(grid);
 box(floor,52,.22,12,0,-.12,0,0xeee9dc);
 wall(52,.16,0,-6);wall(.16,12,-26,0);wall(.16,12,26,0);
 // Frente con apertura de entrada; el pasillo conecta ambas oficinas sin subir.
 wall(10,.16,-21,6);wall(39,.16,6.5,6);
 function glassDoor(x:number,z:number,name:string){
  const panel=box(floor,1.65,2.35,.08,x,1.175,z,0x98bdc5);panel.material.transparent=true;panel.material.opacity=.32;panel.material.roughness=.2;panel.name='habitat-door-'+name;
  for(const dx of [-.9,.9])box(floor,.09,2.5,.12,x+dx,1.25,z,0x657b80);
  box(floor,1.9,.1,.12,x,2.5,z,0x657b80);box(floor,.06,.5,.12,x+.55,1.15,z+.1,0xd8e0e1);
 }
 glassDoor(-15,6,'entrada');
 // Rojo: decanatura; amarillo: vice en el tramo vecino de la misma fachada.
 const rooms=[{x:-11,title:'VICEDECANATURA',color:'#6b581d'},{x:-5,title:'DECANATURA',color:'#8f3944'}];
 let cursor=-26;
 for(const room of rooms){
  wall(room.x-.95-cursor,.15,(cursor+room.x-.95)/2,0);cursor=room.x+.95;
  glassDoor(room.x,0,room.title);label(floor,room.title,room.x,2.95,-2.4,7,room.color);
 }
 wall(26-cursor,.15,(cursor+26)/2,0);
 for(const x of [-14,-8,-2,8,17])wall(.14,6,x,-3);
 // Ventanas de referencia; no se inventan usos para los otros ambientes.
 for(let x=-23;x<=24;x+=3)box(floor,1.5,1.15,.08,x,1.7,-6.1,0x88aab5);
 box(outside,4,.08,4,-15,-.2,8,0xc9c5b8);
 label(outside,'ENTRADA LATERAL',-15,.8,10,8);
 label(floor,'PASILLO · PLANTA BAJA',11,.75,3,10);
 floorLabels.push(label(floor,'HÁBITAT, DISEÑO Y ARTE · PB',8,.8,-4,12));
 box(roof,52.3,.23,12.3,0,HABITAT_FLOOR_HEIGHT,0,0xc9c5b8);
 const end=new THREE.Vector3(vice?-11:-5,.35,-2);
 const points=[new THREE.Vector3(-15,.2,10),new THREE.Vector3(-15,.35,5),new THREE.Vector3(-15,.35,2),new THREE.Vector3(end.x,.35,2),end];
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=[1,3,4].map(i=>distances[i]/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floor.add(destination);
 box(floor,1.7,.06,1.8,end.x,.03,end.z,0xf1cf61);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
