// Registr modulů v pořadí vytváření. Chybějící soubor se přeskočí (varování v konzoli).
export const MODULES = [
  'sky', 'ground', 'water', 'buildings', 'landmarks-sacral', 'landmarks-civic',
  'faculty', 'envelopa', 'faculty-set',   // vlastní modely Přírodovědecké fakulty UP a Envelopa Hubu a zaměřené okolí (úvodní scéna)
  'trees', 'streetlights', 'traffic', 'herocar', 'ring', 'sensor-net', 'sensor-site', 'trams', 'sensors', 'pointcloud', 'fx-scan', 'atmosphere',
  'netfill', 'stadium', 'hud', 'callouts', 'captions', 'title',   // verze 3: bez hologramu (holo-surface, holo-panels) – soubory zůstávají v src/modules/
  '_proxy', // jednoduché zástupné město – jeho části se samy vypnou, když existují skutečné moduly buildings/ground/streetlights
];
