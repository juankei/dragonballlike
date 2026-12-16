// =====================================================================
// MODELO DE MUNDO
// Datos de cada mundo que se puede jugar (se cargan de public/data/mundos.json).
// =====================================================================

export interface Mundo {
  /** Identificador único, por ejemplo "tierra". */
  id: string;
  /** Nombre que se muestra en pantalla. */
  nombre: string;
  /** Texto corto que acompaña al nombre en la tarjeta del mundo. */
  etiqueta: string;
  /** Ruta de la imagen de fondo de la tarjeta. */
  imagen: string;
  /** Degradado CSS que se usa para colorear la tarjeta. */
  degradado: string;
  /** true si el mundo se puede jugar desde el principio. */
  desbloqueadoPorDefecto: boolean;
  /** Cuántos personajes tiene este mundo en total. */
  personajesTotal: number;
  /** Cuántos logros tiene este mundo en total. */
  logrosTotal: number;
}
