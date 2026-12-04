import * as THREE from 'three';

export const CONTABLES_FLOOR_HEIGHT=3.3;
export const CONTABLES_FLOOR_DESCRIPTIONS=[
 'Planta baja según el croquis: seis ambientes en dos filas. Vicedecanato en la puerta azul central del frente y decanato en la puerta azul de la derecha. Atrás hay aulas y pasillo central; accesos peatonales y paso cubierto al frente del conjunto.',
 'Primer piso según el segundo croquis: bloque izquierdo subdividido, ambiente amplio al fondo y dos ambientes al frente derecho. Se agrega un bloque posterior de aulas, pasillo central, escaleras y puentes en el último piso.'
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
 function rail(parent:THREE.Object3D,a:THREE.Vector3,b:THREE.Vector3){
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,a.distanceTo(b),6),new THREE.MeshStandardMaterial({color:0x796045}));bar.position.copy(a).add(b).multiplyScalar(.5);bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());parent.add(bar);
 }
 box(outside,58,.35,72,0,-.5,8,0xdbe2e3);
 const grid=new THREE.GridHelper(70,35,0xb6c7d1,0xe4e9eb);grid.position.set(0,-.31,8);outside.add(grid);
 box(outside,40,.08,4,0,-.25,12.5,0xd7d0bb);
 label(outside,'ACCESO A OFICINAS · PLANTA BAJA',5,.5,15,10);
 for(let f=0;f<2;f++){
  const y=f*h,floor=new THREE.Group();floors.push(floor);scene.add(floor);
  box(floor,36,.22,20,0,y-.12,0,0xf0ecdf);
  for(const x of [-17.9,17.9])wall(floor,.18,20,x,y,0);
  let north=-18;
  for(const x of [-13,10]){wall(floor,x-.9-north,.18,(north+x-.9)/2,y,-9.9);north=x+.9;door(floor,x,y,-9.95,'ENTRADA')}
  wall(floor,18-north,.18,(north+18)/2,y,-9.9);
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
   let south=-18;
   for(const x of [-16,16]){wall(floor,x-.9-south,.18,(south+x-.9)/2,y,9.9);south=x+.9;door(floor,x,y,9.95,'PUENTE')}
   wall(floor,18-south,.18,(south+18)/2,y,9.9);
   wall(floor,.16,20,-8,y,0);
   wall(floor,10,.16,-13,y,-5);
   wall(floor,26,.16,5,y,-1);
   wall(floor,.16,11,6,y,4.5);
   for(const [x,z] of [[-10.5,-10],[4.5,-10],[-1,10],[12,10]]){
    const window=box(floor,2.6,1.05,.08,x,y+1.7,z,0x566e7c);upperWalls.push(window);
   }
   label(floor,'AMBIENTES · USO NO INDICADO',3,y+.7,-5,9,'#667b88');
  }
  const annex=new THREE.Group();annex.name='contables-classroom-block-'+f;floor.add(annex);
  if(f===0)box(annex,42,.22,14,0,y-.12,31,0xf0ecdf);
  else{
   box(annex,36,.22,14,-3,y-.12,31,0xf0ecdf);
   box(annex,6,.22,5.5,18,y-.12,26.75,0xf0ecdf);
   box(annex,6,.22,2.5,18,y-.12,36.75,0xf0ecdf);
  }
  for(const x of [-21,21])wall(annex,.18,14,x,y,31);
  wall(annex,42,.18,0,y,38);
  let front=-21;
  for(const x of [-18,18]){wall(annex,x-.9-front,.18,(front+x-.9)/2,y,24);front=x+.9;door(annex,x,y,24,'ACCESO A AULAS')}
  wall(annex,21-front,.18,(front+21)/2,y,24);
  const rows=[{z:29,start:-15,end:12,doors:[-10.5,-1.5,7.5],partitions:[-6,3],roomZ:26.5},{z:33,start:-21,end:15,doors:[-15,-3,9],partitions:[-9,3],roomZ:35.5}];
  for(const row of rows){
   let cursor=row.start;
   for(const x of row.doors){
    wall(annex,x-.8-cursor,.14,(cursor+x-.8)/2,y,row.z);cursor=x+.8;
    const panel=box(annex,1.4,2.3,.08,x,y+1.15,row.z,0x895a37);panel.name='contables-classroom-door';
    for(const dx of [-.76,.76])box(annex,.08,2.4,.12,x+dx,y+1.2,row.z,0x607784);
    box(annex,1.6,.1,.12,x,y+2.4,row.z,0x607784);label(annex,'AULA',x,y+2.8,row.roomZ,4);
   }
   wall(annex,row.end-cursor,.14,(cursor+row.end)/2,y,row.z);
   for(const x of row.partitions)wall(annex,.14,5,x,y,row.roomZ);
  }
  wall(annex,.14,5,-15,y,26.5);wall(annex,.14,5,12,y,26.5);
  for(const x of [-17,-7,3,13]){box(annex,1.6,1.1,.08,x,y+1.7,38.12,0x8eaeb7);box(annex,.3,h,.3,x,y+h/2,31,0xc5beb0)}
  label(annex,'PASILLO CENTRAL · AULAS',-2,y+.8,31,12);
  if(f===1){
   const bridge=new THREE.Group();bridge.name='contables-upper-bridges';floor.add(bridge);
   for(const [x,arrival] of [[-16,-18],[16,18]]){
    const a=new THREE.Vector3(x,y,10),b=new THREE.Vector3(arrival,y,24),mid=a.clone().add(b).multiplyScalar(.5),length=a.distanceTo(b);
    const deck=box(bridge,2.8,.22,length+.7,mid.x,y-.12,mid.z,0xd0cabc);deck.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
    const dx=(b.z-a.z)/length*1.3,dz=-(b.x-a.x)/length*1.3;
    for(const sign of [-1,1]){
     const start=new THREE.Vector3(a.x+sign*dx,y+1,a.z+sign*dz),end=new THREE.Vector3(b.x+sign*dx,y+1,b.z+sign*dz);rail(bridge,start,end);
     for(let k=0;k<=7;k++){const top=start.clone().lerp(end,k/7);rail(bridge,new THREE.Vector3(top.x,y,top.z),top)}
    }
   }
   label(bridge,'PUENTES · ÚLTIMO PISO',0,y+1.4,17,12);
  }
  floorLabels.push(label(floor,f===0?'PB · DECANATO Y VICE':'PISO 1',-20,y+1,8,6));
 }
 // Escalera en U al extremo derecho del bloque de aulas, con vacío en la losa.
 const stairs=new THREE.Group();stairs.name='contables-annex-stairs';scene.add(stairs);stairGroups.push(stairs);
 for(let i=0;i<12;i++){
  const rise=(i+1)*h/24;
  box(stairs,2,.16,.5,16.7,rise-.08,29.5+i*.5,0xc3c9c8);
  box(stairs,2,.16,.5,19.3,h/2+rise-.08,35-i*.5,0xc3c9c8);
 }
 box(stairs,4.8,.18,1.2,18,h/2-.09,35.6,0xcbd0cb);
 for(const [x,a,b] of [[15.65,new THREE.Vector3(15.65,1,29.5),new THREE.Vector3(15.65,h/2+1,35.5)],[20.35,new THREE.Vector3(20.35,h/2+1,35.5),new THREE.Vector3(20.35,h+1,29.5)]] as const){rail(stairs,a,b);for(let i=0;i<5;i++){const p=a.clone().lerp(b,i/4);rail(stairs,new THREE.Vector3(x,p.y-1,p.z),p)}}
 label(stairs,'ESCALERAS',18,.6,28,6);
 // Paso peatonal cubierto y dos accesos desde la vía al norte.
 box(outside,55,.08,6,0,-.28,-25,0x727e80);label(outside,'VÍA DE ACCESO',0,.5,-27,10);
 box(outside,51,.15,3.5,0,-.2,-19,0xd0cbbd);box(outside,52,.18,4.2,0,2.95,-19,0x8e9c98);
 for(let x=-24;x<=24;x+=8)for(const z of [-20.7,-17.3])box(outside,.12,3.1,.12,x,1.3,z,0x687e7b);
 label(outside,'PASO PEATONAL CUBIERTO',0,3.5,-19,14);
 for(const x of [-13,10])box(outside,2.7,.12,7.5,x,-.17,-13.7,0xd2ccbb);
 for(const x of [-20.5,21.5])box(outside,2.7,.12,37,x,-.17,6,0xd2ccbb);
 box(outside,13,.12,2.7,15.75,-.17,-12,0xd2ccbb);
 box(outside,45,.12,3,0,-.17,22,0xd2ccbb);
 box(roof,36.4,.25,20.4,0,2*h,0,0xbab7a8);
 box(roof,42.4,.25,14.4,0,2*h,31,0xbab7a8);
 const end=new THREE.Vector3(vice?1.5:11.4,.35,8.8);
 const points=[new THREE.Vector3(10,.2,-21),new THREE.Vector3(10,.2,-12),new THREE.Vector3(21.5,.2,-12),new THREE.Vector3(21.5,.2,12),new THREE.Vector3(end.x,.2,12),new THREE.Vector3(end.x,.35,9.95),end];
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=[2,4,points.length-1].map(i=>distances[i]/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floors[0].add(destination);
 box(floors[0],2,.06,1.3,end.x,.03,end.z,0xf0cf63);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
