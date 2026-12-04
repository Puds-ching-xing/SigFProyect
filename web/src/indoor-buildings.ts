import {buildEconomicas,ECONOMICAS_FLOOR_HEIGHT} from './economicas-model';
import {buildVeterinaria,VETERINARIA_FLOOR_HEIGHT,VETERINARIA_FLOOR_DESCRIPTIONS} from './veterinaria-model';
import {buildSalud,SALUD_FLOOR_HEIGHT,SALUD_FLOOR_DESCRIPTIONS} from './salud-model';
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
 if(faculty==='ECONOMICAS')return {
  label:'Ciencias Económicas y Empresariales',build:buildEconomicas,floorHeight:ECONOMICAS_FLOOR_HEIGHT,
  descriptions:vice?['Planta baja: entrada por el lado izquierdo, pasillo y vicedecanatura en el ambiente posterior derecho. Solo este edificio responde al corte interior.','Piso 1: aulas y pasillo, con escalera de referencia. Los bloques del entorno permanecen cerrados.','Piso 2: aulas, último nivel del edificio de vicedecanatura.']:['Planta baja del edificio compartido con Tecnología: acceso lateral y escalera hacia el primer piso.','Primer piso: decanatura de Económicas en el ala opuesta a Tecnología, a la derecha de la vista de referencia.','Segundo piso: aulas y galerías de referencia.'],
  levels:vice?['Planta baja · Vicedecanatura','Piso 1 · Aulas','Piso 2 · Aulas']:['Planta baja · Acceso','Primer piso · Decanatura','Segundo piso · Aulas'],
  target:vice?'planta baja':'primer piso',routeLegend:vice?'Trayecto al vicedecanato de PB':'Trayecto al decanato del primer piso',
  title:vice?'Al vicedecanato de Económicas.':'Al decanato de Económicas.',
  intro:vice?'Desde el paso peatonal cubierto, rodeá el patio y entrá al bloque nuevo de vicedecanatura, en planta baja.':'Subí al primer piso y seguí la galería del ala de Económicas, al lado opuesto de Tecnología y en el mismo nivel.',
  note:vice?'Edificio nuevo señalado por el usuario: PB + dos pisos. El bloque anterior queda cerrado como contexto; se añade paso peatonal cubierto y vía vehicular. Vicedecanatura en PB según el croquis. El corte afecta solo a este bloque; el contexto permanece cerrado. Aulas y escalera superiores ilustrativas. Medidas y asignación del edificio pendientes de cotejo en sitio. No es un plano de evacuación.':'Decanatura de Económicas en primer piso del módulo compartido con Tecnología, en el lado opuesto según la captura del usuario. Se reutiliza exactamente la maqueta de Tecnología y sus escaleras; Económicas queda enfrente del decanato de Tecnología. Galerías y proporciones aproximadas. No es un plano de evacuación.',
  sceneLabel:vice?'Económicas: vicedecanatura en planta baja de un edificio de tres niveles, con bloques vecinos cerrados':'Económicas: decanatura en primer piso, ala opuesta a Tecnología',
  overviewDescription:vice?'Explorá los tres niveles del bloque de vicedecanatura. Solo ese edificio se abre; los otros volúmenes se conservan cerrados.':'Explorá el lado de Económicas y el ascenso al primer piso. Es la misma maqueta de Tecnología: el destino queda en el frente opuesto, dentro del mismo primer piso.',
  cutInitially:!vice,overviewY:4,centerX:vice?-15:0,centerZ:vice?7:0,overviewDistance:vice?114:82,floorDistance:vice?102:70,planDistance:vice?102:68,
  instructions:vice?['Desde la vía, seguí el paso peatonal cubierto y avanzá por el camino exterior del patio.','Entrá al bloque nuevo por su lado izquierdo y seguí el pasillo de PB hasta vicedecanatura.','Llegada a VICEDECANATURA de Económicas, sin subir de piso.']:['Entrá por el acceso lateral del edificio compartido con Tecnología.','Subí por la misma escalera central hasta el primer piso.','Seguí la galería hacia el frente opuesto al decanato de Tecnología.','Llegada a DECANATURA DE ECONÓMICAS, enfrente y en el mismo piso: punto amarillo.']
 };
 if(faculty==='VETERINARIA')return {
  label:'Ciencias Veterinarias',build:buildVeterinaria,floorHeight:VETERINARIA_FLOOR_HEIGHT,descriptions:VETERINARIA_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Oficinas y biblioteca','Piso 1 · Aulas','Piso 2 · Aulas'],target:'planta baja',routeLegend:'Trayecto por el pasillo de PB',
  title:vice?'Al vicedecanato de Veterinaria.':'Al decanato de Veterinaria.',
  intro:vice?'Desde la vía vehicular, entrá al pasillo central y seguí hasta vicedecanatura, a la izquierda junto a la salida posterior.':'Desde la vía vehicular, entrá al pasillo central y seguí hasta decanatura, a la izquierda antes del salón de actos.',
  note:'Edificio rectangular de tres niveles (PB + pisos 1 y 2) según el croquis del usuario. Oficinas, salón de actos, biblioteca y escaleras en PB; aulas y pasillos arriba. Jardín lateral con sendas de cemento, bancos, árboles y flores ilustrativos. Vía sin nombre aportado. Medidas y distribución pendientes de cotejo en sitio. No es un plano de evacuación.',
  sceneLabel:'Veterinaria: edificio rectangular de tres niveles, oficinas, salón de actos, biblioteca y jardín lateral con bancos y caminos',
  overviewDescription:'Explorá los tres niveles o abrí el edificio para ver el pasillo, las dos escaleras y los ambientes de PB. El jardín lateral tiene acceso a biblioteca, caminos, bancos, árboles y flores.',
  cutInitially:true,overviewY:4,centerX:10,centerZ:2,overviewDistance:108,floorDistance:92,planDistance:94,
  instructions:['Desde la vía vehicular, seguí el acceso a la entrada principal de Veterinaria.',
   vice?'Avanzá por el pasillo central hasta la oficina de la izquierda junto a la salida posterior.':'Avanzá por el pasillo central hasta decanatura, a la izquierda antes del salón de actos.',
   vice?'Llegada a VICEDECANATURA en planta baja: punto amarillo.':'Llegada a DECANATURA en planta baja: punto amarillo.']
 };
 if(faculty==='SALUD')return {
  label:'Ciencias de la Salud Humana',build:buildSalud,floorHeight:SALUD_FLOOR_HEIGHT,descriptions:SALUD_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Oficinas, acceso y patio','Piso 1 · Aulas y baños','Piso 2 · Aulas','Piso 3 · Aulas'],target:'planta baja',routeLegend:'Trayecto desde el paso cubierto',
  title:vice?'Al vicedecanato de Salud Humana.':'Al decanato de Salud Humana.',
  intro:'Desde la avenida, seguí el paso peatonal cubierto y dirigite a la fila de oficinas de planta baja. La entrada principal tiene escaleras y ascensor.',
  note:'Conjunto según el croquis de Salud Humana y Farmacéutica aportado por el usuario. PB + tres pisos de referencia en los bloques principales; el área de esparcimiento tiene un nivel superior de baños. Aulas, pasillos, escaleras, ascensor y cubierta peatonal ilustrativos. Medidas y accesos pendientes de cotejo en sitio. No es un plano de evacuación.',
  sceneLabel:'Salud Humana: conjunto de aulas, pasillos, oficinas, ascensor, escaleras, esparcimiento y paso cubierto junto a la avenida',
  overviewDescription:'Explorá los cuatro niveles de los bloques principales y abrí el conjunto para ver aulas, pasillos y escaleras. El ala de esparcimiento y baños tiene dos niveles ilustrativos.',
  cutInitially:true,overviewY:5,centerX:5,centerZ:2,overviewDistance:110,floorDistance:98,planDistance:96,
  instructions:['Desde la avenida, llegá al paso peatonal cubierto frente al conjunto.',
   'Seguí por planta baja hasta la fila de oficinas, sin subir las escaleras.',
   vice?'Llegada a VICEDECANATURA de Salud Humana: punto amarillo.':'Llegada a DECANATURA de Salud Humana: punto amarillo.']
 };
 if(faculty==='HABITAT')return {
  label:'Hábitat, Diseño y Arte',build:buildHabitat,floorHeight:HABITAT_FLOOR_HEIGHT,descriptions:HABITAT_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Decanato y vicedecanato','Piso 1 · Aulas','Piso 2 · Aulas','Piso 3 · Aulas','Piso 4 · Aulas'],target:'planta baja',routeLegend:'Trayecto exterior desde la avenida',
  title:vice?'Al vicedecanato de Hábitat.':'Al decanato de Hábitat.',
  intro:'Desde Av. San Martín, rodeá el extremo del edificio y avanzá por la fachada opuesta a Manuel Güemes hasta la puerta de vidrio de la oficina elegida. Ambas están en planta baja.',
  note:'Cinco niveles (PB + pisos 1 a 4) según la última indicación del usuario. Oficinas en la fachada opuesta a Manuel Güemes, con acceso exterior directo en PB; aulas, pasillos y escaleras en U arriba. Calles según el dibujo: Av. San Martín y Manuel Güemes. Medidas, distribución y acceso exterior interpretados gráficamente, pendientes de cotejo en sitio. No es un plano de evacuación.',
  sceneLabel:'Hábitat, Diseño y Arte: cinco niveles, aulas, pasillos, escaleras y llegada exterior desde Av. San Martín',
  overviewDescription:'Explorá PB y los cuatro pisos superiores. Las escaleras llegan a los pasillos de aulas. La ruta a decanatura y vice permanece fuera hasta entrar en la oficina elegida.',
  cutInitially:true,overviewY:6,centerX:-3,centerZ:2,overviewDistance:94,floorDistance:76,planDistance:80,
  instructions:['Desde Av. San Martín, rodeá el extremo del edificio por el camino exterior.',
   'Seguí por fuera por la fachada opuesta a Manuel Güemes hasta la puerta de vidrio señalada.',
   vice?'Llegada a VICEDECANATURA, en planta baja, sin cruzar otros ambientes.':'Llegada a DECANATURA, en planta baja, sin cruzar otros ambientes.']
 };
 if(faculty==='JURIDICAS')return {
  label:'Ciencias Jurídicas',build:buildJuridicas,floorHeight:JURIDICAS_FLOOR_HEIGHT,descriptions:JURIDICAS_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Decanatura y vice','Piso 1 · Aulas','Piso 2 · Aulas','Piso 3 · Aulas'],target:'planta baja',routeLegend:'Trayecto por el pasillo de PB',
  title:vice?'Al vicedecanato de Jurídicas.':'Al decanato de Jurídicas.',
  intro:'Entrá por el acceso desde el segundo anillo y seguí el pasillo de planta baja. Las oficinas tienen puertas de vidrio; no necesitás subir las escaleras.',
  note:'Bloque principal de cuatro niveles (PB + pisos 1, 2 y 3) según la última indicación del usuario. Decanatura y vicedecanatura en PB; aulas arriba. Escaleras alrededor de un pilar central. Bloque vecino de dos niveles, siempre cerrado al aplicar el corte del principal. Vías, medidas y acceso exterior interpretados del dibujo, pendientes de cotejo en sitio. No es un plano de evacuación.',
  sceneLabel:'Jurídicas: cuatro niveles, oficinas en planta baja, escaleras con pilar central y bloque vecino de dos niveles',
  overviewDescription:'Explorá las cuatro plantas. Abrir el edificio afecta solo al bloque principal; el bloque vecino permanece cerrado. Segundo anillo, Av. Centenario y rotonda son contexto esquemático.',
  cutInitially:false,overviewY:4,centerX:-3,centerZ:1,overviewDistance:91,floorDistance:76,planDistance:83,
  instructions:['Entrá por el acceso señalado desde el segundo anillo, al norte del bloque principal.',
   vice?'Seguí el pasillo de PB, pasando decanatura y Dirección de Carrera de Derecho.':'Seguí el pasillo de PB hasta la primera oficina señalada: decanatura.',
   vice?'Llegada a VICEDECANATURA, puerta de vidrio en planta baja.':'Llegada a DECANATURA, puerta de vidrio en planta baja.']
 };
 if(faculty==='HUMANIDADES')return {
  label:'Humanidades',build:buildHumanidades,floorHeight:HUMANIDADES_FLOOR_HEIGHT,descriptions:HUMANIDADES_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Decanatura y vice','Piso 1 · Aulas','Piso 2 · Aulas'],target:'planta baja',routeLegend:'Trayecto exterior por planta baja',
  title:vice?'Al vicedecanato de Humanidades.':'Al decanato de Humanidades.',
  intro:'Rodeá el edificio por fuera, siguiendo el camino de planta baja hasta las puertas de vidrio posteriores. El puente diagonal conecta únicamente el último piso de ambos bloques.',
  note:'Tres niveles (PB + pisos 1 y 2) según el croquis actualizado. Decanatura y vicedecanatura en PB, puertas de vidrio al fondo. Escaleras alrededor del pilar central y aulas arriba. El corte afecta solo al bloque principal; el bloque conectado permanece cerrado. Puente diagonal amplio solo en el piso 2; la ruta de oficinas va por fuera en PB. Curichi, medidas y distribución son ilustrativos. No es un plano de evacuación.',
  sceneLabel:'Humanidades: tres niveles, oficinas posteriores de planta baja, puente peatonal, segundo bloque cerrado y curichi',
  overviewDescription:'Explorá los tres niveles del bloque principal. El puente diagonal une solo el último nivel de ambos edificios. El bloque vecino permanece cerrado y el acceso a las oficinas va por fuera en PB.',
  cutInitially:false,overviewY:3.5,centerX:0,centerZ:2,overviewDistance:86,floorDistance:76,planDistance:76,
  instructions:['Desde la entrada, avanzá por fuera hacia la esquina del bloque principal.',
   'Rodeá el edificio por el camino exterior de planta baja hasta la parte posterior.',
   vice?'Llegada a VICEDECANATURA: puerta de vidrio de la derecha, punto amarillo.':'Llegada a DECANATURA: puerta de vidrio de la izquierda, punto amarillo.']
 };
 if(faculty==='CONTABLES')return {
  label:'Ciencias Contables',build:buildContables,floorHeight:CONTABLES_FLOOR_HEIGHT,descriptions:CONTABLES_FLOOR_DESCRIPTIONS,
  levels:['Planta baja · Oficinas y aulas','Primer piso · Aulas y puentes'],target:'planta baja',routeLegend:'Trayecto por planta baja',
  title:vice?'Al vicedecanato, en planta baja.':'Al decanato, en planta baja.',
  intro:vice?'Desde el paso peatonal cubierto, rodeá el edificio por fuera hasta la puerta azul central: vicedecanato.':'Desde el paso peatonal cubierto, rodeá el edificio por fuera hasta la puerta azul de la derecha: decanato.',
  note:'Maqueta de dos niveles según los dibujos aportados. Ambas oficinas están en planta baja. Las puertas azules siguen la anotación del usuario; medidas, materiales no indicados y proporciones son aproximados. Bloque posterior con aulas, pasillo central y escalera en U. Dos pasos conectan los bloques por el último piso. Se asumen dos niveles para el bloque nuevo a la altura del existente. No es un plano de evacuación.',
  sceneLabel:'Ciencias Contables: dos bloques de dos niveles, oficinas en PB, aulas atrás, escalera y puentes superiores',
  overviewDescription:'Explorá los dos bloques por nivel. Abrir el interior corta ambos edificios; el posterior contiene aulas a ambos lados del pasillo. Los puentes están solo en el último piso y el acceso norte tiene paso peatonal cubierto.',
  cutInitially:true,overviewY:2.5,centerX:0,centerZ:6,overviewDistance:102,floorDistance:92,planDistance:92,
  instructions:['Salí del paso peatonal cubierto y seguí el camino hasta la esquina exterior, sin entrar al edificio.',
   vice?'Rodeá el bloque por el lateral y seguí por fuera hasta la puerta azul central de vicedecanato.':'Rodeá el bloque por el lateral y seguí por fuera hasta la puerta azul de la derecha de decanato.',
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
