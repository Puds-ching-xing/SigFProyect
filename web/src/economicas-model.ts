import {buildFcet} from './fcet-model';
import * as THREE from 'three';

export const ECONOMICAS_FLOOR_HEIGHT=3.6;
export function buildEconomicas(scene:THREE.Scene,vice:boolean){
 if(!vice)return buildFcet(scene,false,true);
 const shiftZ=24;
 const h=ECONOMICAS_FLOOR_HEIGHT,floors:THREE.Group[]=[],floorLabels:THREE.Sprite[]=[],stairGroups:THREE.Group[]=[],upperWalls:THREE.Object3D[]=[];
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
  const group=new THREE.Group();group.position.set(x,0,z);if(side)group.rotation.y=Math.PI/2;group.name='economicas-door-'+name;parent.add(group);
  box(group,1.45,2.3,.08,0,1.15,0,color);for(const dx of [-.78,.78])box(group,.08,2.4,.13,dx,1.2,0,0x687c82);box(group,1.65,.1,.13,0,2.4,0,0x687c82);box(group,.05,.45,.1,.5,1.1,.12,0xd0d8db);return group;
 }
 function splitWall(parent:THREE.Object3D,start:number,end:number,z:number,openings:number[]){let cursor=start;for(const x of openings){wall(parent,x-.85-cursor,.15,(cursor+x-.85)/2,z);cursor=x+.85}wall(parent,end-cursor,.15,(cursor+end)/2,z);}
 function rail(parent:THREE.Object3D,a:THREE.Vector3,b:THREE.Vector3){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,a.distanceTo(b),6),new THREE.MeshStandardMaterial({color:0x64817f}));mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());parent.add(mesh);}
 function sideWall(parent:THREE.Object3D,x:number,start:number,end:number,openings:number[]){let cursor=start;for(const z of openings){wall(parent,.15,z-.85-cursor,x,(cursor+z-.85)/2);cursor=z+.85}wall(parent,.15,end-cursor,x,(cursor+end)/2);}
 function glassDoor(parent:THREE.Object3D,x:number,z:number,name:string,side=false){const group=door(parent,x,z,name,side,0x91b7bc);const panel=group.children[0] as THREE.Mesh<THREE.BoxGeometry,THREE.MeshStandardMaterial>;panel.material.transparent=true;panel.material.opacity=.35;return group;}
 function closedBuilding(x:number,z:number,w:number,d:number,title:string){
  const block=new THREE.Group();block.name='economicas-closed-context';outside.add(block);
  for(let f=0;f<3;f++){
   box(block,w,.22,d,x,f*h-.12,z,0xe6e1d1);
   for(const dx of [-w/2,w/2])box(block,.18,3.4,d,x+dx,f*h+1.7,z,0xe5decb);
   for(const dz of [-d/2,d/2])box(block,w,3.4,.18,x,f*h+1.7,z+dz,0xe5decb);
   for(let dx=-w/2+2;dx<w/2-1;dx+=3)box(block,1.7,1.1,.08,x+dx,f*h+1.8,z+d/2+.12,0x88a6b0);
  }
  box(block,w+.3,.25,d+.3,x,3*h,z,0xb58a72);label(block,title,x,3*h+.7,z,12);return block;
 }
 box(outside,92,.3,90,-5,-.5,2,0xdce3d9);const grid=new THREE.GridHelper(96,48,0xb8c7bd,0xe5ebe3);grid.position.set(-5,-.34,2);outside.add(grid);
 let end:THREE.Vector3,points:THREE.Vector3[],indices:number[];
 {
  // Solo el edificio señalado se abre; los volúmenes del patio son envolventes.
  closedBuilding(-2,0,24,16,'BLOQUE ANTERIOR · CONTEXTO CERRADO');
  closedBuilding(-29,-18,22,12,'BLOQUE DE CONTEXTO');closedBuilding(-40,4,10,28,'BLOQUE DE CONTEXTO');closedBuilding(-26,23,20,10,'BLOQUE DE CONTEXTO');
  const garden=new THREE.Mesh(new THREE.CylinderGeometry(7,7,.08,40),new THREE.MeshStandardMaterial({color:0x88a36e}));garden.position.set(-25,-.25,3);outside.add(garden);
  box(outside,27,.1,3,-26,-.15,0,0xd6cebc);box(outside,3,.1,32,-25,-.15,5,0xd6cebc);label(outside,'PATIO · ACCESO A VICEDECANATO',-25,.6,11,17);
  box(outside,90,.08,7,-5,-.27,-35,0x748082);box(outside,88,.12,4,-5,-.18,-28,0xd3cdbc);box(outside,89,.18,4.6,-5,3,-28,0x96a5a1);
  for(let x=-47;x<=37;x+=8)for(const z of [-30,-26])box(outside,.12,3.2,.12,x,1.4,z,0x667d7b);
  for(let x=-45;x<=35;x+=6)box(outside,2,.02,.13,x,-.2,-35,0xeeeade);
  label(outside,'VÍA VEHICULAR',-6,.7,-38,13);label(outside,'PASO PEATONAL CUBIERTO',-6,3.6,-28,18);
  box(outside,3.2,.12,8,-16,-.15,-31,0xd3cdbc);box(outside,2.8,.12,43,-16,-.15,-5.5,0xd3cdbc);box(outside,2,.12,11,-15,-.15,19.5,0xd3cdbc);
  for(let level=0;level<3;level++){
   const floor=new THREE.Group();floor.position.set(0,level*h,shiftZ);scene.add(floor);floors.push(floor);floor.name='economicas-vice-floor-'+level;
   box(floor,17,.22,16,1.5,-.12,0,0xeee9db);box(floor,7,.22,9.5,-10.5,-.12,3.25,0xeee9db);
   box(floor,1.5,.22,6.5,-13.25,-.12,-4.75,0xeee9db);box(floor,7,.22,1.2,-10.5,-.12,-7.4,0xeee9db);if(level===0)box(floor,5.5,.22,5.3,-9.75,-.12,-4.15,0xeee9db);
   wall(floor,24,.16,-2,-8);wall(floor,24,.16,-2,8);wall(floor,.16,16,10,0);sideWall(floor,-14,-8,8,[0]);glassDoor(floor,-14,0,'ENTRADA-VICE',true);
   splitWall(floor,-7,10,-1.5,[3]);glassDoor(floor,3,-1.5,level===0?'VICEDECANATURA':'AULA');wall(floor,.14,6.5,-7,-4.75);
   splitWall(floor,-14,10,1.5,[-8,4]);door(floor,-8,1.5,'AMBIENTE');door(floor,4,1.5,'AMBIENTE');wall(floor,.14,6.5,-2,4.75);
   label(floor,level===0?'VICEDECANATURA · ECONÓMICAS':'AULA',2,2.85,-4.8,level===0?15:6);label(floor,'PASILLO',-4,.65,0,7);
   for(const x of [-11,-5,2,7])box(floor,1.6,1.1,.08,x,1.8,8.12,0x8ca8af);
   floorLabels.push(label(floor,level===0?'PB · VICEDECANATO':'PISO '+level+' · AULAS',-2,.8,-11,13));
   if(level<2){
    const group=new THREE.Group();group.position.set(0,level*h,shiftZ);group.name='economicas-vice-stairs';group.userData.lowerFloor=level;scene.add(group);stairGroups.push(group);
    for(let i=0;i<12;i++){const rise=(i+1)*h/24;box(group,2.2,.16,.5,-11.7,rise-.08,-i*.5,0xc4cbc9);box(group,2.2,.16,.5,-8.8,h/2+rise-.08,-5.5+i*.5,0xc4cbc9)}
    box(group,5.4,.18,1.1,-10.25,h/2-.09,-6,0xcbd0c9);
    rail(group,new THREE.Vector3(-12.85,1,0),new THREE.Vector3(-12.85,h/2+1,-6));rail(group,new THREE.Vector3(-7.65,h/2+1,-6),new THREE.Vector3(-7.65,h+1,0));
   }
  }
  box(roof,24.4,.25,16.4,-2,3*h,0,0xb7896e);
  roof.position.z=shiftZ;
  end=new THREE.Vector3(3,.35,shiftZ-4.5);
  points=[new THREE.Vector3(-16,.2,-35),new THREE.Vector3(-16,.25,-28),new THREE.Vector3(-16,.35,14),new THREE.Vector3(-15,.35,14),new THREE.Vector3(-15,.35,shiftZ),new THREE.Vector3(-14,.35,shiftZ),new THREE.Vector3(3,.35,shiftZ),new THREE.Vector3(3,.35,shiftZ-1.5),end];indices=[2,6,8];
 }

 const distances=[0];for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));const stops=indices.map(i=>distances[i]/distances.at(-1)!);
 const destination=new THREE.Mesh(new THREE.SphereGeometry(.3,20,12),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xe4a600,emissiveIntensity:.4}));destination.position.copy(end);floors[0].add(destination);destination.position.z-=shiftZ;
 box(floors[0],1.8,.06,1.5,end.x,.03,end.z-shiftZ,0xf1d263);
 return {floors,floorLabels,stairGroups,upperWalls,outside,roof,points,stops,end,destination,contextLevels:[0,1,2]};
}
