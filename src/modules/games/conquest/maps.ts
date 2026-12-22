import type { ConquestMapId } from "@/config/regions";

export interface MapTerritory {
  id: string;
  name: string;
  short: string;
  path: string;
  cx: number;
  cy: number;
  neighbors: string[];
}

export interface ConquestMapDef {
  id: ConquestMapId;
  label: string;
  viewBox: string;
  territories: MapTerritory[];
}

// 19 Departamentos de Uruguay — silueta geográfica estilizada y adyacencias reales
const URUGUAY_TERRITORIES: MapTerritory[] = [
  { id: "artigas", name: "Artigas", short: "ART", path: "M108,28 L195,28 L208,68 L175,88 L92,82 Z", cx: 152, cy: 58, neighbors: ["salto", "rivera"] },
  { id: "salto", name: "Salto", short: "SAL", path: "M92,82 L175,88 L198,105 L182,148 L72,142 Z", cx: 132, cy: 116, neighbors: ["artigas", "rivera", "tacuarembo", "paysandu"] },
  { id: "rivera", name: "Rivera", short: "RIV", path: "M195,28 L272,62 L292,118 L244,132 L198,105 L175,88 L208,68 Z", cx: 238, cy: 88, neighbors: ["artigas", "salto", "tacuarembo", "cerro_largo"] },
  { id: "paysandu", name: "Paysandú", short: "PAY", path: "M72,142 L182,148 L175,204 L62,198 Z", cx: 124, cy: 174, neighbors: ["salto", "tacuarembo", "rio_negro"] },
  { id: "tacuarembo", name: "Tacuarembó", short: "TAC", path: "M198,105 L244,132 L262,194 L212,216 L175,204 L182,148 Z", cx: 214, cy: 164, neighbors: ["salto", "rivera", "cerro_largo", "durazno", "paysandu", "rio_negro"] },
  { id: "cerro_largo", name: "Cerro Largo", short: "CLG", path: "M292,118 L348,148 L368,212 L294,230 L262,194 L244,132 Z", cx: 306, cy: 178, neighbors: ["rivera", "tacuarembo", "durazno", "treinta_y_tres"] },
  { id: "rio_negro", name: "Río Negro", short: "RNG", path: "M62,198 L175,204 L162,256 L58,248 Z", cx: 112, cy: 228, neighbors: ["paysandu", "tacuarembo", "durazno", "soriano"] },
  { id: "durazno", name: "Durazno", short: "DUR", path: "M175,204 L212,216 L262,194 L274,254 L216,274 L162,256 Z", cx: 218, cy: 238, neighbors: ["tacuarembo", "cerro_largo", "treinta_y_tres", "florida", "flores", "rio_negro", "soriano"] },
  { id: "treinta_y_tres", name: "Treinta y Tres", short: "T33", path: "M262,194 L294,230 L368,212 L378,278 L286,292 L274,254 Z", cx: 322, cy: 254, neighbors: ["cerro_largo", "durazno", "florida", "lavalleja", "rocha"] },
  { id: "soriano", name: "Soriano", short: "SOR", path: "M58,248 L162,256 L150,318 L48,308 Z", cx: 102, cy: 282, neighbors: ["rio_negro", "durazno", "flores", "colonia", "san_jose"] },
  { id: "flores", name: "Flores", short: "FLR", path: "M162,256 L216,274 L204,322 L150,318 Z", cx: 184, cy: 294, neighbors: ["soriano", "durazno", "florida", "san_jose"] },
  { id: "florida", name: "Florida", short: "FLD", path: "M216,274 L274,254 L286,292 L264,344 L204,334 L204,322 Z", cx: 244, cy: 304, neighbors: ["durazno", "treinta_y_tres", "lavalleja", "canelones", "san_jose", "flores"] },
  { id: "lavalleja", name: "Lavalleja", short: "LAV", path: "M286,292 L338,284 L334,348 L272,364 L264,344 Z", cx: 302, cy: 326, neighbors: ["treinta_y_tres", "rocha", "maldonado", "canelones", "florida"] },
  { id: "rocha", name: "Rocha", short: "ROC", path: "M338,284 L378,278 L398,342 L352,390 L334,348 Z", cx: 364, cy: 334, neighbors: ["treinta_y_tres", "lavalleja", "maldonado"] },
  { id: "colonia", name: "Colonia", short: "COL", path: "M48,308 L150,318 L144,376 L58,366 Z", cx: 102, cy: 344, neighbors: ["soriano", "san_jose"] },
  { id: "san_jose", name: "San José", short: "SJO", path: "M150,318 L204,322 L204,334 L196,396 L144,376 Z", cx: 176, cy: 358, neighbors: ["colonia", "soriano", "flores", "florida", "canelones", "montevideo"] },
  { id: "canelones", name: "Canelones", short: "CAN", path: "M204,334 L264,344 L272,364 L264,404 L214,402 L196,396 Z", cx: 236, cy: 372, neighbors: ["san_jose", "florida", "lavalleja", "maldonado", "montevideo"] },
  { id: "maldonado", name: "Maldonado", short: "MAL", path: "M272,364 L334,348 L352,390 L292,418 L264,404 Z", cx: 308, cy: 386, neighbors: ["canelones", "lavalleja", "rocha"] },
  { id: "montevideo", name: "Montevideo", short: "MVD", path: "M186,396 L228,396 L228,426 L186,426 Z", cx: 207, cy: 412, neighbors: ["san_jose", "canelones"] },
];

