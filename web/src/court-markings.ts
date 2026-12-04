/** Marcas ilustrativas adaptadas al contorno; no representan medidas reglamentarias. */
export function courtMarkings(spaces:GeoJSON.FeatureCollection):GeoJSON.Feature[]{
 const lines:GeoJSON.Feature[]=[];
 for(const feature of spaces.features){
  if(feature.properties?.tipo!=='cancha'||feature.geometry.type!=='Polygon')continue;
  const ring=feature.geometry.coordinates[0].slice(0,-1);
  // Algunos rectángulos OSM tienen vértices intermedios sobre sus laterales.
  const corners=ring.filter((p,i)=>{
   const prev=ring[(i+ring.length-1)%ring.length],next=ring[(i+1)%ring.length];
   const ax=p[0]-prev[0],ay=p[1]-prev[1],bx=next[0]-p[0],by=next[1]-p[1];
   return Math.abs(ax*by-ay*bx)>Math.hypot(ax,ay)*Math.hypot(bx,by)*.005;
  });
  if(corners.length!==4)continue;
  const distance=(a:number[],b:number[])=>Math.hypot((b[0]-a[0])*106000,(b[1]-a[1])*111000);
  if(distance(corners[0],corners[1])>distance(corners[1],corners[2]))corners.push(corners.shift()!);
  const [a,b,c,d]=corners;
  const width=(distance(a,b)+distance(c,d))/2,length=(distance(a,d)+distance(b,c))/2;
  const point=(u:number,v:number)=>[
   a[0]*(1-u)*(1-v)+b[0]*u*(1-v)+c[0]*u*v+d[0]*(1-u)*v,
   a[1]*(1-u)*(1-v)+b[1]*u*(1-v)+c[1]*u*v+d[1]*(1-u)*v
  ];
  const add=(uv:number[][])=>lines.push({type:'Feature',properties:{osm_id:feature.properties?.osm_id},geometry:{type:'LineString',coordinates:uv.map(([u,v])=>point(u,v))}});
  const arc=(u:number,v:number,r:number,start:number,end:number)=>add(Array.from({length:41},(_,i)=>{
   const angle=start+(end-start)*i/40;return [u+r/width*Math.cos(angle),v+r/length*Math.sin(angle)];
  }));
  add([[.025,.025],[.975,.025],[.975,.975],[.025,.975],[.025,.025]]);
  add([[.025,.5],[.975,.5]]);
  arc(.5,.5,width*.15,0,Math.PI*2);
  // Dos áreas, boca del arco y semicírculo de penal en cada extremo.
  for(const far of [false,true]){
   const v=(value:number)=>far?1-value:value;
   add([[.19,v(.025)],[.19,v(.20)],[.81,v(.20)],[.81,v(.025)]]);
   add([[.35,v(.025)],[.35,v(.095)],[.65,v(.095)],[.65,v(.025)]]);
   add([[.43,v(.025)],[.43,v(.005)],[.57,v(.005)],[.57,v(.025)]]);
   const center=v(.14),radius=width*.135,offset=.06*length;
   if(radius>offset){
    const angle=Math.asin(offset/radius);
    arc(.5,center,radius,far?Math.PI+angle:angle,far?2*Math.PI-angle:Math.PI-angle);
   }
  }
  const r=width*.035;
  arc(.025,.025,r,0,Math.PI/2);arc(.975,.025,r,Math.PI/2,Math.PI);
  arc(.975,.975,r,Math.PI,Math.PI*1.5);arc(.025,.975,r,Math.PI*1.5,Math.PI*2);
 }
 return lines;
}
