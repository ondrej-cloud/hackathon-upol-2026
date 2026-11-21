// Sdílené konstanty scény a jednotná barevná paleta (lineární HDR hodnoty).
export const C = {
  // Zimní stadion (hokej): v okolí je ve večer zápasu 5× víc aut → tam se netlumí
  EVENT: { x: -420, z: -380, r: 430, name: 'Zimní stadion' },
  // Třída Míru – úvodní jízda (jízdní pruh směr centrum) a skutečný senzor „448.Tř.Míru“
  // Úvodní scéna verze 3: třída 17. listopadu před Přírodovědeckou fakultou UP (tam, kde hackathon probíhá)
  // osa ulice: (750,340) → (873,128) → (980,−58), směr jízdy na severovýchod = (0.502, −0.865); fakulta je vpravo (východně), ~32 m od osy
  FAK: { center: [896, 170], axisA: [750, 340], axisB: [980, -58], dir: [0.502, -0.865], right: [0.865, 0.502], sensor: [757.8, 326.5], sensorName: '17. listopadu', height: 22.7 },
  // Hlavní senzor filmu = skutečný sčítač „03551.17.listopadu.Jih“ (757.8, 326.5); lane = osa třídy 17. listopadu (kvůli detailům domů u trasy kamery)
  MIRU: { sensor: [757.8, 326.5], w: 7, cls: 3, name: '17. listopadu', lane: [[705, 430], [725, 385], [750, 340], [873, 128], [980, -58], [1031, -147]] },
  MIRU_V2: { sensor: [-1250, -312], lane: [[-1474.9, -297.0], [-1426.3, -297.0], [-1362.6, -299.7], [-1327.2, -302.7], [-1261.1, -306.1], [-1195.1, -307.5], [-1025.4, -328.3]] },
  // Hologram modelu (plocha predikce) se vznáší nad historickým centrem:
  HOLO_CENTER: [150, 560, -80],          // střed hologramu [m] (world)
  HOLO_SIZE: [1500, 300, 1000],          // rozměry boxu hologramu: X (hodina dne), Y (intenzita), Z (dny/týdny)
  CORE: [150, 760, -80],                 // "jádro modelu" – bod, kam proudí data ze senzorů
  // Paleta (lineární RGB; násob intenzitou pro HDR záři)
  // PRAVIDLO VZHLEDU (kostra prezentace): tmavé pozadí, teplé světlo lamp jako JEDINÁ barva. Data/senzory/model = neutrální chladně bílá.
  COL: {
    data: [0.80, 0.88, 1.00],            // chladně bílá – měřená data, senzory, skenovací vlna (dříve azurová)
    dataDeep: [0.10, 0.13, 0.20],        // tmavá ocelová – nízké hodnoty
    model: [1.00, 0.86, 0.62],           // teplá světlá – predikce / model
    light: [1.00, 0.62, 0.22],           // jantarová – světlo lamp (hlavní a jediná barva)
    lightHot: [1.00, 0.86, 0.62],        // horké jádro světla
    gold: [1.00, 0.74, 0.36],            // nasvícení památek
    save: [1.00, 0.80, 0.45],            // (dříve zelená) – teplá
    white: [1.00, 1.00, 1.00],
    headlight: [1.00, 0.95, 0.82], taillight: [1.00, 0.10, 0.04],
  },
  // HUD paleta (CSS barvy pro canvas text)
  // Barvy textu převzaté z tématu prezentace týmu (prezentace/deck/css/00-tema.css a s01-titul.css)
  CSS: { white: '#f5f5f7', title: '#fff3dc', light: '#ffc27a', accent: '#ffb454', core: '#fff1d6', dim: '#8e929c', page: '#030509',
         data: '#f5f5f7', save: '#ffc27a', model: '#ffc27a' },
};