// Sudamérica (12 territorios)
const SOUTH_AMERICA_TERRITORIES: MapTerritory[] = [
  { id: "colombia", name: "Colombia", short: "COL", path: "M108,34 L178,34 L182,110 L102,114 Z", cx: 142, cy: 74, neighbors: ["venezuela", "ecuador", "peru", "brasil"] },
  { id: "venezuela", name: "Venezuela", short: "VEN", path: "M178,34 L262,38 L254,102 L182,110 Z", cx: 218, cy: 70, neighbors: ["colombia", "guayanas", "brasil"] },
  { id: "guayanas", name: "Guayanas", short: "GUY", path: "M262,38 L322,68 L296,112 L254,102 Z", cx: 286, cy: 78, neighbors: ["venezuela", "brasil"] },
  { id: "ecuador", name: "Ecuador", short: "ECU", path: "M74,114 L132,114 L126,164 L68,158 Z", cx: 100, cy: 138, neighbors: ["colombia", "peru"] },
  { id: "peru", name: "Perú", short: "PER", path: "M68,158 L148,144 L170,224 L98,236 Z", cx: 120, cy: 196, neighbors: ["ecuador", "colombia", "brasil", "bolivia", "chile"] },
  { id: "brasil", name: "Brasil", short: "BRA", path: "M170,110 L296,112 L374,186 L326,286 L246,286 L194,224 L148,144 Z", cx: 268, cy: 194, neighbors: ["colombia", "venezuela", "guayanas", "peru", "bolivia", "paraguay", "argentina", "uruguay"] },
  { id: "bolivia", name: "Bolivia", short: "BOL", path: "M142,224 L218,224 L224,292 L152,292 Z", cx: 184, cy: 258, neighbors: ["peru", "brasil", "paraguay", "argentina", "chile"] },
  { id: "paraguay", name: "Paraguay", short: "PAR", path: "M218,274 L276,274 L272,328 L218,328 Z", cx: 246, cy: 302, neighbors: ["bolivia", "brasil", "argentina"] },
  { id: "uruguay", name: "Uruguay", short: "URU", path: "M248,332 L308,328 L302,380 L248,376 Z", cx: 278, cy: 354, neighbors: ["brasil", "argentina"] },
  { id: "chile", name: "Chile", short: "CHI", path: "M102,236 L146,236 L136,418 L98,412 Z", cx: 120, cy: 326, neighbors: ["peru", "bolivia", "argentina", "patagonia"] },
  { id: "argentina", name: "Argentina", short: "ARG", path: "M146,292 L248,292 L248,376 L196,396 L140,382 Z", cx: 194, cy: 342, neighbors: ["bolivia", "paraguay", "brasil", "uruguay", "chile", "patagonia"] },
  { id: "patagonia", name: "Sur Andino", short: "SUR", path: "M138,382 L208,396 L186,448 L128,438 Z", cx: 164, cy: 418, neighbors: ["argentina", "chile"] },
];

