import * as THREE from 'three';

export const HABITAT_FLOOR_HEIGHT=3.3;
export const HABITAT_FLOOR_DESCRIPTIONS=[
 'Planta baja: llegada exterior desde Av. San Martín por el costado opuesto a Manuel Güemes. Decanatura y vicedecanatura con acceso directo de vidrio desde afuera; pasillo y escalera en U.',
 ...[1,2,3,4].map(f=>'Piso '+f+': aulas a ambos lados del pasillo central, escalera en U y descanso conectado al nivel. Distribución ilustrativa.')
];

export function buildHabitat(scene:THREE.Scene,vice:boolean){
 const floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
 const outside=new THREE.Group(),roof=new THREE.Group();scene.add(outside,roof);
 const h=HABITAT_FLOOR_HEIGHT;
 function box(parent:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,color:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function wall(floor:THREE.Object3D,w:number,d:number,x:number,z:number){
  box(floor,w,.95,d,x,.475,z,0xe9e2d3);upperWalls.push(box(floor,w,2.05,d,x,1.975,z,0xe9e2d3));
 }
 function label(parent:THREE.Object3D,value:string,x:number,y:number,z:number,width=6,color='#2b526b'){
  const canvas=document.createElement('canvas');canvas.width=900;canvas.height=112;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#fffffff0';ctx.roundRect(0,0,900,112,15);ctx.fill();ctx.fillStyle=color;ctx.font='bold 36px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,450,56,865);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width*112/900,1);sprite.renderOrder=5;parent.add(sprite);return sprite;
 }
 function rail(parent:THREE.Object3D,a:THREE.Vector3,b:THREE.Vector3){
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,a.distanceTo(b),6),new THREE.MeshStandardMaterial({color:0x64787d}));bar.position.copy(a).add(b).multiplyScalar(.5);bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());parent.add(bar);
 }
 function door(parent:THREE.Object3D,x:number,z:number,name:string,glass:boolean){
  const panel=box(parent,1.65,2.35,.08,x,1.175,z,glass?0x98bdc5:0x895c3d);panel.material.transparent=glass;panel.material.opacity=glass?.32:1;panel.material.roughness=glass?.2:.85;panel.name='habitat-door-'+name;
  for(const dx of [-.9,.9])box(parent,.09,2.5,.12,x+dx,1.25,z,0x657b80);
  box(parent,1.9,.1,.12,x,2.5,z,0x657b80);box(parent,.06,.5,.12,x+.55,1.15,z+.1,0xd8e0e1);
 }
 box(outside,88,.25,46,-4,-.45,4,0xdde2df);
 const grid=new THREE.GridHelper(86,43,0xb6c7c3,0xe5eae5);grid.position.set(-4,-.3,4);outside.add(grid);
 // Nombres y relación de las calles indicados por el usuario; contexto esquemático.
 box(outside,9,.08,44,-36,-.27,3,0x6d797c);box(outside,78,.08,7,0,-.27,15,0x6d797c);
 box(outside,2,.1,42,-36,-.2,3,0xc3c6ac);
 for(let z=-15;z<24;z+=6)box(outside,.12,.02,2,-38.6,-.21,z,0xf0ebd9);
 for(let x=-26;x<38;x+=6)box(outside,2,.02,.12,x,-.21,15,0xf0ebd9);
 label(outside,'AV. SAN MARTÍN',-37,.8,-15,12);label(outside,'MANUEL GÜEMES',8,.8,18,14);
 box(outside,4,.1,6,-30,-.18,9,0xd1ccbc);box(outside,58,.1,3.2,-1,-.18,9,0xd1ccbc);
 box(outside,3.2,.1,21,-29,-.18,0,0xd1ccbc);box(outside,57,.1,3.2,-2,-.18,-9,0xd1ccbc);
 label(outside,'ACCESO EXTERIOR A OFICINAS',-7,.7,-11,14);
 const roomXs=[-20,-11,-5,3,13],divisions=[-14,-8,-2,8];
 for(let level=0;level<5;level++){
  const floor=new THREE.Group();floor.position.y=level*h;floors.push(floor);scene.add(floor);
  box(floor,44,.22,12,-4,-.12,0,0xeee9dc);
  box(floor,8,.22,5,22,-.12,-3.5,0xeee9dc);box(floor,8,.22,1.2,22,-.12,5.4,0xeee9dc);
  if(level===0)box(floor,8,.22,5.8,22,-.12,1.9,0xeee9dc);
  wall(floor,.16,12,-26,0);wall(floor,.16,12,26,0);wall(floor,52,.16,0,6);
  if(level===0){
   let cursor=-26;
   for(const x of [-11,-5]){wall(floor,x-.95-cursor,.16,(cursor+x-.95)/2,-6);cursor=x+.95;door(floor,x,-6,x===-11?'VICE-EXTERIOR':'DEAN-EXTERIOR',true)}
   wall(floor,26-cursor,.16,(cursor+26)/2,-6);
  }else wall(floor,52,.16,0,-6);
  for(const z of [0,-3]){
   let cursor=-26;
   for(const x of roomXs){
    wall(floor,x-.95-cursor,.15,(cursor+x-.95)/2,z);cursor=x+.95;
    const office=level===0&&z===-3&&(x===-11||x===-5);
    door(floor,x,z,office?(x===-11?'VICEDECANATURA':'DECANATURA'):'AULA',office);
    const title=office?(x===-11?'VICEDECANATURA':'DECANATURA'):'AULA';
    label(floor,title,x,2.85,z===0?3:-4.7,office?7:4.5,office?'#6c541f':'#2b526b');
   }
   wall(floor,18-cursor,.15,(cursor+18)/2,z);
   for(const x of divisions)wall(floor,.14,z===0?6:3,x,z===0?3:-4.5);
  }
  for(const x of [-25,-14,-2,8,17.5,25.5])box(floor,.35,3.3,.35,x,1.65,-1.5,0xc8c3b6);
  box(floor,.6,3.3,.6,22,1.65,2,0xbcb8ae).name='habitat-stair-pillar';
  for(let x=-23;x<=24;x+=4){if(level>0||(Math.abs(x+11)>1.8&&Math.abs(x+5)>1.8))box(floor,1.7,1.15,.08,x,1.7,-6.1,0x88aab5);if(level>0)box(floor,1.7,1.15,.08,x,1.7,6.1,0x88aab5)}
  label(floor,'PASILLO CENTRAL',0,.75,-1.5,10);
  floorLabels.push(label(floor,level===0?'PB · OFICINAS':'PISO '+level+' · AULAS',28,.8,0,10));
  if(level<4){
   const stairs=new THREE.Group();stairs.position.y=level*h;stairs.name='habitat-stair-'+level;scene.add(stairs);stairGroups.push(stairs);
   for(let i=0;i<12;i++){
    const rise=(i+1)*h/24;
    box(stairs,2.4,.16,.5,20.1,rise-.08,-1+i*.5,0xc3c9c8);
    box(stairs,2.4,.16,.5,23.9,h/2+rise-.08,4.5-i*.5,0xc3c9c8);
   }
   box(stairs,6.2,.18,1.1,22,h/2-.09,5,0xcbd0cb);
   for(const [a,b] of [[new THREE.Vector3(18.85,1,-1),new THREE.Vector3(18.85,h/2+1,5)],[new THREE.Vector3(25.15,h/2+1,5),new THREE.Vector3(25.15,h+1,-1)]]){
    rail(stairs,a,b);for(let i=0;i<5;i++){const p=a.clone().lerp(b,i/4);rail(stairs,new THREE.Vector3(p.x,p.y-1,p.z),p)}
   }
  }
 }
 box(roof,52.4,.25,12.4,0,5*h,0,0xc9c5b8);
 const end=new THREE.Vector3(vice?-11:-5,.35,-4.5);
 // La línea se mantiene fuera hasta cruzar la puerta de la oficina elegida.
 const points=[new THREE.Vector3(-39,.2,9),new THREE.Vector3(-29,.25,9),new THREE.Vector3(-29,.35,-9),new THREE.Vector3(end.x,.35,-9),new THREE.Vector3(end.x,.35,-6),end];
 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const stops=[2,3,5].map(i=>distances[i]/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floors[0].add(destination);box(floors[0],1.7,.06,1.8,end.x,.03,end.z,0xf1cf61);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination};
}
