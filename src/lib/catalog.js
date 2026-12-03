export const destinations = [
  { id: "francia", name: "Francia", country: "Francia", category: "europa", label: "Europa", description: "París, Marsella y Niza: cultura, costa y ciudades llenas de luz.", image: "assets/france-paris.png" },
  { id: "kioto", name: "Kioto", country: "Japón", category: "asia", label: "Asia", description: "Templos, jardines y tradición en el Japón más íntimo.", image: "assets/kioto.png" },
  { id: "dolomitas", name: "Dolomitas", country: "Italia", category: "europa", label: "Europa", description: "Picos luminosos y rutas inolvidables entre lagos alpinos.", image: "assets/dolomitas.png" },
  { id: "marrakech", name: "Marrakech", country: "Marruecos", category: "africa", label: "África", description: "Color, patios secretos y sabores que despiertan los sentidos.", image: "assets/marrakech.png" },
  { id: "amalfi", name: "Amalfi", country: "Italia", category: "europa", label: "Europa", description: "Costa mediterránea, limoneros y pueblos frente al mar.", image: "assets/amalfi.png" },
];

export const destinationById = new Map(destinations.map((destination) => [destination.id, destination]));

export function escapeHTML(value) {
  return String(value).replace(/[&<>\'"]/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;",
  })[char]);
}
