import * as THREE from 'three';
import {MercatorCoordinate,type CustomLayerInterface} from 'maplibre-gl';

const origin=MercatorCoordinate.fromLngLat([-63.1958,-17.7757]);
const unit=origin.meterInMercatorCoordinateUnits();
type Point=[number,number];
const local=(p:number[]):Point=>{const m=MercatorCoordinate.fromLngLat([p[0],p[1]]);return [(m.x-origin.x)/unit,(m.y-origin.y)/unit]};

/** Geometría de referencia: conserva contornos y vacíos; alturas de cubierta ilustrativas. */
export function campusRoofGeometry(features:GeoJSON.Feature[]){
 const positions:number[]=[],colors:number[]=[],uvs:number[]=[];
 const edges:number[]=[];
 let shaped=0;
 for(const feature of features){
  if(feature.geometry.type!=='Polygon')continue;
  const p=feature.properties||{},rings=feature.geometry.coordinates.map(r=>r.slice(0,-1).map(local));
  const ring=rings[0];if(ring.length<3)continue;
  const height=Number(p.altura_visual_m);if(!Number.isFinite(height)||height<=0)continue;
  let axis:Point=[1,0],longest=0;
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(length>longest){longest=length;axis=[(b[0]-a[0])/length,(b[1]-a[1])/length]}
  }
  const perpendicular:Point=[-axis[1],axis[0]];
  const along=(v:Point)=>v[0]*axis[0]+v[1]*axis[1];
  const across=(v:Point)=>v[0]*perpendicular[0]+v[1]*perpendicular[1];
  const min=Math.min(...ring.map(across)),max=Math.max(...ring.map(across)),middle=(min+max)/2;
  const start=Math.min(...ring.map(along)),finish=Math.max(...ring.map(along));
  const shape=String(p['roof:shape']||'flat');
  const sloped=['gabled','hipped','half-hipped','curved'].includes(shape)&&String(p.osm_id)!=='576077708';
  const rise=sloped?Math.min(2.6,Math.max(.7,(max-min)*.12)):0;
  if(sloped)shaped++;
  const z=(v:Point)=>{
   const t=Math.max(0,1-Math.abs(across(v)-middle)/((max-min)/2));
   const profile=shape==='curved'?Math.sqrt(Math.max(0,1-(1-t)**2)):t;
   const hip=shape.includes('hipped')?Math.min(1,Math.max(0,Math.min(along(v)-start,finish-along(v))/Math.max(1,(max-min)/2))):1;
   return height+.06+rise*Math.min(profile,hip);
  };
  const color=new THREE.Color(String(p.color_visual||'#bebbb2'));
  function triangle(a:Point,b:Point,c:Point){
   const points=[a,b,c];
   if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0)points.reverse();
   for(const v of points){positions.push(v[0],v[1],z(v));colors.push(color.r,color.g,color.b);uvs.push(along(v)/3,across(v)/3)}
  }
  const clip=(polygon:Point[],bound:number,above:boolean)=>{
   const result:Point[]=[];
   for(let i=0;i<polygon.length;i++){
    const a=polygon[i],b=polygon[(i+1)%polygon.length],da=across(a)-bound,db=across(b)-bound;
    const insideA=above?da>=-1e-8:da<=1e-8,insideB=above?db>=-1e-8:db<=1e-8;
    if(insideA)result.push(a);
    if(insideA!==insideB){const t=da/(da-db);result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
   }
   return result;
  };
  const vectors=rings.map(r=>r.map(v=>new THREE.Vector2(...v))),vertices=rings.flat();
  const triangles=THREE.ShapeUtils.triangulateShape(vectors[0],vectors.slice(1));
  const bands=sloped?12:1;
  for(const indices of triangles)for(let band=0;band<bands;band++){
   let polygon=indices.map(i=>vertices[i]);
   polygon=clip(clip(polygon,min+(max-min)*band/bands,true),min+(max-min)*(band+1)/bands,false);
   for(let i=1;i<polygon.length-1;i++)triangle(polygon[0],polygon[i],polygon[i+1]);
  }
  for(const boundary of rings)for(let i=0;i<boundary.length;i++){
   const a=boundary[i],b=boundary[(i+1)%boundary.length];
   // Subdividir los remates para acompañar la cumbrera en los extremos.
   const steps=sloped?12:1;
   for(let j=0;j<steps;j++){
    const v:Point=[a[0]+(b[0]-a[0])*j/steps,a[1]+(b[1]-a[1])*j/steps];
    const w:Point=[a[0]+(b[0]-a[0])*(j+1)/steps,a[1]+(b[1]-a[1])*(j+1)/steps];
    for(const [point,h] of [[v,height-.02],[w,height-.02],[w,z(w)],[v,height-.02],[w,z(w)],[v,z(v)]] as [Point,number][]){
     positions.push(...point,h);colors.push(color.r*.85,color.g*.85,color.b*.85);uvs.push(along(point)/3,h/3);
    }
    edges.push(...v,z(v)+.035,...w,z(w)+.035);
   }
  }
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.computeVertexNormals();
 const edgeGeometry=new THREE.BufferGeometry();edgeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(edges,3));
 return {geometry,edgeGeometry,shaped};
}

function roofTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d')!;ctx.fillStyle='#ededeb';ctx.fillRect(0,0,128,128);
 for(let x=0;x<128;x+=16){ctx.fillStyle='#aab0ac';ctx.fillRect(x,0,1,128);ctx.fillStyle='#fff';ctx.fillRect(x+1,0,1,128)}
 ctx.fillStyle='#c5c7c2';ctx.fillRect(0,0,128,1);
 const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;
}

