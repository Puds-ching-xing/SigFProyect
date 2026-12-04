import * as THREE from 'three';

export const CONTABLES_FLOOR_HEIGHT=3.3;
export const CONTABLES_FLOOR_DESCRIPTIONS=[
 'Planta baja según el croquis: seis ambientes en dos filas. Vicedecanato en la puerta azul central del frente y decanato en la puerta azul de la derecha.',
 'Primer piso según el segundo croquis: bloque izquierdo subdividido, ambiente amplio al fondo y dos ambientes al frente derecho. Los usos y la conexión entre niveles no están indicados.'
];

/** Distribución aproximada de los dos croquis de Ciencias Contables aportados por el usuario. */
export function buildContables(scene:THREE.Scene,vice:boolean){
 const floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
 const outside=new THREE.Group(),roof=new THREE.Group();scene.add(outside,roof);const h=CONTABLES_FLOOR_HEIGHT;
 function box(parent:THREE.Object3D,w:number,height:number,d:number,x:number,y:number,z:number,color:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,height,d),new THREE.MeshStandardMaterial({color,roughness:.8}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function label(parent:THREE.Object3D,value:string,x:number,y:number,z:number,width=6,color='#234c70'){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=112;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#fffffff0';ctx.roundRect(0,0,768,112,15);ctx.fill();ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 36px Segoe UI';ctx.fillText(value,384,56,735);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width*112/768,1);sprite.renderOrder=5;parent.add(sprite);return sprite;
 }
 function wall(parent:THREE.Object3D,w:number,d:number,x:number,y:number,z:number){
  box(parent,w,1,d,x,y+.5,z,0xe8e1d1);upperWalls.push(box(parent,w,1.9,d,x,y+1.95,z,0xe8e1d1));
 }
 function door(parent:THREE.Object3D,x:number,y:number,z:number,title:string){
  box(parent,1.55,2.4,.1,x,y+1.2,z,0x397eb4);
  for(const dx of [-.85,.85])box(parent,.1,2.5,.18,x+dx,y+1.25,z,0x62788b);
  box(parent,1.8,.1,.18,x,y+2.5,z,0x62788b);
  box(parent,.045,.5,.08,x+.5,y+1.15,z+.12,0xcbd4d8);
  label(parent,title,x,y+2.9,z+.2,title==='VICEDECANATO'?6:5);
 }
 box(outside,44,.35,31,0,-.5,2,0xdbe2e3);
 const grid=new THREE.GridHelper(44,44,0xb6c7d1,0xe4e9eb);grid.position.y=-.31;outside.add(grid);
 box(outside,40,.08,4,0,-.25,12.5,0xd7d0bb);
 label(outside,'ACCESO A OFICINAS · PLANTA BAJA',5,.5,15,10);
 for(let f=0;f<2;f++){
  const y=f*h,floor=new THREE.Group();floors.push(floor);scene.add(floor);
  box(floor,36,.22,20,0,y-.12,0,0xf0ecdf);
  for(const x of [-17.9,17.9])wall(floor,.18,20,x,y,0);
  wall(floor,36,.18,0,y,-9.9);
  if(f===0){
   const doors=[1.5,11.4];let cursor=-18;
   for(const x of doors){wall(floor,x-.9-cursor,.18,(cursor+x-.9)/2,y,9.9);cursor=x+.9}
   wall(floor,18-cursor,.18,(cursor+18)/2,y,9.9);
   for(const x of [-11,6])wall(floor,.16,20,x,y,0);
   wall(floor,36,.16,0,y,-2);
   door(floor,1.5,y,9.95,'VICEDECANATO');door(floor,11.4,y,9.95,'DECANATO');
   for(const [x,z] of [[-17.9,-6],[-17.9,4],[-6,-9.9],[17.9,-6]])box(floor,.38,h,.38,x,y+h/2,z,0xc9b59a);
   for(const x of doors)box(outside,2,.12,1,x,-.16,10.6,0xbfb9aa);
  }else{
   wall(floor,36,.18,0,y,9.9);
   wall(floor,.16,20,-8,y,0);
   wall(floor,10,.16,-13,y,-5);
   wall(floor,26,.16,5,y,-1);
   wall(floor,.16,11,6,y,4.5);
   for(const [x,z] of [[-10.5,-10],[4.5,-10],[-1,10],[12,10]]){
    const window=box(floor,2.6,1.05,.08,x,y+1.7,z,0x566e7c);upperWalls.push(window);
   }
   label(floor,'AMBIENTES · USO NO INDICADO',3,y+.7,-5,9,'#667b88');
  }
  floorLabels.push(label(floor,f===0?'PB · DECANATO Y VICE':'PISO 1',-20,y+1,8,6));
 }
 box(roof,36.4,.25,20.4,0,2*h,0,0xbab7a8);
 const end=new THREE.Vector3(vice?1.5:11.4,.35,8.8);
 const points=[new THREE.Vector3(0,.2,14),new THREE.Vector3(end.x,.2,12),new THREE.Vector3(end.x,.35,9.95),end];
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=distances.slice(1).map(distance=>distance/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floors[0].add(destination);
 box(floors[0],2,.06,1.3,end.x,.03,end.z,0xf0cf63);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
