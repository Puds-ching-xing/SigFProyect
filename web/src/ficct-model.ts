import * as THREE from 'three';

export const FLOOR_HEIGHT=3.4;
export const FLOOR_DESCRIPTIONS=[
 'Entrada lateral izquierda, bancos sin respaldo, pilares, bloque docente, ascensor y salida al pasillo. Afuera: parqueo, barrera y paso cubierto.',
 'Balcón amplio en la franja izquierda, con dos bancos cafés, barandas de madera y puerta central de vidrio; dos habitaciones al lado; ascensor con dos ambientes pequeños. Aulas a ambos lados del pasillo derecho.',
 'Puerta de vidrio a la izquierda y dos habitaciones. Ascensor, ambientes pequeños y aulas en el ala derecha.',
 'Ingresá por la puerta de vidrio: decanatura a la derecha y vicedecanatura a la izquierda. Las escaleras continúan al piso 4.',
 'Último piso: auditorio amplio a la izquierda, ascensor con dos ambientes pequeños y aulas a la derecha.'
];

// Dimensiones de trabajo aproximadas; distribución basada en los croquis del usuario.
export function buildFicct(scene:THREE.Scene,vice:boolean){
 const floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
 function box(parent:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,color:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.8}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function label(parent:THREE.Object3D,value:string,x:number,y:number,z:number,color='#173b62',width=5){
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=100;
  const ctx=canvas.getContext('2d')!;ctx.fillStyle='#fffffff0';ctx.roundRect(0,0,640,100,14);ctx.fill();ctx.fillStyle=color;ctx.font='bold 34px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,320,50,610);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width/6.4,1);sprite.renderOrder=5;parent.add(sprite);return sprite;
 }
 function wall(parent:THREE.Object3D,w:number,d:number,x:number,y:number,z:number,color=0xe4dfd0){
  box(parent,w,1,d,x,y+.5,z,color);
  upperWalls.push(box(parent,w,1.9,d,x,y+1.95,z,color));
 }
 // Puertas con vano real: la línea de recorrido no atraviesa una pared sólida.
 type DoorFinish=boolean|'wood'|'glass'|'lead';
 function doorX(parent:THREE.Object3D,x:number,y:number,z:number,finish:DoorFinish=false){
  const glass=finish===true||finish==='glass';
  const color=glass?0x91cee1:finish==='wood'?0x82512f:finish==='lead'?0x606870:0x9566bc;
  const material=new THREE.MeshStandardMaterial({color,transparent:glass,opacity:glass?.32:1,metalness:finish==='lead'?.65:0,roughness:finish==='wood'?.8:.3,side:THREE.DoubleSide});
  const panel=new THREE.Mesh(new THREE.BoxGeometry(.07,2.2,1.25),material);panel.position.set(x,y+1.1,z);parent.add(panel);
  for(const dz of [-.7,.7])box(parent,.15,2.3,.1,x,y+1.15,z+dz,0x657b8a);
  box(parent,.15,.12,1.5,x,y+2.3,z,0x657b8a);
 }
 function doorZ(parent:THREE.Object3D,x:number,y:number,z:number,finish:DoorFinish=false){
  const pivot=new THREE.Group();pivot.position.set(x,y,z);pivot.rotation.y=Math.PI/2;parent.add(pivot);doorX(pivot,0,0,0,finish);
 }
 function rail(parent:THREE.Object3D,a:THREE.Vector3,b:THREE.Vector3){
  const direction=b.clone().sub(a);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,direction.length(),8),new THREE.MeshStandardMaterial({color:0x9a6036}));mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());parent.add(mesh);
 }
 const outside=new THREE.Group();scene.add(outside);
 box(outside,48,.3,28,0,-.55,3,0xd6e0e4);
 const grid=new THREE.GridHelper(48,48,0xb3c7d3,0xdde6ea);grid.position.y=-.36;outside.add(grid);
 // Parqueo junto al edificio; el paso cubierto queda al otro lado, más afuera.
 box(outside,29,.05,4.4,3,-.28,9.5,0x85919a);
 for(let i=0;i<=8;i++)box(outside,.09,.025,3.9,-11.4+i*3.6,-.24,9.5,0xf1ecda);
 // Topes bajos amarillos sobre el asfalto, con sección trapezoidal, sin patas.
 const stopProfile=new THREE.Shape();stopProfile.moveTo(-.28,0);stopProfile.lineTo(.28,0);stopProfile.lineTo(.2,.22);stopProfile.lineTo(-.2,.22);stopProfile.closePath();
 const stopGeometry=new THREE.ExtrudeGeometry(stopProfile,{depth:2.6,bevelEnabled:false});stopGeometry.translate(0,0,-1.3);stopGeometry.rotateY(Math.PI/2);
 const stopMaterial=new THREE.MeshStandardMaterial({color:0xf2c21f,roughness:.85});
 for(let i=0;i<8;i++){const stop=new THREE.Mesh(stopGeometry,stopMaterial);stop.position.set(-9.6+i*3.6,-.25,7.7);outside.add(stop)}
 box(outside,.22,1.6,.25,-13,.55,9.5,0xc84f52);box(outside,.25,.12,4,-13,1.3,9.5,0xcf4a50);
 box(outside,35,.07,4,0,-.29,15,0xe9dfca);
 box(outside,31,.18,2.6,1,2.55,15,0x647f87);
 for(const x of [-13,1,15])box(outside,.12,2.6,.12,x,1.2,16.1,0x657f86);
 label(outside,'PARQUEO · BARRERA',1,.4,10.7,'#526b7b',6);
 label(outside,'PASO PEATONAL CUBIERTO',1,3.3,15.5,'#526b7b',6);
 for(let f=0;f<5;f++){
  const group=new THREE.Group();scene.add(group);floors.push(group);const y=f*FLOOR_HEIGHT;
  if(f===0)box(group,36,.22,14,0,y-.12,0,0xece8dd);
  else{
   box(group,8,.22,14,-14,y-.12,0,0xece8dd);
   box(group,20,.22,14,8,y-.12,0,0xece8dd);
   box(group,8,.22,4.8,-6,y-.12,1.4,0xece8dd);
   box(group,3,.22,3.2,-8.5,y-.12,5.4,0xece8dd);
   box(group,2,.22,3.2,-3,y-.12,5.4,0xece8dd);
  }
  // Pilares y balcón frontal; se preservan al abrir el corte.
  for(const x of [-17.7,-10,-2,5,12,17.7])box(group,.28,3.4,.28,x,y+1.58,6.8,0xc77975);
  if(f>0){for(let x=-17;x<18;x+=2)box(group,.06,.95,.06,x,y+.48,6.85,0x9babb0);box(group,36,.07,.09,0,y+1,6.85,0x9babb0)}
  // Ascensor al frente, con dos habitaciones pequeñas a cada lado.
  wall(group,3,.15,-5.5,y,6.8,0xa9b8c1);
  for(const x of [-7,-4])wall(group,.13,3,x,y,5.3,0xa9b8c1);
  box(group,3,.3,.15,-5.5,y+2.7,3.8,0xa9b8c1);doorZ(group,-5.5,y,3.8,'lead');
  box(group,.04,2.15,.04,-5.5,y+1.1,3.7,0xd6dce0);
  label(group,'ASCENSOR',-5.5,y+2.65,4,'#3d6076',3.4);
  if(f>0){
   for(const [x,w] of [[-8.5,3],[-3,2]]){
    wall(group,w,.12,x,y,6.8);wall(group,w-1.4,.12,x-w/2+(w-1.4)/2,y,4.5);doorZ(group,x+w/2-.7,y,4.5,'glass');
   }
   for(const x of [-10,-2])wall(group,.13,2.3,x,y,5.65);
   // Aulas: tres por lado y un corredor central despejado.
   for(const z of [-4.6,4.6]){
    wall(group,20,.15,8,y,z<0?-6.9:6.9);
    for(const x of [-2,4.6,11.3,17.9])wall(group,.15,4.8,x,y,z);
    for(const x of [1.3,8,14.6]){
     wall(group,4.9,.13,x-.85,y,z<0?-2.2:2.2);doorZ(group,x+2.45,y,z<0?-2.2:2.2,'wood');
     box(group,2.5,.65,.08,x,y+.6,z<0?-6.78:6.78,0x9ebdca);
    }
   }
   label(group,'AULAS · PASILLO',9,y+.65,0,'#526b7b',5.7);
  }
  if(f===0){
   // Bloque docente de PB y dos puertas de vidrio, sin detalles inventados de mobiliario.
   wall(group,7,.15,-14,y,-6.8);for(const x of [-17.5,-14])wall(group,.15,5,x,y,-4.3);
   wall(group,.15,3.1,-10.5,y,-5.25);wall(group,.15,.5,-10.5,y,-2.05);
   wall(group,1.7,.15,-16.65,y,-1.8);wall(group,3.7,.15,-12.35,y,-1.8);doorZ(group,-15,y,-1.8,'glass');
   // Puerta lateral del segundo ambiente, abierta hacia el vestíbulo.
   doorX(group,-10.5,y,-3,'glass');
   label(group,'BLOQUE DOCENTE',-14,y+1.4,-4,'#526b7b',5);
   for(const x of [-13,-8]){
    box(group,.8,.18,3,x,y+.55,3.4,0xae7a48);
    for(const z of [2.3,4.5])box(group,.65,.55,.18,x,y+.22,z,0x697c80);
   }
   label(group,'ENTRADA IZQUIERDA',-19,y+.7,1,'#247b70',6);
   label(group,'PASILLO →',15,y+.6,0,'#526b7b',3.5);
  }else{
   // Ala izquierda: balcón en piso 1, acceso vidriado en 2 y 3, auditorio en 4.
   if(f===1){
    // Balcón dentro de la franja izquierda: sin plataforma saliente.
    // La losa del piso 2, ya existente, es su techo en la vista completa.
    for(const z of [-4.4,4.4]){
     box(group,.75,.18,3.4,-17,y+.55,z,0xae7a48);
     for(const dz of [-1.2,1.2])box(group,.6,.5,.16,-17,y+.24,z+dz,0x77573d);
    }
    for(let z=-6.8;z<=6.8;z+=1.35)box(group,.09,1,.09,-17.9,y+.5,z,0x9a6036);
    for(const h of [.45,1])box(group,.09,.09,13.8,-17.9,y+h,0,0x9a6036);
    for(const z of [-6.9,6.9]){
     box(group,2,.09,.09,-17,y+1,z,0x9a6036);
     box(group,.09,1,.09,-16,y+.5,z,0x9a6036);
    }
    // Separación del balcón y los cuartos, con puerta central de vidrio.
    for(const x of [-16,-11]){
     wall(group,.15,6.1,x,y,-3.9);wall(group,.15,6.1,x,y,3.9);
    }
    doorX(group,-16,y,0,'glass');
    for(const z of [-6.9,6.9])wall(group,5,.15,-13.5,y,z);
    for(const z of [-1.7,1.7]){
     wall(group,1.8,.12,-15.1,y,z);wall(group,1.8,.12,-11.9,y,z);doorZ(group,-13.5,y,z,'glass');
    }
    label(group,'BALCÓN · BANCOS',-17,y+1.5,0,'#755200',4.5);
    for(const z of [-4,4])label(group,'HABITACIÓN',-13.5,y+1.1,z,'#526b7b',4);
   }else{
   for(const x of [-17.9,-11]){
    wall(group,.15,6.1,x,y,-3.9);wall(group,.15,6.1,x,y,3.9);
   }
   wall(group,7,.15,-14.5,y,-6.9);wall(group,7,.15,-14.5,y,6.9);
   if(f===4){
    doorX(group,-11,y,0,true);
    for(let row=0;row<4;row++)for(let seat=0;seat<5;seat++)box(group,.55,.45,.6,-16.7+row*1.25,y+.3,-4+seat*1.7,0x677f9c);
    box(group,1,.35,11,-17,y+.1,0,0xa98a68);label(group,'AUDITORIO',-14,y+1.3,0,'#526b7b',5);
   }else{
    if(f>=2)doorX(group,-11,y,0,true);
    for(const z of [-1.7,1.7]){wall(group,2.1,.12,-16.85,y,z);wall(group,2.3,.12,-12.15,y,z);doorZ(group,-14.5,y,z,'glass')}
    if(f===3){label(group,'DECANATURA',-14.5,y+1.3,-4,'#755200',4.7);label(group,'VICEDECANATURA',-14.5,y+1.3,4,'#755200',5.2);label(group,'ACCESO VIDRIADO',-10.7,y+2.6,0,'#65708d',4.3)}
    else{label(group,'HABITACIÓN',-14.5,y+1.1,-4,'#526b7b',4);label(group,f===1?'HABITACIÓN · BALCÓN':'HABITACIÓN',-14.5,y+1.1,4,'#526b7b',4.6)}
   }
  }
   }
  // Primer tramo hacia el fondo por la izquierda; U y regreso por la derecha.
  if(f<4){
   const stairs=new THREE.Group();scene.add(stairs);stairGroups.push(stairs);
   for(let step=0;step<9;step++){
    box(stairs,1.45,.18,.5,-8.5,y+(step+1)*FLOOR_HEIGHT/18,-1.3-(step+.5)*.5,0xbac8cc);
    box(stairs,1.45,.18,.5,-5.5,y+FLOOR_HEIGHT/2+(step+1)*FLOOR_HEIGHT/18,-5.8+(step+.5)*.5,0xbac8cc);
   }
   box(stairs,4.5,.18,.9,-7,y+1.7,-6.25,0xaebfc5);
   box(stairs,4.5,.18,.9,-7,y+3.4,-.85,0xaebfc5);
   for(const x of [-9.3,-7.7])rail(stairs,new THREE.Vector3(x,y+1,-1.3),new THREE.Vector3(x,y+2.7,-5.8));
   for(const x of [-6.3,-4.7])rail(stairs,new THREE.Vector3(x,y+2.7,-5.8),new THREE.Vector3(x,y+4.4,-1.3));
   rail(stairs,new THREE.Vector3(-9.3,y+2.7,-6.7),new THREE.Vector3(-4.7,y+2.7,-6.7));
   for(let i=0;i<4;i++){
    for(const x of [-9.3,-7.7])box(stairs,.07,.9,.07,x,y+.55+i*1.7/3,-1.3-i*1.5,0x9a6036);
    for(const x of [-6.3,-4.7])box(stairs,.07,.9,.07,x,y+2.25+i*1.7/3,-5.8+i*1.5,0x9a6036);
   }
  }
  floorLabels.push(label(group,['PB · Entrada','Piso 1','Piso 2','Piso 3 · Oficinas','Piso 4 · Auditorio'][f],-20,y+1,6,'#173b62',6));
 }
 // Personaje aportado por el usuario: figura con transparencia, orientada a la cámara.
 const characterTexture=new THREE.TextureLoader().load('/easter-eggs/clave-character.png');
 characterTexture.colorSpace=THREE.SRGBColorSpace;
 const character=new THREE.Sprite(new THREE.SpriteMaterial({map:characterTexture,transparent:true,alphaTest:.05,depthWrite:false}));
 character.name='ficct-clave-character';character.userData.keepVisible=true;character.center.set(.5,0);
 character.position.set(18.9,-.34,.5);character.scale.set(1.7,2.55,1);floors[0].add(character);
 const characterShadow=new THREE.Mesh(new THREE.CircleGeometry(.62,32),new THREE.MeshBasicMaterial({color:0x293849,transparent:true,opacity:.14,depthWrite:false}));
 characterShadow.rotation.x=-Math.PI/2;characterShadow.scale.set(1,.5,1);characterShadow.position.set(18.9,-.335,.5);floors[0].add(characterShadow);
 const dialogueCanvas=document.createElement('canvas');dialogueCanvas.width=768;dialogueCanvas.height=240;
 const dialogueContext=dialogueCanvas.getContext('2d')!;
 const dialogueTexture=new THREE.CanvasTexture(dialogueCanvas);dialogueTexture.colorSpace=THREE.SRGBColorSpace;
 const characterDialogue=new THREE.Sprite(new THREE.SpriteMaterial({map:dialogueTexture,transparent:true,depthTest:false,depthWrite:false}));
 characterDialogue.name='ficct-clave-dialogue';characterDialogue.userData.keepVisible=true;
 characterDialogue.center.set(.5,0);characterDialogue.position.set(18.9,2.35,.5);characterDialogue.scale.set(6,1.875,1);characterDialogue.renderOrder=6;floors[0].add(characterDialogue);
 const phrases=['10 razones por las que CLAVE debió ganar','CLAVE era clave'];
 let currentPhrase=-1;
 function updateCharacterDialogue(elapsedMs:number):string|null{
  const next=Math.floor(Math.max(0,elapsedMs)/10000)%phrases.length;
  if(next===currentPhrase)return null;
  currentPhrase=next;
  dialogueContext.clearRect(0,0,768,240);
  dialogueContext.fillStyle='#fffffff5';dialogueContext.strokeStyle='#63248b';dialogueContext.lineWidth=5;
  dialogueContext.beginPath();dialogueContext.roundRect(8,8,752,197,28);dialogueContext.fill();dialogueContext.stroke();
  dialogueContext.beginPath();dialogueContext.moveTo(355,204);dialogueContext.lineTo(384,236);dialogueContext.lineTo(414,204);dialogueContext.fill();
  dialogueContext.fillStyle='#501878';dialogueContext.textAlign='center';dialogueContext.textBaseline='middle';dialogueContext.font='bold 42px Segoe UI';
  const lines=next===0?['10 razones por las que','CLAVE debió ganar']:['CLAVE era clave'];
  lines.forEach((line,i)=>dialogueContext.fillText(line,384,lines.length===1?105:78+i*60,700));
  characterDialogue.userData.text=phrases[next];dialogueTexture.needsUpdate=true;
  return phrases[next];
 }
 updateCharacterDialogue(0);
 const roof=new THREE.Group();scene.add(roof);box(roof,36,.24,14,0,17,0,0xbc7775);
 const end=new THREE.Vector3(-14.5,3*FLOOR_HEIGHT+.4,vice?3.8:-3.8);
 box(floors[3],3,.06,2,-14.5,3*FLOOR_HEIGHT+.03,end.z,0xf4cf61);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floors[3].add(destination);
 // Misma polilínea para animación y maqueta: sin atravesar losas ni paredes.
 const points=[new THREE.Vector3(-21,.35,1),new THREE.Vector3(-10,.35,1),new THREE.Vector3(-8.5,.35,1),new THREE.Vector3(-8.5,.35,-1.3)];
 const stopIndices=[points.length-1];
 for(let f=0;f<3;f++){
  const y=f*FLOOR_HEIGHT+.35;
  if(f>0)points.push(new THREE.Vector3(-5.5,y,-.85),new THREE.Vector3(-8.5,y,-.85),new THREE.Vector3(-8.5,y,-1.3));
  for(let step=0;step<9;step++){const z=-1.3-step*.5;points.push(new THREE.Vector3(-8.5,y+(step+1)*FLOOR_HEIGHT/18,z),new THREE.Vector3(-8.5,y+(step+1)*FLOOR_HEIGHT/18,z-.5))}
  points.push(new THREE.Vector3(-8.5,y+1.7,-6.25),new THREE.Vector3(-5.5,y+1.7,-6.25),new THREE.Vector3(-5.5,y+1.7,-5.8));
  for(let step=0;step<9;step++){const z=-5.8+step*.5;points.push(new THREE.Vector3(-5.5,y+1.7+(step+1)*FLOOR_HEIGHT/18,z),new THREE.Vector3(-5.5,y+1.7+(step+1)*FLOOR_HEIGHT/18,z+.5))}
  stopIndices.push(points.length-1);
 }
 points.push(new THREE.Vector3(-5.5,end.y,-.85),new THREE.Vector3(-5.5,end.y,0),new THREE.Vector3(-14.5,end.y,0),end);stopIndices.push(points.length-1);
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=stopIndices.map(i=>distances[i]/distances.at(-1)!);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination,characterDialogue,updateCharacterDialogue};
}
