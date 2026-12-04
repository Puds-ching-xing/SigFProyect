import * as THREE from 'three';

export const POLITECNICA_FLOOR_HEIGHT=3.4;
export const POLITECNICA_FLOOR_DESCRIPTIONS=[
 'Planta baja del módulo 212: galería, acceso a decanatura y vicedecanatura, patio y referencia de baños. El directorio confirma el nivel; la disposición exacta de puertas y giros es aproximada.'
];

/** Modelo ilustrativo desde fotos del paquete Politecnica_referencias_IA.zip. */
export function buildPolitecnica(scene:THREE.Scene,vice:boolean){
 const floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
 const outside=new THREE.Group(),roof=new THREE.Group(),ground=new THREE.Group();scene.add(outside,ground,roof);floors.push(ground);
 const h=POLITECNICA_FLOOR_HEIGHT;
 function box(parent:THREE.Object3D,w:number,height:number,d:number,x:number,y:number,z:number,color:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,height,d),new THREE.MeshStandardMaterial({color,roughness:.8}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function label(parent:THREE.Object3D,value:string,x:number,y:number,z:number,color='#245046',width=7){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=112;
  const ctx=canvas.getContext('2d')!;ctx.fillStyle='#ffffffef';ctx.roundRect(0,0,768,112,16);ctx.fill();ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 37px Segoe UI';ctx.fillText(value,384,56,730);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width*112/768,1);sprite.renderOrder=5;parent.add(sprite);return sprite;
 }
 const brickCanvas=document.createElement('canvas');brickCanvas.width=128;brickCanvas.height=128;
 const ctx=brickCanvas.getContext('2d')!;ctx.fillStyle='#bb8064';ctx.fillRect(0,0,128,128);ctx.strokeStyle='#d6aa8b';ctx.lineWidth=2;
 for(let row=0;row<8;row++){const y=row*16;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(128,y);ctx.stroke();for(let x=(row%2)*16;x<128;x+=32){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+16);ctx.stroke()}}
 const brick=new THREE.CanvasTexture(brickCanvas);brick.wrapS=brick.wrapT=THREE.RepeatWrapping;brick.repeat.set(3,1);brick.colorSpace=THREE.SRGBColorSpace;
 function brickBand(parent:THREE.Object3D,w:number,height:number,d:number,x:number,y:number,z:number){const mesh=box(parent,w,height,d,x,y,z,0xffffff);mesh.material.map=brick;return mesh}
 function wall(w:number,d:number,x:number,z:number,color=0xe8e6dc){
  box(ground,w,.95,d,x,.475,z,color);upperWalls.push(box(ground,w,2.05,d,x,1.975,z,color));
 }
 function glassDoor(x:number,z:number,title:string){
  const mesh=box(ground,.08,2.3,1.55,x,1.15,z,0x9abdb5);mesh.material.transparent=true;mesh.material.opacity=.36;
  for(const dz of [-.82,.82])box(ground,.13,2.4,.08,x,1.2,z+dz,0x66787a);
  box(ground,.13,.1,1.72,x,2.4,z,0x66787a);box(ground,.1,.6,.04,x+.12,1.1,z+.35,0xd2d9d8);
  label(ground,title,x+.5,2.8,z,'#245046',6.5);
 }
 box(outside,62,.35,65,4,-.5,-17,0xd9dfd6);
 const grid=new THREE.GridHelper(70,35,0xb8c7c2,0xe3eae4);grid.position.set(4,-.31,-17);outside.add(grid);
 box(outside,25,.08,44,7.5,-.25,-18,0xa7ab8f);
 // Senderos y galería cubiertos fotografiados; posición aproximada.
 box(outside,4,.08,51,-1,-.16,-16,0xc19a80);
 box(outside,25,.08,3,7.5,-.14,-18,0xc19a80);
 box(ground,19,.22,44,-12.5,-.12,-18,0xe7e4d8);
 box(ground,12,.22,44,26,-.12,-18,0xe7e4d8);
 box(ground,3,.15,44,-3.5,-.03,-18,0xd9d7cc);
 // Dos bloques paralelos; envolventes sin aulas interiores inventadas.
 for(const block of [{x:-13,w:16,levels:6,module:'212'},{x:26,w:12,levels:3,module:'202'}]){
  const {x,w,levels}=block;
  wall(.2,44,x-w/2,-18);wall(w,.2,x,-40);wall(w,.2,x,4);
  for(let level=1;level<levels;level++){
   const y=level*h;
   box(roof,w,.2,44,x,y,-18,0xd2d0c3);
   for(const side of [-1,1]){
    brickBand(roof,.18,1.35,44,x+side*w/2,y+.75,-18);
    box(roof,.12,1.45,43,x+side*w/2,y+2.1,-18,0x40575c);
    for(let z=-39;z<4;z+=3)box(roof,.18,1.5,.11,x+side*w/2,y+2.1,z,0xaab9b9);
   }
   brickBand(roof,w,1.35,.2,x,y+.75,4);box(roof,w,1.4,.15,x,y+2.1,4,0x526568);
   box(roof,w,2.9,.18,x,y+1.5,-40,0xc4c0b4);
  }
  box(roof,w+.4,.25,44.4,x,levels*h,-18,0xc2b9aa);
  for(let z=-39;z<=4;z+=7)for(const side of [-1,1])box(roof,.35,levels*h,.35,x+side*w/2,levels*h/2,z,0xa6ada9);
  label(roof,'MÓDULO '+block.module,x,levels*h+1.4,-16,'#245046',9);
 }
 // Galería del 212 con vanos y destinos distintos en PB.
 const openings=[-21,-14,0];let cursor=-40;
 for(const z of openings){if(z-.9>cursor)wall(.16,z-.9-cursor,-5,(cursor+z-.9)/2);cursor=z+.9}
 wall(.16,4-cursor,-5,(cursor+4)/2);
 glassDoor(-5,-21,'DECANATURA · REFERENCIA');glassDoor(-5,-14,'VICEDECANATURA');glassDoor(-5,0,'INGRESO MÓDULO 212');
 // Divisiones locales de referencia para explicar el destino, sin plano interior completo.
 for(const z of [-24,-18,-11])wall(8,.12,-9,z);
 glassDoor(-17,-35,'BAÑOS · REFERENCIA');
 floorLabels.push(label(ground,'PB · MÓDULO 212',-15,1,4,'#245046',8));
 label(ground,'MÓDULO 202',26,1,3,'#245046',7);
 for(let z=-38;z<4;z+=7){
  const column=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,3.3,12),new THREE.MeshStandardMaterial({color:0x7e8e8d}));column.position.set(-2.1,1.5,z);ground.add(column);
 }
 // Pasarela elevada visible en las fotos; no forma parte del recorrido a oficinas.
 box(roof,26,.35,3,7.5,h,-25,0xabad9e);
 for(const z of [-26.5,-23.5]){brickBand(roof,26,.8,.2,7.5,h+.6,z);box(roof,26,.08,.1,7.5,h+1.1,z,0x5a6c65)}
 box(roof,26,.2,3.4,7.5,h+2.7,-25,0x7d8c80);
 label(roof,'PASARELA · POSICIÓN APROX.',7.5,h+3.6,-25,'#526b62',9);
 // Patio con bancos y árboles simplificados desde las fotos.
 for(const [x,z] of [[6,-7],[13,-31],[7,-36]]){
  box(outside,4,.2,1,x,.55,z,0x73817b);for(const dx of [-1.3,1.3])box(outside,.35,.6,.8,x+dx,.2,z,0x73817b);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.26,4,8),new THREE.MeshStandardMaterial({color:0x8d7051}));trunk.position.set(x+2,1.7,z-2);outside.add(trunk);
  const leaves=new THREE.Mesh(new THREE.SphereGeometry(2.1,12,10),new THREE.MeshStandardMaterial({color:0x6d8d5f,roughness:1}));leaves.position.set(x+2,4.2,z-2);outside.add(leaves);
 }
 label(outside,'PATIO',11,.6,-12,'#526b62',4);
 // Escalinata de acceso fotografiada; la ruta interior permanece en PB.
 for(let step=0;step<3;step++)box(outside,5,.12,1,0,-.22+step*.1,7-step,0xbab8a8);
 label(outside,'ENTRADA PRINCIPAL',0,1,9,'#245046',8);
 const end=new THREE.Vector3(-8,.38,vice?-14:-21);
 box(ground,3,.06,2.7,end.x,.03,end.z,0xf0ce63);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.34,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);ground.add(destination);
 const points=[new THREE.Vector3(0,.35,8),new THREE.Vector3(0,.35,0),new THREE.Vector3(-3.5,.35,0),new THREE.Vector3(-3.5,.35,end.z),end];
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=distances.slice(1).map(d=>d/distances.at(-1)!);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
