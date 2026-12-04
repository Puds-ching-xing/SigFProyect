import * as THREE from 'three';

export const FCET_FLOOR_HEIGHT=3.6;
export const FCET_FLOOR_DESCRIPTIONS=[
 'Dos entradas laterales, patio y escaleras centrales. Acceso hacia las oficinas del primer piso, según la corrección del usuario.',
 'Primer piso: decanato con frente acristalado y recepción; baño masculino verde a su izquierda. Decanato en el frente de vidrio izquierdo. Vicedecanato ocupa la mitad derecha del mismo frente de vidrio, con puerta propia.',
 'Segundo piso: galería superior alrededor del patio y continuación de las escaleras centrales. No se representan oficinas de destino en este nivel.'
];

/** Fotos y croquis interpretativos del ZIP FCET; medidas y giros aproximados. */
export function buildFcet(scene:THREE.Scene,vice:boolean,economics=false){
 const floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
 const outside=new THREE.Group(),roof=new THREE.Group();scene.add(outside,roof);const h=FCET_FLOOR_HEIGHT;
 function box(parent:THREE.Object3D,w:number,height:number,d:number,x:number,y:number,z:number,color:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,height,d),new THREE.MeshStandardMaterial({color,roughness:.8}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function label(parent:THREE.Object3D,value:string,x:number,y:number,z:number,color='#1b5947',width=6){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=112;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#fffffff0';ctx.roundRect(0,0,768,112,15);ctx.fill();ctx.fillStyle=color;ctx.font='bold 35px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,384,56,735);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width*112/768,1);sprite.renderOrder=5;parent.add(sprite);return sprite;
 }
 function wall(parent:THREE.Object3D,w:number,d:number,x:number,y:number,z:number,color=0xf1ead9){
  box(parent,w,.9,d,x,y+.45,z,color);upperWalls.push(box(parent,w,2.3,d,x,y+2.05,z,color));
 }
 function rail(parent:THREE.Object3D,a:THREE.Vector3,b:THREE.Vector3){
  const delta=b.clone().sub(a);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,delta.length(),8),new THREE.MeshStandardMaterial({color:0x356955}));mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());parent.add(mesh);
 }
 function glass(parent:THREE.Object3D,w:number,x:number,y:number,z:number){
  const panel=box(parent,w,2.5,.08,x,y+1.25,z,0x9ac6bd);panel.material.transparent=true;panel.material.opacity=.34;
  for(let dx=-w/2;dx<=w/2;dx+=w/4)box(parent,.07,2.6,.12,x+dx,y+1.3,z,0x7a928b);
  box(parent,w,.08,.12,x,y+2.6,z,0x7a928b);
 }
 box(outside,42,.35,52,0,-.5,1,0xdce2d8);
 const grid=new THREE.GridHelper(52,26,0xb9c9c0,0xe5eae4);grid.position.y=-.31;outside.add(grid);
 // Accesos laterales corregidos por el usuario; se elimina el antiguo frontal.
 for(const side of [-1,1]){
  const entrance=box(outside,6,.08,4,side*17,-.23,0,0xb9b5a7);
  entrance.name=side<0?'fcet-entry-left':'fcet-entry-right';
  label(outside,'ENTRADA LATERAL',side*18,.7,2,'#1b5947',6);
 }
 for(let f=0;f<3;f++){
  const floor=new THREE.Group();scene.add(floor);floors.push(floor);const y=f*h;
  // Galerías perimetrales; el vacío del patio se mantiene entre pisos.
  for(const x of [-11,11])box(floor,6,.22,40,x,y-.12,0,0xe8e5d8);
  for(const z of [-16,16])box(floor,16,.22,8,0,y-.12,z,0xe8e5d8);
  if(f===0)box(floor,16,.15,24,0,-.15,0,0xceccbe);
  for(const x of [-13.9,13.9]){
   if(f===0){
    for(const z of [-10.75,10.75])wall(floor,.18,18.5,x,y,z);
    const door=box(floor,.08,2.5,2.5,x,y+1.25,0,0x9ac6bd);door.material.transparent=true;door.material.opacity=.3;
    for(const z of [-1.5,1.5])box(floor,.22,2.8,.18,x,y+1.4,z,0x7a928b);
    box(floor,.22,.15,3.2,x,y+2.8,0,0x7a928b);
   }else wall(floor,.18,40,x,y,0);
  }
  wall(floor,28,.18,0,y,-19.9);
  // Fachada de ladrillo, ventana y acceso central fotografiado.
  for(const x of [-8,8]){
   wall(floor,12,.2,x,y,19.9,0xb87557);
   box(floor,6.5,1.1,.12,x,y+1.65,20,0x536e70);
  }
  for(const x of [-2.1,2.1])box(floor,.32,h,.35,x,y+h/2,20,0xb9bcb2);
  // El antiguo acceso del frente se cierra como fachada continua.
  wall(floor,4,.2,0,y,19.9,0xb87557);
  box(floor,3,1.1,.12,0,y+1.65,20,0x536e70);
  for(const x of [-8,8])for(const z of [-12,-4,4,12])box(floor,.32,h,.32,x,y+h/2,z,0xf1f0e8);
  if(f>0){
   for(const x of [-8,8]){
    // Vanos frente a la escalera central, en ambos lados de la galería.
    for(const [start,end] of [[-12,-2.1],[2.1,12]])rail(floor,new THREE.Vector3(x,y+1,start),new THREE.Vector3(x,y+1,end));
    for(let z=-12;z<=12;z+=1.2)if(Math.abs(z)>2.1)box(floor,.07,1,.07,x,y+.5,z,0x356955);
   }
   for(const z of [-12,12]){
    rail(floor,new THREE.Vector3(-8,y+1,z),new THREE.Vector3(8,y+1,z));
    for(let x=-8;x<=8;x+=1.2)box(floor,.07,1,.07,x,y+.5,z,0x356955);
   }
  }
  if(f<2){
   // Escaleras enfrentadas como en las fotos; no se reutiliza la escalera de FICCT.
   const stairs=new THREE.Group();scene.add(stairs);stairGroups.push(stairs);
   for(const side of [-1,1]){
    const z=side===-1?1.1:-1.1;
    for(let step=0;step<18;step++)box(stairs,16/18,.17,1.45,side*(8-(step+.5)*16/18),y+(step+1)*h/18,z,0xc5c6b9);
    for(const dz of [-.8,.8])rail(stairs,new THREE.Vector3(side*8,y+1,z+dz),new THREE.Vector3(side*-8,y+h+1,z+dz));
    for(let post=0;post<9;post++)for(const dz of [-.8,.8])box(stairs,.06,.9,.06,side*(8-post*2),y+.55+post*h/8,z+dz,0x356955);
    for(const x of [-8.5,8.5])box(stairs,1.2,.2,1.8,x,y+(x*side<0?h:0),z,0xbfc3b7);
   }
  }
  if(f===1){
   // Fondo de galería: baño verde a la izquierda y recepción tras el vidrio.
   wall(floor,3,.15,-10,y,-17);
   box(floor,1.5,2.4,.12,-8,y+1.2,-17,0x316b4d);label(floor,'BAÑO H.',-8,y+2.9,-17,'#1b5947',3.7);
   // División indicada por el usuario: dos oficinas y puertas propias.
   wall(floor,.15,3,.5,y,-18.5);
   for(const [x,title,width] of [[-2.4,'DECANATO',4.8],[3.4,'VICEDECANATO',5.4]] as const){
    glass(floor,5.6,x,y,-17);
    for(const dx of [-.8,.8])box(floor,.06,2.5,.12,x+dx,y+1.25,-16.95,0x718b82);
    box(floor,.05,.6,.08,x+.5,y+1.1,-16.82,0xd2ddda);
    if(title)label(floor,title,x,y+2.9,-17,'#1b5947',width);
    box(floor,3,.95,.8,x,y+.5,-19,0xb39a77);
   }

  }
  if(f===1){
   // Frente opuesto del mismo primer piso: decanato de Económicas.
   glass(floor,7.5,-2.4,y,17);
   for(const dx of [-.8,.8])box(floor,.06,2.5,.12,-2.4+dx,y+1.25,16.95,0x718b82);
   box(floor,.05,.6,.08,-1.9,y+1.1,16.82,0xd2ddda);
   label(floor,'DECANATO · ECONÓMICAS',-2.4,y+2.9,17,'#1b5947',10);
  }
  floorLabels.push(label(floor,['PB · ACCESOS','PISO 1 · DECANATO / VICE','PISO 2 · GALERÍA'][f],-16,y+1,12,'#1b5947',6));
 }
 // Cubierta liviana parcial elevada sobre el patio, visible en las fotos.
 for(const x of [-4,4]){
  const panel=box(roof,8.2,.12,16,x,11.3,1,0xc4cabe);panel.rotation.z=x<0?.18:-.18;
 }
 for(const z of [-7,-3,1,5,9])box(roof,16,.1,.12,0,10.65,z,0x7a8b82);
 label(roof,'CUBIERTA PARCIAL',0,12.3,1,'#526b62',6);
 const points=[new THREE.Vector3(-18,.35,0),new THREE.Vector3(-9,.35,0),new THREE.Vector3(-8,.35,1.1)];
 const indices=[points.length-1];
 // Ambos destinos comparten el ascenso al primer piso.
 for(let step=0;step<18;step++){
  const x=-8+step*16/18,next=-8+(step+1)*16/18;
  points.push(new THREE.Vector3(x,.35+(step+1)*h/18,1.1),new THREE.Vector3(next,.35+(step+1)*h/18,1.1));
 }
 indices.push(points.length-1);
 points.push(new THREE.Vector3(9,h+.35,1.1),new THREE.Vector3(9,h+.35,economics?14.5:-14.5));indices.push(points.length-1);
 const end=new THREE.Vector3(economics?-2.4:vice?3.4:-2.4,h+.35,economics?17.7:-17.7);
 points.push(new THREE.Vector3(end.x,end.y,economics?14.5:-14.5),new THREE.Vector3(end.x,end.y,economics?17:-17),end);indices.push(points.length-1);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));
 destination.position.copy(end);floors[1].add(destination);
 box(floors[1],1.8,.06,.9,end.x,h+.03,end.z,0xf1ce59);
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=indices.map(i=>distances[i]/distances.at(-1)!);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
