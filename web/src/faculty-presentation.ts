/** Visibilidad de los pines del campus; no elimina registros del inventario. */
export function showFacultyMarker(faculty:unknown):boolean{
 return String(faculty)!=='Facultad de Ciencias Farmacéuticas y Bioquímicas';
}
