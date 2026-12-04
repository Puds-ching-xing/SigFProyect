export type IndoorFaculty='FICCT'|'POLITECNICA'|'FCET'|'CONTABLES'|'HUMANIDADES'|'JURIDICAS'|'HABITAT'|'SALUD'|'VETERINARIA'|'ECONOMICAS';

/** Registro liviano: cargar Three.js únicamente al abrir el recorrido interior. */
export function indoorFacultyForName(name:string):IndoorFaculty|null{
 if(name==='Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones')return 'FICCT';
 if(name==='Facultad Politécnica')return 'POLITECNICA';
 if(name==='Facultad de Ciencias Exactas y Tecnología')return 'FCET';
 if(name==='Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas')return 'CONTABLES';
 if(name==='Facultad de Humanidades')return 'HUMANIDADES';
 if(name==='Facultad de Ciencias Jurídicas, Políticas, Sociales y Relaciones Internacionales')return 'JURIDICAS';
 if(name==='Facultad de Ciencias del Hábitat, Diseño y Arte')return 'HABITAT';
 if(name==='Facultad de Ciencias de la Salud Humana')return 'SALUD';
 if(name==='Facultad de Ciencias Veterinarias')return 'VETERINARIA';
 if(name==='Facultad de Ciencias Económicas y Empresariales')return 'ECONOMICAS';
 return null;
}