// Europa (14 países futboleros)
const EUROPE_TERRITORIES: MapTerritory[] = [
  { id: "portugal", name: "Portugal", short: "POR", path: "M24,258 L66,258 L64,344 L22,340 Z", cx: 44, cy: 302, neighbors: ["espana"] },
  { id: "espana", name: "España", short: "ESP", path: "M66,258 L162,258 L156,348 L64,344 Z", cx: 112, cy: 304, neighbors: ["portugal", "francia"] },
  { id: "inglaterra", name: "Inglaterra", short: "ENG", path: "M74,98 L142,98 L148,176 L72,174 Z", cx: 110, cy: 138, neighbors: ["francia", "belgica", "paises_bajos"] },
  { id: "francia", name: "Francia", short: "FRA", path: "M96,184 L182,184 L188,266 L96,262 Z", cx: 142, cy: 224, neighbors: ["espana", "inglaterra", "belgica", "alemania", "suiza", "italia"] },
  { id: "belgica", name: "Bélgica", short: "BEL", path: "M148,144 L196,144 L196,184 L148,184 Z", cx: 172, cy: 164, neighbors: ["inglaterra", "paises_bajos", "francia", "alemania"] },
  { id: "paises_bajos", name: "Países Bajos", short: "NED", path: "M162,98 L216,98 L212,144 L162,144 Z", cx: 188, cy: 120, neighbors: ["inglaterra", "belgica", "alemania"] },
  { id: "suecia", name: "Suecia", short: "SWE", path: "M218,22 L286,22 L282,102 L218,102 Z", cx: 252, cy: 62, neighbors: ["alemania", "polonia"] },
  { id: "alemania", name: "Alemania", short: "GER", path: "M196,112 L274,112 L272,208 L196,208 Z", cx: 234, cy: 160, neighbors: ["paises_bajos", "belgica", "francia", "suiza", "austria", "polonia", "suecia"] },
  { id: "polonia", name: "Polonia", short: "POL", path: "M274,112 L364,116 L360,204 L272,204 Z", cx: 318, cy: 158, neighbors: ["alemania", "suecia", "austria"] },
  { id: "suiza", name: "Suiza", short: "SUI", path: "M182,208 L236,208 L234,248 L182,248 Z", cx: 208, cy: 228, neighbors: ["francia", "alemania", "austria", "italia"] },
  { id: "austria", name: "Austria", short: "AUT", path: "M236,208 L314,208 L312,252 L234,252 Z", cx: 274, cy: 230, neighbors: ["alemania", "polonia", "suiza", "italia", "croacia"] },
  { id: "italia", name: "Italia", short: "ITA", path: "M192,252 L262,252 L284,368 L234,378 L206,306 Z", cx: 236, cy: 312, neighbors: ["francia", "suiza", "austria", "croacia", "grecia"] },
  { id: "croacia", name: "Croacia", short: "CRO", path: "M264,252 L338,252 L334,306 L274,306 Z", cx: 304, cy: 280, neighbors: ["austria", "italia", "grecia"] },
  { id: "grecia", name: "Grecia", short: "GRE", path: "M304,306 L378,306 L372,382 L310,378 Z", cx: 342, cy: 344, neighbors: ["italia", "croacia"] },
];