/** Una sola malla por campus, sobre el mismo contexto WebGL que el mapa. */
export function campusRoofsLayer(features:GeoJSON.Feature[]):CustomLayerInterface{
 const scene=new THREE.Scene();
 const {geometry,edgeGeometry}=campusRoofGeometry(features);
 const texture=roofTexture(),material=new THREE.MeshStandardMaterial({map:texture,vertexColors:true,roughness:.9,metalness:.04,side:THREE.DoubleSide});
 scene.add(new THREE.Mesh(geometry,material));
 const edgeMaterial=new THREE.LineBasicMaterial({color:0x57584e,transparent:true,opacity:.48});scene.add(new THREE.LineSegments(edgeGeometry,edgeMaterial));
 scene.add(new THREE.AmbientLight(0xffffff,1.8));const sun=new THREE.DirectionalLight(0xfff3db,2.2);sun.position.set(-200,-300,500);scene.add(sun);
 return customSceneLayer('sig-roof-details',scene,()=>{geometry.dispose();edgeGeometry.dispose();material.dispose();edgeMaterial.dispose();texture.dispose()});
}

function customSceneLayer(id:string,scene:THREE.Scene,dispose:()=>void):CustomLayerInterface{
 const camera=new THREE.Camera();let renderer:THREE.WebGLRenderer;
 const transform=new THREE.Matrix4().makeTranslation(origin.x,origin.y,origin.z).scale(new THREE.Vector3(unit,unit,unit));
 return {id,type:'custom',renderingMode:'3d',
  onAdd(map,gl){renderer=new THREE.WebGLRenderer({canvas:map.getCanvas(),context:gl});renderer.autoClear=false;renderer.outputColorSpace=THREE.SRGBColorSpace},
  render(_gl,input){camera.projectionMatrix=new THREE.Matrix4().fromArray(input.defaultProjectionData.mainMatrix).multiply(transform);renderer.resetState();renderer.render(scene,camera);renderer.resetState()},
  onRemove(){dispose();renderer?.dispose()}
 };
}

/** Vegetación de contexto solo sobre áreas verdes; posiciones ilustrativas. */
export function campusTreesLayer(gardens:GeoJSON.Feature[],buildings:GeoJSON.Feature[],spaces:GeoJSON.Feature[],paths:GeoJSON.Feature[]):CustomLayerInterface{
 const polygons=(features:GeoJSON.Feature[])=>features.filter(f=>f.geometry.type==='Polygon').map(f=>(f.geometry as GeoJSON.Polygon).coordinates.map(r=>r.map(local)));
 const greens=polygons(gardens),obstacles=polygons([...buildings,...spaces]);
 const insideRing=(p:Point,ring:Point[])=>{
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  }
  return inside;
 };
 const inside=(p:Point,polygon:Point[][])=>insideRing(p,polygon[0])&&!polygon.slice(1).some(r=>insideRing(p,r));
 const segments:Point[][]=[];
 for(const f of paths)if(f.geometry.type==='LineString'){
  const line=f.geometry.coordinates.map(local);for(let i=1;i<line.length;i++)segments.push([line[i-1],line[i]]);
 }
 const nearPath=(p:Point)=>segments.some(([a,b])=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)<5;
 });
 const points:Point[]=[];
 for(const polygon of greens){
  const ring=polygon[0],xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]);
  for(let x=Math.min(...xs)+6;x<Math.max(...xs)-4;x+=17)for(let y=Math.min(...ys)+6;y<Math.max(...ys)-4;y+=17){
   const p:Point=[x+Math.sin(x+y)*3,y+Math.cos(x-y)*3];
   if(points.length<280&&inside(p,polygon)&&!obstacles.some(o=>inside(p,o))&&!nearPath(p)&&!points.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<12))points.push(p);
  }
 }
 const scene=new THREE.Scene(),crownGeometry=new THREE.IcosahedronGeometry(1,1),trunkGeometry=new THREE.CylinderGeometry(.16,.24,1.8,5);
 trunkGeometry.rotateX(Math.PI/2);
 const crownMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),trunkMaterial=new THREE.MeshStandardMaterial({color:0x786046,roughness:1});
 const crowns=new THREE.InstancedMesh(crownGeometry,crownMaterial,points.length),trunks=new THREE.InstancedMesh(trunkGeometry,trunkMaterial,points.length);
 const matrix=new THREE.Matrix4(),scale=new THREE.Vector3(),rotation=new THREE.Quaternion();
 points.forEach(([x,y],i)=>{
  const radius=1.7+(i%5)*.22;scale.set(radius,radius,2.1+(i%3)*.18);
  matrix.compose(new THREE.Vector3(x,y,3),rotation,scale);crowns.setMatrixAt(i,matrix);crowns.setColorAt(i,new THREE.Color([0x527b43,0x668650,0x3f6e46,0x728d54][i%4]));
  trunks.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,y,.9));
 });
 scene.add(crowns,trunks,new THREE.AmbientLight(0xffffff,1.8));const sun=new THREE.DirectionalLight(0xfff3db,2.2);sun.position.set(-200,-300,500);scene.add(sun);
 return customSceneLayer('sig-campus-trees',scene,()=>{crowns.dispose();trunks.dispose();crownGeometry.dispose();trunkGeometry.dispose();crownMaterial.dispose();trunkMaterial.dispose()});
}

export function campusShadows(features:GeoJSON.Feature[]):GeoJSON.FeatureCollection{
 return {type:'FeatureCollection',features:features.filter(f=>f.geometry.type==='Polygon').map(f=>{
  const height=Number(f.properties?.altura_visual_m)||9;
  // Sombra ambiental esquemática al sureste; no es un cálculo solar.
  return {type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:(f.geometry as GeoJSON.Polygon).coordinates.map(r=>r.map(p=>[p[0]+height*.32/106000,p[1]-height*.42/111000]))}};
 })};
}
