import {buildHabitat,HABITAT_FLOOR_DESCRIPTIONS,HABITAT_FLOOR_HEIGHT} from './habitat-model';
import {buildFicct,FLOOR_DESCRIPTIONS,FLOOR_HEIGHT} from './ficct-model';
import {buildPolitecnica,POLITECNICA_FLOOR_DESCRIPTIONS,POLITECNICA_FLOOR_HEIGHT} from './politecnica-model';
import {buildFcet,FCET_FLOOR_DESCRIPTIONS,FCET_FLOOR_HEIGHT} from './fcet-model';
import {buildContables,CONTABLES_FLOOR_DESCRIPTIONS,CONTABLES_FLOOR_HEIGHT} from './contables-model';
import {buildHumanidades,HUMANIDADES_FLOOR_DESCRIPTIONS,HUMANIDADES_FLOOR_HEIGHT} from './humanidades-model';
import {buildJuridicas,JURIDICAS_FLOOR_DESCRIPTIONS,JURIDICAS_FLOOR_HEIGHT} from './juridicas-model';

import type {IndoorFaculty} from './indoor-registry';
export type {IndoorFaculty} from './indoor-registry';
export function indoorDefinition(faculty:IndoorFaculty,vice:boolean){
 if(faculty==='HABITAT')return {
  label:'Hábitat, Diseño y Arte',build:buildHabitat,floorHeight:HABITAT_FLOOR_HEIGHT,descriptions:HABITAT_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Decanato y vicedecanato'],target:'planta baja',routeLegend:'Trayecto por planta baja',
  title:vice?'Al vicedecanato de Hábitat.':'Al decanato de Hábitat.',
  intro:'Entrá por el acceso lateral señalado y seguí el pasillo hasta la oficina elegida. Ambas están en planta baja.',
  note:'Planta baja confirmada por el usuario. Entrada y posiciones relativas según las capturas: decanatura en rojo y vicedecanatura en amarillo. Se modela solo este nivel; distribución interior, materiales y medidas aproximados, pendientes de verificación. No es un plano de evacuación.',
  sceneLabel:'Hábitat, Diseño y Arte: entrada lateral y recorrido de planta baja a decanatura y vicedecanatura',
  overviewDescription:'Explorá planta baja y mirá desde arriba la relación entre entrada, pasillo y oficinas. Los pisos superiores no tienen plano aportado.',
  cutInitially:true,overviewY:2,centerX:0,centerZ:0,overviewDistance:76,floorDistance:70,planDistance:64,
  instructions:['Entrá por el acceso lateral señalado en las referencias.',
   'Seguí el pasillo de planta baja hacia las oficinas indicadas.',
   vice?'Llegada a VICEDECANATURA: referencia amarilla del dibujo.':'Llegada a DECANATURA: referencia roja del dibujo.']
 };
 if(faculty==='JURIDICAS')return {
  label:'Ciencias Jurídicas',build:buildJuridicas,floorHeight:JURIDICAS_FLOOR_HEIGHT,descriptions:JURIDICAS_FLOOR_DESCRIPTIONS,
  levels:['Nivel de oficinas · Referencia'],target:'nivel de oficinas',routeLegend:'Trayecto por el pasillo',
  title:vice?'Al vicedecanato de Jurídicas.':'Al decanato de Jurídicas.',
  intro:vice?'Entrá por el extremo superior del pasillo, pasá decanatura y Dirección de Carrera de Derecho, y seguí hasta vicedecanatura cerca del giro.':'Entrá por el extremo superior del pasillo y dirigite a la primera oficina señalada: decanatura.',
  note:'Modelo en L según los dibujos aportados. Decanatura, Dirección de Carrera de Derecho y vicedecanatura en ese orden. Entrada superior y escaleras inferiores de referencia. El piso no está especificado; se muestra un solo nivel. Materiales, proporciones y giros aproximados. No es un plano de evacuación.',
  sceneLabel:'Ciencias Jurídicas: edificio en L, pasillo y puertas de decanatura, Dirección de Carrera de Derecho y vicedecanatura',
  overviewDescription:'Explorá el nivel de oficinas siguiendo el croquis. La entrada está en el extremo superior del pasillo y las escaleras dibujadas quedan al extremo inferior.',
  cutInitially:true,overviewY:2,centerX:0,centerZ:-2,overviewDistance:76,floorDistance:74,planDistance:70,
  instructions:['Entrá al pasillo por el extremo superior marcado en la captura.',
   vice?'Continuá por el pasillo, pasando decanatura y Dirección de Carrera de Derecho.':'Seguí hasta la primera puerta de oficina señalada en el lado izquierdo del pasillo.',
   vice?'Llegada a VICEDECANATURA, junto al giro de la L: punto amarillo.':'Llegada a DECANATURA: punto amarillo.']
 };
 if(faculty==='HUMANIDADES')return {
  label:'Humanidades',build:buildHumanidades,floorHeight:HUMANIDADES_FLOOR_HEIGHT,descriptions:HUMANIDADES_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Decanato y vicedecanato'],target:'planta baja',routeLegend:'Trayecto por planta baja',
  title:vice?'Al vicedecanato de Humanidades.':'Al decanato de Humanidades.',
  intro:'Entrá por el extremo izquierdo, rodeá el bloque por el acceso superior y dirigite a las puertas de vidrio de decanato y vicedecanato, ambas en planta baja.',
  note:'Solo planta baja, según el dibujo aportado. Decanato a la izquierda y vicedecanato a la derecha del bloque horizontal. Entrada y divisiones ajustadas a la última captura: puertas superiores de vidrio y puertas laterales y frontales de madera café. Proporciones aproximadas. El curichi es contexto esquemático. No es un plano de evacuación.',
  sceneLabel:'Humanidades: planta baja, acceso escalonado por la izquierda, dos oficinas en bloque horizontal y curichi de referencia',
  overviewDescription:'El croquis muestra un bloque horizontal para oficinas, un bloque vertical auxiliar y el curichi. Se representa únicamente planta baja.',
  cutInitially:true,overviewY:2,centerX:0,centerZ:3,overviewDistance:80,floorDistance:78,planDistance:72,
  instructions:['Entrá por el extremo izquierdo indicado en la captura y seguí el acceso escalonado.',
   'Rodeá el bloque por el borde superior hasta las puertas de vidrio, permaneciendo en planta baja.',
   vice?'Llegada a VICEDECANATO: oficina de la derecha, punto amarillo.':'Llegada a DECANATO: oficina de la izquierda, punto amarillo.']
 };
 if(faculty==='CONTABLES')return {
  label:'Ciencias Contables',build:buildContables,floorHeight:CONTABLES_FLOOR_HEIGHT,descriptions:CONTABLES_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Decanato y vicedecanato','Primer piso · Ambientes'],target:'planta baja',routeLegend:'Trayecto por planta baja',
  title:vice?'Al vicedecanato, en planta baja.':'Al decanato, en planta baja.',
  intro:vice?'Desde el frente del edificio, dirigite a la puerta azul central: vicedecanato.':'Desde el frente del edificio, dirigite a la puerta azul de la derecha: decanato.',
  note:'Maqueta de dos niveles según los dibujos aportados. Ambas oficinas están en planta baja. Las puertas azules siguen la anotación del usuario; medidas, materiales no indicados y proporciones son aproximados. La conexión al primer piso no está dibujada. No es un plano de evacuación.',
  sceneLabel:'Ciencias Contables: edificio de dos niveles, vicedecanato en puerta central y decanato en puerta derecha de planta baja',
  overviewDescription:'Explorá las plantas según los croquis: seis ambientes en PB y una distribución diferente en primer piso. Los usos de los demás ambientes no están identificados.',
  cutInitially:true,overviewY:2.5,centerX:0,centerZ:1,overviewDistance:64,floorDistance:60,planDistance:56,
  instructions:['Ubicate en el acceso del frente del edificio, en planta baja.',
   vice?'Avanzá hasta la puerta azul central señalada como vicedecanato.':'Avanzá hasta la puerta azul de la derecha, señalada como decanato.',
   vice?'Llegada a VICEDECANATO. No necesitás subir de piso.':'Llegada a DECANATO. No necesitás subir de piso.']
 };
 if(faculty==='FCET')return {
  label:'FCET · Tecnología',build:buildFcet,floorHeight:FCET_FLOOR_HEIGHT,descriptions:FCET_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Acceso y patio','Primer piso · Decanato y vice','Segundo piso · Galerías'],
  target:'primer piso',routeLegend:'Trayecto por patio y escaleras',
  title:vice?'De la entrada al vicedecanato.':'De la entrada al decanato.',
  intro:vice?'Subí al primer piso y seguí hasta la puerta de vidrio de la derecha: vicedecanato. Decanato ocupa la mitad izquierda.':'Subí al primer piso y seguí hasta la puerta de vidrio de la izquierda: decanato. Vicedecanato ocupa la mitad derecha.',
  note:'Maqueta desde fotos, croquis y correcciones del usuario. Último dibujo: frente del primer piso dividido en decanato a la izquierda y vicedecanato a la derecha, con puertas independientes. Medidas y giros aproximados. No es un plano de evacuación.',
  sceneLabel:'FCET: accesos laterales, escaleras al centro del patio y decanato en primer piso',
  overviewDescription:'Explorá los tres niveles o mirá desde arriba. Las fotos documentan el patio y el frente de decanato; los ambientes laterales no tienen uso identificado.',
  cutInitially:true,overviewY:4.5,centerX:0,centerZ:0,overviewDistance:82,floorDistance:70,planDistance:68,
  instructions:['Entrá por un acceso lateral hacia el patio y acercate a la escalera del medio.',
   'Subí por el tramo central hasta la galería del primer piso.',
   'Seguí la galería junto al vacío del patio hacia el frente de vidrio dividido.',
   vice?'Llegada a VICEDECANATO: puerta de vidrio de la mitad derecha.':'Llegada a DECANATO: puerta de vidrio de la mitad izquierda; el baño verde queda más a la izquierda.']
 };
 if(faculty==='POLITECNICA')return {
  label:'Politécnica',build:buildPolitecnica,floorHeight:POLITECNICA_FLOOR_HEIGHT,descriptions:POLITECNICA_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Módulo 212'],target:'planta baja',routeLegend:'Trayecto por planta baja',
  title:'De la entrada a las oficinas.',intro:'El directorio ubica ambas oficinas en planta baja del módulo 212. Seguí el recorrido ilustrativo por la galería.',
  note:'Modelo aproximado desde las fotos aportadas. Decanatura y vicedecanatura: PB del módulo 212 según el directorio. Las puertas y los giros exactos requieren corroboración en sitio. Pisos superiores: solo envolvente, sin plano interior. No es un plano de evacuación.',
  sceneLabel:'Politécnica: módulos 212 y 202, patio, pasarela y recorrido de referencia en planta baja',
  overviewDescription:'Dos bloques, patio y pasarela según fotos. Elegí planta baja y abrí el edificio para ver el acceso a las oficinas.',
  cutInitially:false,overviewY:7,centerX:4,centerZ:-15,overviewDistance:103,floorDistance:90,planDistance:82,
  instructions:['Entrá por el acceso principal fotografiado, junto al patio.',
   'Dirigite a la izquierda, hacia la galería del módulo 212 indicada en el directorio.',
   `Continuá por la galería de planta baja hasta la referencia de ${vice?'vicedecanatura':'decanatura'}.`,
   `Llegada a ${vice?'vicedecanatura':'decanatura'}: punto amarillo. Puerta y giros representados de forma aproximada, pendientes de confirmar.`]
 };
 return {
  label:'FICCT',build:buildFicct,floorHeight:FLOOR_HEIGHT,descriptions:FLOOR_DESCRIPTIONS,
  levels:['Planta baja','Piso 1 · Balcón','Piso 2 · Habitaciones','Piso 3 · Decanatura y vice','Piso 4 · Auditorio'],
  target:'tercer piso',routeLegend:'Trayecto por escaleras',title:'De la entrada al tercer piso.',
  intro:'Seguí la línea roja. Subí tres pisos por las escaleras con pasamanos de madera y entrá por la puerta de vidrio.',
  note:'Modelo basado en tus croquis: 5 niveles (PB + pisos 1 a 4). Medidas y proporciones aproximadas, pendientes de confirmar en sitio. No es un plano de evacuación.',
  sceneLabel:'Edificio de cinco niveles con recorrido rojo hasta la oficina del tercer piso',
  overviewDescription:'Elegí un piso para revisar su distribución según tus dibujos.',
  cutInitially:true,overviewY:7,centerX:0,centerZ:0,overviewDistance:76,floorDistance:62,planDistance:54,
  instructions:['Entrá por la izquierda, pasá junto a los bancos sin respaldo y acercate a las escaleras.',
   'Subí hacia el fondo por el tramo izquierdo, girá en U y regresá por el derecho hasta el piso 1.',
   'Repetí el giro de las escaleras para llegar al piso 2.',
   'Continuá por las escaleras hasta el piso 3. El ascensor queda del lado del pasillo.',
   `Entrá por la puerta de vidrio del ala izquierda y girá a la ${vice?'izquierda: vicedecanatura':'derecha: decanatura'}. Seguí hasta el punto amarillo.`]
 };
}