// Mapa Mundial (16 potencias)
const WORLD_TERRITORIES: MapTerritory[] = [
  { id: "usa", name: "EE.UU.", short: "USA", path: "M24,64 L118,64 L118,136 L24,136 Z", cx: 71, cy: 100, neighbors: ["mexico", "inglaterra", "espana"] },
  { id: "mexico", name: "México", short: "MEX", path: "M36,138 L108,138 L112,202 L48,198 Z", cx: 74, cy: 170, neighbors: ["usa", "colombia"] },
  { id: "colombia", name: "Colombia", short: "COL", path: "M64,204 L126,204 L124,264 L64,260 Z", cx: 94, cy: 234, neighbors: ["mexico", "brasil", "argentina"] },
  { id: "brasil", name: "Brasil", short: "BRA", path: "M108,242 L176,242 L172,326 L112,322 Z", cx: 142, cy: 284, neighbors: ["colombia", "argentina", "uruguay", "senegal"] },
  { id: "argentina", name: "Argentina", short: "ARG", path: "M82,306 L132,306 L124,404 L76,396 Z", cx: 104, cy: 356, neighbors: ["colombia", "brasil", "uruguay"] },
  { id: "uruguay", name: "Uruguay", short: "URU", path: "M134,332 L174,332 L172,378 L134,378 Z", cx: 154, cy: 356, neighbors: ["brasil", "argentina"] },
  { id: "inglaterra", name: "Inglaterra", short: "ENG", path: "M186,44 L236,44 L236,102 L186,102 Z", cx: 211, cy: 74, neighbors: ["usa", "francia", "alemania", "portugal"] },
  { id: "portugal", name: "Portugal", short: "POR", path: "M164,116 L202,116 L202,174 L164,174 Z", cx: 183, cy: 145, neighbors: ["inglaterra", "espana", "marruecos"] },
  { id: "espana", name: "España", short: "ESP", path: "M204,116 L248,116 L248,174 L204,174 Z", cx: 226, cy: 145, neighbors: ["usa", "portugal", "francia", "marruecos", "italia"] },
  { id: "francia", name: "Francia", short: "FRA", path: "M238,56 L284,56 L284,116 L238,116 Z", cx: 261, cy: 86, neighbors: ["inglaterra", "espana", "alemania", "italia"] },
  { id: "alemania", name: "Alemania", short: "GER", path: "M286,56 L338,56 L338,116 L286,116 Z", cx: 312, cy: 86, neighbors: ["inglaterra", "francia", "italia", "japon"] },
  { id: "italia", name: "Italia", short: "ITA", path: "M250,118 L302,118 L302,184 L250,184 Z", cx: 276, cy: 150, neighbors: ["espana", "francia", "alemania", "marruecos", "senegal"] },
  { id: "marruecos", name: "Marruecos", short: "MAR", path: "M186,186 L248,186 L248,252 L186,252 Z", cx: 217, cy: 220, neighbors: ["portugal", "espana", "italia", "senegal"] },
  { id: "senegal", name: "Senegal", short: "SEN", path: "M188,254 L258,254 L258,328 L188,328 Z", cx: 223, cy: 290, neighbors: ["brasil", "marruecos", "italia", "australia"] },
  { id: "japon", name: "Japón", short: "JPN", path: "M340,94 L398,94 L398,176 L340,176 Z", cx: 369, cy: 135, neighbors: ["alemania", "australia"] },
  { id: "australia", name: "Australia", short: "AUS", path: "M318,282 L396,282 L396,358 L318,358 Z", cx: 357, cy: 320, neighbors: ["senegal", "japon"] },
];

export const CONQUEST_MAP_DEFS: Record<ConquestMapId, ConquestMapDef> = {
  uruguay: {
    id: "uruguay",
    label: "Uruguay (19 deptos.)",
    viewBox: "0 0 420 450",
    territories: URUGUAY_TERRITORIES,
  },
  south_america: {
    id: "south_america",
    label: "Sudamérica",
    viewBox: "0 0 400 465",
    territories: SOUTH_AMERICA_TERRITORIES,
  },
  europe: {
    id: "europe",
    label: "Europa",
    viewBox: "0 0 400 400",
    territories: EUROPE_TERRITORIES,
  },
  world: {
    id: "world",
    label: "Mapa Mundial",
    viewBox: "0 0 420 420",
    territories: WORLD_TERRITORIES,
  },
};
