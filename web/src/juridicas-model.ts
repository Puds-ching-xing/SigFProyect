import * as THREE from 'three';

export const JURIDICAS_FLOOR_HEIGHT=3.3;
export const JURIDICAS_FLOOR_DESCRIPTIONS=[
 'Nivel de oficinas según el croquis en L: entrada por el extremo superior del pasillo, decanatura primero, Dirección de Carrera de Derecho al medio y vicedecanatura cerca del giro. El número de piso no está indicado.'
];

export function buildJuridicas(scene:THREE.Scene,vice:boolean){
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
 box(outside,48,.35,55,0,-.5,-2,0xdce1d8);
 const grid=new THREE.GridHelper(56,28,0xb6c7c3,0xe5eae5);grid.position.set(0,-.31,-2);outside.add(grid);
 // Dos alas de una sola planta en L, sin rellenar el patio del ángulo interior.
 box(floor,12,.22,26,-10,-.12,-9,0xeee9dc);
 box(floor,34,.22,12,1,-.12,10,0xeee9dc);
 wall(.16,26,-16,-9);wall(9,.16,-11.5,-22);
 wall(.16,26,-4,-9);wall(.16,12,18,10);wall(22,.16,7,4);
 wall(34,.16,1,16);wall(.16,12,-16,10);
 // Puertas de vidrio frente al pasillo, en el orden anotado por el usuario.
 const rooms=[{z:-15,title:'DECANATURA',width:5.5},{z:-7.5,title:'DIRECCIÓN · CARRERA DE DERECHO',width:9},{z:.5,title:'VICEDECANATURA',width:6.5}];
 let cursor=-22;
 for(const room of rooms){
  const z=room.z;
  wall(.13,z-.85-cursor,-7,(cursor+z-.85)/2);cursor=z+.85;
  const panel=box(floor,.08,2.3,1.5,-7,1.15,z,0x98bdc5);panel.material.transparent=true;panel.material.opacity=.32;panel.material.roughness=.2;panel.name='juridicas-door-'+room.title;
  for(const dz of [-.82,.82])box(floor,.13,2.4,.08,-7,1.2,z+dz,0x6a7c7b);
  box(floor,.13,.1,1.72,-7,2.4,z,0x6a7c7b);box(floor,.08,.5,.045,-6.88,1.1,z+.5,0xcbd5d4);
  label(floor,room.title,-10,2.8,z,room.width);
 }
 wall(.13,4-cursor,-7,(cursor+4)/2);
 for(const z of [-19,-11,-3])wall(9,.13,-11.5,z);
 // El croquis muestra escaleras junto al extremo inferior, sin precisar a qué piso llevan.
 for(let step=0;step<4;step++)box(outside,3,.12,1,-11,-.3+step*.1,19.5-step*.9,0xbfb8a6);
 label(outside,'ESCALERAS · REFERENCIA',-11,.7,20.8,8,'#637981');
 box(outside,4,.08,5,-5.5,-.24,-24,0xd4cbb6);
 label(outside,'ENTRADA AL PASILLO',-5.5,.7,-26,7);
 label(floor,'PASILLO',-5.5,1,-18,4);
 floorLabels.push(label(floor,'JURÍDICAS · NIVEL DE OFICINAS',3,.8,13,10));
 box(roof,12.3,.23,26.3,-10,JURIDICAS_FLOOR_HEIGHT,-9,0xbdb9a9);
 box(roof,34.3,.23,12.3,1,JURIDICAS_FLOOR_HEIGHT,10,0xbdb9a9);
 const end=new THREE.Vector3(-8.5,.35,vice?.5:-15);
 const points=[new THREE.Vector3(-5.5,.2,-25),new THREE.Vector3(-5.5,.35,-21.5),new THREE.Vector3(-5.5,.35,end.z),new THREE.Vector3(-7,.35,end.z),end];
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=[1,2,4].map(i=>distances[i]/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floor.add(destination);
 box(floor,1.7,.06,1.8,end.x,.03,end.z,0xf1cf61);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
