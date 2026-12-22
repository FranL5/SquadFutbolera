-- ============================================================================
-- SQUAD FUTBOLERA — SEED INICIAL RICO Y VERIFICADO (IDEMPOTENTE)
-- Cobertura: Uruguay (AUF + Celeste), Sudamérica/Continental, Europa y Mundial
-- ============================================================================

-- 1. COMPETITIONS (10 torneos clave)
insert into public.competitions (external_id, slug, name, short_name, country, region, type, current_season)
values
  (268, 'campeonato-uruguayo', 'Campeonato Uruguayo AUF', 'Uruguayo AUF', 'Uruguay', 'uruguay', 'league', 2026),
  (270, 'copa-auf-uruguay', 'Copa AUF Uruguay', 'Copa AUF', 'Uruguay', 'uruguay', 'cup', 2026),
  (13,  'copa-libertadores', 'Copa CONMEBOL Libertadores', 'Libertadores', 'Sudamérica', 'continental', 'international', 2026),
  (11,  'copa-sudamericana', 'Copa CONMEBOL Sudamericana', 'Sudamericana', 'Sudamérica', 'continental', 'international', 2026),
  (9,   'copa-america', 'Copa América', 'Copa América', 'Sudamérica', 'continental', 'international', 2024),
  (2,   'champions-league', 'UEFA Champions League', 'Champions', 'Europa', 'europe', 'international', 2026),
  (39,  'premier-league', 'Premier League', 'Premier', 'Inglaterra', 'europe', 'league', 2026),
  (140, 'la-liga', 'LaLiga EA Sports', 'LaLiga', 'España', 'europe', 'league', 2026),
  (135, 'serie-a', 'Serie A Enilive', 'Serie A', 'Italia', 'europe', 'league', 2026),
  (1,   'world-cup', 'Copa Mundial de la FIFA', 'Mundial', 'Mundo', 'world', 'international', 2026)
on conflict (slug) do nothing;

-- 2. TEAMS (40 clubes y selecciones)
insert into public.teams (slug, name, short_name, country, region, primary_competition_id, founded_year, stadium_name, stadium_capacity, primary_color, secondary_color, base_budget_eur, is_national_team)
values
  -- Uruguay (10)
  ('nacional', 'Club Nacional de Football', 'NAC', 'Uruguay', 'uruguay', (select id from public.competitions where slug = 'campeonato-uruguayo'), 1899, 'Gran Parque Central', 34000, '#1D4ED8', '#DC2626', 35000000, false),
  ('penarol', 'Club Atlético Peñarol', 'PEÑ', 'Uruguay', 'uruguay', (select id from public.competitions where slug = 'campeonato-uruguayo'), 1891, 'Campeón del Siglo', 40700, '#F59E0B', '#111827', 38000000, false),
  ('defensor-sporting', 'Defensor Sporting', 'DEF', 'Uruguay', 'uruguay', (select id from public.competitions where slug = 'campeonato-uruguayo'), 1913, 'Estadio Luis Franzini', 18000, '#7C3AED', '#FFFFFF', 18000000, false),
  ('danubio', 'Danubio FC', 'DAN', 'Uruguay', 'uruguay', (select id from public.competitions where slug = 'campeonato-uruguayo'), 1932, 'Jardines del Hipódromo', 18000, '#111827', '#F8FAFC', 16000000, false),
  ('liverpool-uy', 'Liverpool FC (UY)', 'LIV', 'Uruguay', 'uruguay', (select id from public.competitions where slug = 'campeonato-uruguayo'), 1915, 'Estadio Belvedere', 10000, '#1E3A8A', '#111827', 20000000, false),
  ('boston-river', 'Boston River', 'BOS', 'Uruguay', 'uruguay', (select id from public.competitions where slug = 'campeonato-uruguayo'), 1939, 'Estadio Campeones Olímpicos', 7000, '#DC2626', '#15803D', 12000000, false),
  ('wanderers', 'Montevideo Wanderers', 'MWF', 'Uruguay', 'uruguay', (select id from public.competitions where slug = 'campeonato-uruguayo'), 1902, 'Parque Alfredo Víctor Viera', 15000, '#111827', '#FFFFFF', 14000000, false),
  ('cerro', 'Club Atlético Cerro', 'CER', 'Uruguay', 'uruguay', (select id from public.competitions where slug = 'campeonato-uruguayo'), 1922, 'Estadio Luis Tróccoli', 25000, '#0284C7', '#FFFFFF', 10000000, false),
  ('fenix', 'Centro Atlético Fénix', 'FEN', 'Uruguay', 'uruguay', (select id from public.competitions where slug = 'campeonato-uruguayo'), 1916, 'Parque Capurro', 5500, '#6D28D9', '#FFFFFF', 9000000, false),
  ('uruguay-nt', 'Selección de Uruguay', 'URU', 'Uruguay', 'uruguay', (select id from public.competitions where slug = 'world-cup'), 1900, 'Estadio Centenario', 60235, '#38BDF8', '#111827', 120000000, true),

  -- Sudamérica (10)
  ('river-plate', 'River Plate', 'RIV', 'Argentina', 'continental', (select id from public.competitions where slug = 'copa-libertadores'), 1901, 'Estadio Monumental', 84567, '#DC2626', '#FFFFFF', 110000000, false),
  ('boca-juniors', 'Boca Juniors', 'BOC', 'Argentina', 'continental', (select id from public.competitions where slug = 'copa-libertadores'), 1905, 'La Bombonera', 54000, '#1E40AF', '#F59E0B', 95000000, false),
  ('flamengo', 'CR Flamengo', 'FLA', 'Brasil', 'continental', (select id from public.competitions where slug = 'copa-libertadores'), 1895, 'Estadio Maracaná', 78838, '#DC2626', '#111827', 180000000, false),
  ('palmeiras', 'SE Palmeiras', 'PAL', 'Brasil', 'continental', (select id from public.competitions where slug = 'copa-libertadores'), 1914, 'Allianz Parque', 43713, '#15803D', '#FFFFFF', 190000000, false),
  ('sao-paulo', 'São Paulo FC', 'SAO', 'Brasil', 'continental', (select id from public.competitions where slug = 'copa-libertadores'), 1930, 'MorumBIS', 66795, '#DC2626', '#111827', 100000000, false),
  ('independiente', 'CA Independiente', 'IND', 'Argentina', 'continental', (select id from public.competitions where slug = 'copa-sudamericana'), 1905, 'Libertadores de América', 42069, '#DC2626', '#FFFFFF', 45000000, false),
  ('racing', 'Racing Club', 'RAC', 'Argentina', 'continental', (select id from public.competitions where slug = 'copa-libertadores'), 1903, 'El Cilindro', 51389, '#38BDF8', '#FFFFFF', 65000000, false),
  ('olimpia', 'Club Olimpia', 'OLI', 'Paraguay', 'continental', (select id from public.competitions where slug = 'copa-libertadores'), 1902, 'Defensores del Chaco', 42354, '#111827', '#FFFFFF', 25000000, false),
  ('colo-colo', 'Colo-Colo', 'COL', 'Chile', 'continental', (select id from public.competitions where slug = 'copa-libertadores'), 1925, 'Estadio Monumental David Arellano', 43667, '#FFFFFF', '#111827', 30000000, false),
  ('atletico-nacional', 'Atlético Nacional', 'NAL', 'Colombia', 'continental', (select id from public.competitions where slug = 'copa-libertadores'), 1947, 'Atanasio Girardot', 44826, '#16A34A', '#FFFFFF', 28000000, false),

  -- Europa (12)
  ('real-madrid', 'Real Madrid CF', 'RMA', 'España', 'europe', (select id from public.competitions where slug = 'la-liga'), 1902, 'Santiago Bernabéu', 78297, '#F8FAFC', '#F59E0B', 420000000, false),
  ('barcelona', 'FC Barcelona', 'BAR', 'España', 'europe', (select id from public.competitions where slug = 'la-liga'), 1899, 'Spotify Camp Nou', 99354, '#1D4ED8', '#B91C1C', 320000000, false),
  ('atletico-madrid', 'Atlético de Madrid', 'ATM', 'España', 'europe', (select id from public.competitions where slug = 'la-liga'), 1903, 'Riyadh Air Metropolitano', 70460, '#DC2626', '#1E3A8A', 240000000, false),
  ('manchester-city', 'Manchester City', 'MCI', 'Inglaterra', 'europe', (select id from public.competitions where slug = 'premier-league'), 1880, 'Etihad Stadium', 53400, '#38BDF8', '#0F172A', 400000000, false),
  ('liverpool-en', 'Liverpool FC', 'LFC', 'Inglaterra', 'europe', (select id from public.competitions where slug = 'premier-league'), 1892, 'Anfield', 61276, '#DC2626', '#F59E0B', 350000000, false),
  ('arsenal', 'Arsenal FC', 'ARS', 'Inglaterra', 'europe', (select id from public.competitions where slug = 'premier-league'), 1886, 'Emirates Stadium', 60704, '#EF4444', '#FFFFFF', 310000000, false),
  ('chelsea', 'Chelsea FC', 'CHE', 'Inglaterra', 'europe', (select id from public.competitions where slug = 'premier-league'), 1905, 'Stamford Bridge', 40341, '#1D4ED8', '#FFFFFF', 320000000, false),
  ('inter-milan', 'Inter de Milán', 'INT', 'Italia', 'europe', (select id from public.competitions where slug = 'serie-a'), 1908, 'San Siro', 75817, '#1D4ED8', '#111827', 230000000, false),
  ('ac-milan', 'AC Milan', 'ACM', 'Italia', 'europe', (select id from public.competitions where slug = 'serie-a'), 1899, 'San Siro', 75817, '#DC2626', '#111827', 210000000, false),
  ('juventus', 'Juventus FC', 'JUV', 'Italia', 'europe', (select id from public.competitions where slug = 'serie-a'), 1897, 'Allianz Stadium', 41507, '#F8FAFC', '#111827', 220000000, false),
  ('bayern-munich', 'Bayern Múnich', 'FCB', 'Alemania', 'europe', (select id from public.competitions where slug = 'champions-league'), 1900, 'Allianz Arena', 75024, '#DC2626', '#FFFFFF', 340000000, false),
  ('psg', 'Paris Saint-Germain', 'PSG', 'Francia', 'europe', (select id from public.competitions where slug = 'champions-league'), 1970, 'Parc des Princes', 48229, '#1E3A8A', '#DC2626', 360000000, false),

  -- Selecciones Mundiales (8)
  ('argentina-nt', 'Selección de Argentina', 'ARG', 'Argentina', 'world', (select id from public.competitions where slug = 'world-cup'), 1893, 'Estadio Monumental', 84567, '#38BDF8', '#FFFFFF', 200000000, true),
  ('brasil-nt', 'Selección de Brasil', 'BRA', 'Brasil', 'world', (select id from public.competitions where slug = 'world-cup'), 1914, 'Estadio Maracaná', 78838, '#FACC15', '#15803D', 200000000, true),
  ('francia-nt', 'Selección de Francia', 'FRA', 'Francia', 'world', (select id from public.competitions where slug = 'world-cup'), 1904, 'Stade de France', 80698, '#1D4ED8', '#DC2626', 200000000, true),
  ('espana-nt', 'Selección de España', 'ESP', 'España', 'world', (select id from public.competitions where slug = 'world-cup'), 1913, 'Santiago Bernabéu', 78297, '#DC2626', '#F59E0B', 200000000, true),
  ('alemania-nt', 'Selección de Alemania', 'GER', 'Alemania', 'world', (select id from public.competitions where slug = 'world-cup'), 1900, 'Allianz Arena', 75024, '#F8FAFC', '#111827', 200000000, true),
  ('italia-nt', 'Selección de Italia', 'ITA', 'Italia', 'world', (select id from public.competitions where slug = 'world-cup'), 1898, 'Stadio Olimpico', 70634, '#2563EB', '#FFFFFF', 180000000, true),
  ('inglaterra-nt', 'Selección de Inglaterra', 'ENG', 'Inglaterra', 'world', (select id from public.competitions where slug = 'world-cup'), 1863, 'Wembley Stadium', 90000, '#F8FAFC', '#DC2626', 200000000, true),
  ('portugal-nt', 'Selección de Portugal', 'POR', 'Portugal', 'world', (select id from public.competitions where slug = 'world-cup'), 1914, 'Estádio da Luz', 64642, '#DC2626', '#15803D', 180000000, true)
on conflict (slug) do nothing;

-- 3. PLAYERS (68 jugadores balanceados GK/DEF/MID/FWD)
insert into public.players (slug, full_name, known_as, nationality, age, position, detailed_position, current_team_id, previous_teams, regions, overall_rating, market_value_eur, career_goals, career_assists, career_appearances, is_legend, attributes)
values
  -- Uruguay actuales y leyendas
  ('luis-suarez', 'Luis Alberto Suárez', 'Luis Suárez', 'Uruguay', 39, 'FWD', 'ST', (select id from public.teams where slug = 'nacional'), '[{"team":"Nacional"},{"team":"Ajax"},{"team":"Liverpool"},{"team":"Barcelona"},{"team":"Atlético Madrid"},{"team":"Grêmio"},{"team":"Inter Miami"}]'::jsonb, '{uruguay,europe,continental,world}', 87, 3000000, 580, 290, 960, true, '{"pace":68,"shooting":89,"passing":80,"dribbling":82,"defending":46,"physical":79}'::jsonb),
  ('edinson-cavani', 'Edinson Roberto Cavani', 'Edinson Cavani', 'Uruguay', 39, 'FWD', 'ST', (select id from public.teams where slug = 'boca-juniors'), '[{"team":"Danubio"},{"team":"Palermo"},{"team":"Napoli"},{"team":"PSG"},{"team":"Manchester United"},{"team":"Valencia"}]'::jsonb, '{uruguay,europe,continental,world}', 82, 1500000, 445, 92, 850, true, '{"pace":69,"shooting":83,"passing":72,"dribbling":76,"defending":52,"physical":80}'::jsonb),
  ('federico-valverde', 'Federico Santiago Valverde', 'Fede Valverde', 'Uruguay', 28, 'MID', 'CM', (select id from public.teams where slug = 'real-madrid'), '[{"team":"Peñarol"},{"team":"Deportivo La Coruña"}]'::jsonb, '{uruguay,europe,world}', 90, 130000000, 48, 42, 410, false, '{"pace":89,"shooting":85,"passing":85,"dribbling":84,"defending":83,"physical":87}'::jsonb),
  ('darwin-nunez', 'Darwin Gabriel Núñez', 'Darwin Núñez', 'Uruguay', 27, 'FWD', 'ST', (select id from public.teams where slug = 'liverpool-en'), '[{"team":"Peñarol"},{"team":"Almería"},{"team":"Benfica"}]'::jsonb, '{uruguay,europe,world}', 84, 65000000, 118, 44, 305, false, '{"pace":91,"shooting":83,"passing":72,"dribbling":81,"defending":45,"physical":86}'::jsonb),
  ('ronald-araujo', 'Ronald Federico Araújo', 'Ronald Araújo', 'Uruguay', 27, 'DEF', 'CB', (select id from public.teams where slug = 'barcelona'), '[{"team":"Rentistas"},{"team":"Boston River"}]'::jsonb, '{uruguay,europe,world}', 86, 65000000, 15, 11, 225, false, '{"pace":84,"shooting":50,"passing":67,"dribbling":64,"defending":87,"physical":88}'::jsonb),
  ('jose-maria-gimenez', 'José María Giménez', 'Josema Giménez', 'Uruguay', 31, 'DEF', 'CB', (select id from public.teams where slug = 'atletico-madrid'), '[{"team":"Danubio"}]'::jsonb, '{uruguay,europe,world}', 84, 22000000, 22, 14, 410, false, '{"pace":72,"shooting":48,"passing":66,"dribbling":60,"defending":86,"physical":85}'::jsonb),
  ('rodrigo-bentancur', 'Rodrigo Bentancur', 'Rodrigo Bentancur', 'Uruguay', 29, 'MID', 'CDM', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Boca Juniors"},{"team":"Juventus"},{"team":"Tottenham"}]'::jsonb, '{uruguay,europe,continental,world}', 83, 35000000, 24, 38, 390, false, '{"pace":75,"shooting":71,"passing":82,"dribbling":82,"defending":80,"physical":81}'::jsonb),
  ('manuel-ugarte', 'Manuel Ugarte Ribeiro', 'Manuel Ugarte', 'Uruguay', 25, 'MID', 'CDM', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Fénix"},{"team":"Famalicão"},{"team":"Sporting CP"},{"team":"PSG"},{"team":"Manchester United"}]'::jsonb, '{uruguay,europe,world}', 82, 50000000, 9, 13, 250, false, '{"pace":74,"shooting":62,"passing":77,"dribbling":78,"defending":84,"physical":83}'::jsonb),
  ('nicolas-de-la-cruz', 'Nicolás de la Cruz', 'De la Cruz', 'Uruguay', 29, 'MID', 'CAM', (select id from public.teams where slug = 'flamengo'), '[{"team":"Liverpool UY"},{"team":"River Plate"}]'::jsonb, '{uruguay,continental,world}', 83, 18000000, 56, 58, 340, false, '{"pace":81,"shooting":78,"passing":84,"dribbling":85,"defending":68,"physical":75}'::jsonb),
  ('giorgian-de-arrascaeta', 'Giorgian De Arrascaeta', 'De Arrascaeta', 'Uruguay', 32, 'MID', 'CAM', (select id from public.teams where slug = 'flamengo'), '[{"team":"Defensor Sporting"},{"team":"Cruzeiro"}]'::jsonb, '{uruguay,continental,world}', 85, 16000000, 128, 122, 520, false, '{"pace":74,"shooting":82,"passing":87,"dribbling":87,"defending":48,"physical":67}'::jsonb),
  ('sergio-rochet', 'Sergio Ramón Rochet', 'Sergio Rochet', 'Uruguay', 33, 'GK', 'GK', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Danubio"},{"team":"AZ Alkmaar"},{"team":"Nacional"},{"team":"Internacional"}]'::jsonb, '{uruguay,continental,world}', 81, 4000000, 0, 1, 310, false, '{"pace":46,"shooting":20,"passing":72,"dribbling":40,"defending":82,"physical":81}'::jsonb),
  ('facundo-pellistri', 'Facundo Pellistri', 'Pellistri', 'Uruguay', 24, 'FWD', 'RW', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Peñarol"},{"team":"Manchester United"},{"team":"Alavés"},{"team":"Panathinaikos"}]'::jsonb, '{uruguay,europe,world}', 78, 12000000, 19, 28, 195, false, '{"pace":89,"shooting":71,"passing":74,"dribbling":82,"defending":46,"physical":63}'::jsonb),
  ('sebastian-coates', 'Sebastián Coates', 'Seba Coates', 'Uruguay', 36, 'DEF', 'CB', (select id from public.teams where slug = 'nacional'), '[{"team":"Nacional"},{"team":"Liverpool"},{"team":"Sunderland"},{"team":"Sporting CP"}]'::jsonb, '{uruguay,europe,continental}', 80, 2000000, 44, 15, 580, false, '{"pace":56,"shooting":50,"passing":67,"dribbling":58,"defending":83,"physical":84}'::jsonb),
  ('leo-fernandez', 'Leonardo Cecilio Fernández', 'Leo Fernández', 'Uruguay', 28, 'MID', 'CAM', (select id from public.teams where slug = 'penarol'), '[{"team":"Fénix"},{"team":"Tigres"},{"team":"Toluca"},{"team":"Fluminense"}]'::jsonb, '{uruguay,continental}', 80, 8000000, 74, 65, 290, false, '{"pace":76,"shooting":84,"passing":85,"dribbling":83,"defending":42,"physical":66}'::jsonb),
  ('diego-forlan', 'Diego Forlán Corazo', 'Diego Forlán', 'Uruguay', 47, 'FWD', 'ST', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Independiente"},{"team":"Manchester United"},{"team":"Villarreal"},{"team":"Atlético Madrid"},{"team":"Inter"},{"team":"Peñarol"}]'::jsonb, '{uruguay,europe,continental,world}', 91, 45000000, 310, 108, 790, true, '{"pace":85,"shooting":93,"passing":84,"dribbling":87,"defending":44,"physical":78}'::jsonb),
  ('enzo-francescoli', 'Enzo Francescoli Uriarte', 'Enzo Francescoli', 'Uruguay', 65, 'MID', 'CAM', (select id from public.teams where slug = 'river-plate'), '[{"team":"Wanderers"},{"team":"River Plate"},{"team":"RC Paris"},{"team":"Marseille"},{"team":"Cagliari"},{"team":"Torino"}]'::jsonb, '{uruguay,continental,europe,world}', 91, 50000000, 232, 110, 610, true, '{"pace":83,"shooting":88,"passing":90,"dribbling":93,"defending":48,"physical":75}'::jsonb),
  ('alvaro-recoba', 'Álvaro Alexander Recoba', 'Chino Recoba', 'Uruguay', 50, 'MID', 'CAM', (select id from public.teams where slug = 'nacional'), '[{"team":"Danubio"},{"team":"Nacional"},{"team":"Inter"},{"team":"Venezia"}]'::jsonb, '{uruguay,europe,continental}', 88, 30000000, 146, 95, 500, true, '{"pace":84,"shooting":89,"passing":90,"dribbling":91,"defending":40,"physical":66}'::jsonb),
  ('diego-godin', 'Diego Roberto Godín', 'Diego Godín', 'Uruguay', 40, 'DEF', 'CB', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Cerro"},{"team":"Nacional"},{"team":"Villarreal"},{"team":"Atlético Madrid"},{"team":"Inter"}]'::jsonb, '{uruguay,europe,continental,world}', 90, 40000000, 46, 20, 790, true, '{"pace":68,"shooting":48,"passing":66,"dribbling":60,"defending":92,"physical":86}'::jsonb),
  ('fernando-muslera', 'Néstor Fernando Muslera', 'Muslera', 'Uruguay', 40, 'GK', 'GK', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Wanderers"},{"team":"Nacional"},{"team":"Lazio"},{"team":"Galatasaray"}]'::jsonb, '{uruguay,europe,world}', 84, 5000000, 2, 1, 690, true, '{"pace":45,"shooting":20,"passing":68,"dribbling":40,"defending":85,"physical":79}'::jsonb),
  ('maxi-araujo', 'Maximiliano Javier Araújo', 'Maxi Araújo', 'Uruguay', 26, 'FWD', 'LW', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Wanderers"},{"team":"Puebla"},{"team":"Toluca"},{"team":"Sporting CP"}]'::jsonb, '{uruguay,europe,continental}', 80, 18000000, 34, 29, 250, false, '{"pace":87,"shooting":75,"passing":76,"dribbling":82,"defending":60,"physical":77}'::jsonb),
  ('nahitan-nandez', 'Nahitan Michel Nández', 'Nández', 'Uruguay', 30, 'DEF', 'RB', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Peñarol"},{"team":"Boca Juniors"},{"team":"Cagliari"}]'::jsonb, '{uruguay,continental,europe}', 80, 8000000, 16, 26, 360, false, '{"pace":84,"shooting":66,"passing":75,"dribbling":77,"defending":79,"physical":86}'::jsonb),
  ('matias-vina', 'Matías Nicolás Viña', 'Matías Viña', 'Uruguay', 29, 'DEF', 'LB', (select id from public.teams where slug = 'flamengo'), '[{"team":"Nacional"},{"team":"Palmeiras"},{"team":"Roma"},{"team":"Bournemouth"}]'::jsonb, '{uruguay,continental,europe}', 79, 8000000, 14, 21, 240, false, '{"pace":82,"shooting":62,"passing":76,"dribbling":77,"defending":78,"physical":79}'::jsonb),
  ('lucas-torreira', 'Lucas Sebastián Torreira', 'Torreira', 'Uruguay', 30, 'MID', 'CDM', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Pescara"},{"team":"Sampdoria"},{"team":"Arsenal"},{"team":"Atlético Madrid"},{"team":"Galatasaray"}]'::jsonb, '{uruguay,europe}', 81, 15000000, 22, 24, 420, false, '{"pace":75,"shooting":70,"passing":80,"dribbling":79,"defending":82,"physical":76}'::jsonb),
  ('agustin-canobbio', 'Agustín Canobbio', 'Canobbio', 'Uruguay', 28, 'FWD', 'RW', (select id from public.teams where slug = 'uruguay-nt'), '[{"team":"Fénix"},{"team":"Peñarol"},{"team":"Athletico Paranaense"},{"team":"Fluminense"}]'::jsonb, '{uruguay,continental}', 78, 9000000, 38, 41, 310, false, '{"pace":84,"shooting":72,"passing":76,"dribbling":80,"defending":63,"physical":76}'::jsonb),
  ('guillermo-varela', 'Guillermo Varela', 'G. Varela', 'Uruguay', 33, 'DEF', 'RB', (select id from public.teams where slug = 'flamengo'), '[{"team":"Peñarol"},{"team":"Manchester United"},{"team":"Eintracht"},{"team":"Dinamo Moscú"}]'::jsonb, '{uruguay,continental,europe}', 77, 3000000, 5, 18, 280, false, '{"pace":79,"shooting":55,"passing":73,"dribbling":74,"defending":76,"physical":77}'::jsonb),

  -- Europa / Mundial / Continental — Arqueros
  ('thibaut-courtois', 'Thibaut Courtois', 'Courtois', 'Bélgica', 34, 'GK', 'GK', (select id from public.teams where slug = 'real-madrid'), '[{"team":"Genk"},{"team":"Atlético Madrid"},{"team":"Chelsea"}]'::jsonb, '{europe,world}', 90, 25000000, 0, 0, 620, false, '{"pace":46,"shooting":20,"passing":75,"dribbling":40,"defending":91,"physical":86}'::jsonb),
  ('emiliano-martinez', 'Damián Emiliano Martínez', 'Dibu Martínez', 'Argentina', 34, 'GK', 'GK', (select id from public.teams where slug = 'argentina-nt'), '[{"team":"Arsenal"},{"team":"Reading"},{"team":"Aston Villa"}]'::jsonb, '{europe,continental,world}', 88, 28000000, 0, 1, 360, false, '{"pace":48,"shooting":20,"passing":77,"dribbling":42,"defending":89,"physical":87}'::jsonb),
  ('alisson-becker', 'Alisson Ramsés Becker', 'Alisson', 'Brasil', 34, 'GK', 'GK', (select id from public.teams where slug = 'liverpool-en'), '[{"team":"Internacional"},{"team":"Roma"}]'::jsonb, '{europe,continental,world}', 89, 28000000, 1, 3, 470, false, '{"pace":50,"shooting":22,"passing":85,"dribbling":48,"defending":90,"physical":84}'::jsonb),
  ('gianluigi-donnarumma', 'Gianluigi Donnarumma', 'Donnarumma', 'Italia', 27, 'GK', 'GK', (select id from public.teams where slug = 'psg'), '[{"team":"AC Milan"}]'::jsonb, '{europe,world}', 88, 40000000, 0, 0, 440, false, '{"pace":50,"shooting":18,"passing":72,"dribbling":40,"defending":89,"physical":86}'::jsonb),
  ('mike-maignan', 'Mike Maignan', 'Maignan', 'Francia', 31, 'GK', 'GK', (select id from public.teams where slug = 'ac-milan'), '[{"team":"Lille"}]'::jsonb, '{europe,world}', 87, 38000000, 0, 2, 340, false, '{"pace":52,"shooting":20,"passing":84,"dribbling":48,"defending":88,"physical":84}'::jsonb),
  ('franco-armani', 'Franco Armani', 'Armani', 'Argentina', 40, 'GK', 'GK', (select id from public.teams where slug = 'river-plate'), '[{"team":"Atlético Nacional"}]'::jsonb, '{continental}', 80, 1000000, 0, 0, 590, false, '{"pace":42,"shooting":18,"passing":65,"dribbling":36,"defending":82,"physical":79}'::jsonb),

  -- Europa / Mundial / Continental — Defensas
  ('virgil-van-dijk', 'Virgil van Dijk', 'Van Dijk', 'Países Bajos', 35, 'DEF', 'CB', (select id from public.teams where slug = 'liverpool-en'), '[{"team":"Celtic"},{"team":"Southampton"}]'::jsonb, '{europe,world}', 89, 28000000, 58, 18, 560, false, '{"pace":78,"shooting":60,"passing":72,"dribbling":72,"defending":90,"physical":87}'::jsonb),
  ('william-saliba', 'William Saliba', 'Saliba', 'Francia', 25, 'DEF', 'CB', (select id from public.teams where slug = 'arsenal'), '[{"team":"Saint-Étienne"},{"team":"Nice"},{"team":"Marseille"}]'::jsonb, '{europe,world}', 88, 80000000, 12, 5, 250, false, '{"pace":83,"shooting":44,"passing":74,"dribbling":74,"defending":89,"physical":85}'::jsonb),
  ('antonio-rudiger', 'Antonio Rüdiger', 'Rüdiger', 'Alemania', 33, 'DEF', 'CB', (select id from public.teams where slug = 'real-madrid'), '[{"team":"Stuttgart"},{"team":"Roma"},{"team":"Chelsea"}]'::jsonb, '{europe,world}', 88, 25000000, 32, 12, 510, false, '{"pace":82,"shooting":55,"passing":71,"dribbling":67,"defending":87,"physical":88}'::jsonb),
  ('dani-carvajal', 'Daniel Carvajal', 'Carvajal', 'España', 34, 'DEF', 'RB', (select id from public.teams where slug = 'real-madrid'), '[{"team":"Bayer Leverkusen"}]'::jsonb, '{europe,world}', 86, 12000000, 16, 72, 530, false, '{"pace":80,"shooting":58,"passing":80,"dribbling":80,"defending":84,"physical":81}'::jsonb),
  ('achraf-hakimi', 'Achraf Hakimi', 'Hakimi', 'Marruecos', 28, 'DEF', 'RB', (select id from public.teams where slug = 'psg'), '[{"team":"Real Madrid"},{"team":"Borussia Dortmund"},{"team":"Inter"}]'::jsonb, '{europe,world}', 86, 65000000, 42, 65, 360, false, '{"pace":94,"shooting":75,"passing":81,"dribbling":83,"defending":77,"physical":79}'::jsonb),
  ('theo-hernandez', 'Théo Hernández', 'Théo Hernández', 'Francia', 29, 'DEF', 'LB', (select id from public.teams where slug = 'ac-milan'), '[{"team":"Atlético Madrid"},{"team":"Real Madrid"},{"team":"Real Sociedad"}]'::jsonb, '{europe,world}', 86, 55000000, 40, 52, 340, false, '{"pace":95,"shooting":74,"passing":78,"dribbling":82,"defending":79,"physical":84}'::jsonb),
  ('alessandro-bastoni', 'Alessandro Bastoni', 'Bastoni', 'Italia', 27, 'DEF', 'CB', (select id from public.teams where slug = 'inter-milan'), '[{"team":"Atalanta"},{"team":"Parma"}]'::jsonb, '{europe,world}', 87, 75000000, 9, 28, 310, false, '{"pace":76,"shooting":42,"passing":82,"dribbling":75,"defending":88,"physical":83}'::jsonb),
  ('marquinhos', 'Marcos Aoás Corrêa', 'Marquinhos', 'Brasil', 32, 'DEF', 'CB', (select id from public.teams where slug = 'psg'), '[{"team":"Corinthians"},{"team":"Roma"}]'::jsonb, '{europe,continental,world}', 86, 40000000, 44, 18, 560, false, '{"pace":79,"shooting":55,"passing":76,"dribbling":74,"defending":87,"physical":82}'::jsonb),
  ('gustavo-gomez', 'Gustavo Gómez', 'Gustavo Gómez', 'Paraguay', 33, 'DEF', 'CB', (select id from public.teams where slug = 'palmeiras'), '[{"team":"Libertad"},{"team":"Lanús"},{"team":"AC Milan"}]'::jsonb, '{continental}', 81, 6000000, 48, 12, 460, false, '{"pace":70,"shooting":50,"passing":65,"dribbling":58,"defending":83,"physical":86}'::jsonb),
  ('german-pezzella', 'Germán Pezzella', 'Pezzella', 'Argentina', 35, 'DEF', 'CB', (select id from public.teams where slug = 'river-plate'), '[{"team":"Betis"},{"team":"Fiorentina"}]'::jsonb, '{continental,europe,world}', 79, 3000000, 26, 8, 430, false, '{"pace":64,"shooting":45,"passing":67,"dribbling":58,"defending":81,"physical":82}'::jsonb),
  ('paolo-maldini', 'Paolo Maldini', 'Maldini', 'Italia', 58, 'DEF', 'LB', (select id from public.teams where slug = 'ac-milan'), '[]'::jsonb, '{europe,world}', 94, 80000000, 40, 28, 1028, true, '{"pace":86,"shooting":56,"passing":77,"dribbling":76,"defending":96,"physical":85}'::jsonb),

  -- Europa / Mundial / Continental — Mediocampistas
  ('rodri', 'Rodrigo Hernández Cascante', 'Rodri', 'España', 30, 'MID', 'CDM', (select id from public.teams where slug = 'manchester-city'), '[{"team":"Villarreal"},{"team":"Atlético Madrid"}]'::jsonb, '{europe,world}', 92, 130000000, 42, 46, 440, false, '{"pace":66,"shooting":80,"passing":88,"dribbling":84,"defending":87,"physical":85}'::jsonb),
  ('jude-bellingham', 'Jude Victor Bellingham', 'Bellingham', 'Inglaterra', 23, 'MID', 'CAM', (select id from public.teams where slug = 'real-madrid'), '[{"team":"Birmingham"},{"team":"Borussia Dortmund"}]'::jsonb, '{europe,world}', 91, 180000000, 72, 48, 300, false, '{"pace":80,"shooting":86,"passing":84,"dribbling":89,"defending":78,"physical":85}'::jsonb),
  ('pedri', 'Pedro González López', 'Pedri', 'España', 24, 'MID', 'CM', (select id from public.teams where slug = 'barcelona'), '[{"team":"Las Palmas"}]'::jsonb, '{europe,world}', 88, 100000000, 28, 34, 240, false, '{"pace":78,"shooting":72,"passing":89,"dribbling":90,"defending":70,"physical":69}'::jsonb),
  ('luka-modric', 'Luka Modrić', 'Modrić', 'Croacia', 41, 'MID', 'CM', (select id from public.teams where slug = 'real-madrid'), '[{"team":"Dinamo Zagreb"},{"team":"Tottenham"}]'::jsonb, '{europe,world}', 87, 5000000, 96, 148, 920, true, '{"pace":71,"shooting":76,"passing":91,"dribbling":89,"defending":72,"physical":65}'::jsonb),
  ('kevin-de-bruyne', 'Kevin De Bruyne', 'De Bruyne', 'Bélgica', 35, 'MID', 'CAM', (select id from public.teams where slug = 'manchester-city'), '[{"team":"Genk"},{"team":"Chelsea"},{"team":"Wolfsburg"}]'::jsonb, '{europe,world}', 90, 35000000, 152, 245, 680, false, '{"pace":72,"shooting":87,"passing":95,"dribbling":87,"defending":64,"physical":76}'::jsonb),
  ('alexis-mac-allister', 'Alexis Mac Allister', 'Mac Allister', 'Argentina', 28, 'MID', 'CM', (select id from public.teams where slug = 'liverpool-en'), '[{"team":"Argentinos Juniors"},{"team":"Boca Juniors"},{"team":"Brighton"}]'::jsonb, '{europe,continental,world}', 86, 80000000, 48, 36, 330, false, '{"pace":73,"shooting":80,"passing":86,"dribbling":84,"defending":76,"physical":77}'::jsonb),
  ('declan-rice', 'Declan Rice', 'Declan Rice', 'Inglaterra', 27, 'MID', 'CDM', (select id from public.teams where slug = 'arsenal'), '[{"team":"West Ham"}]'::jsonb, '{europe,world}', 87, 110000000, 26, 30, 380, false, '{"pace":76,"shooting":70,"passing":83,"dribbling":80,"defending":86,"physical":86}'::jsonb),
  ('jamal-musiala', 'Jamal Musiala', 'Musiala', 'Alemania', 23, 'MID', 'CAM', (select id from public.teams where slug = 'bayern-munich'), '[{"team":"Chelsea"}]'::jsonb, '{europe,world}', 88, 140000000, 62, 42, 240, false, '{"pace":85,"shooting":82,"passing":83,"dribbling":92,"defending":60,"physical":69}'::jsonb),
  ('nicolo-barella', 'Nicolò Barella', 'Barella', 'Italia', 29, 'MID', 'CM', (select id from public.teams where slug = 'inter-milan'), '[{"team":"Cagliari"}]'::jsonb, '{europe,world}', 87, 80000000, 38, 66, 390, false, '{"pace":82,"shooting":77,"passing":85,"dribbling":85,"defending":80,"physical":81}'::jsonb),
  ('cole-palmer', 'Cole Jermaine Palmer', 'Cole Palmer', 'Inglaterra', 24, 'MID', 'CAM', (select id from public.teams where slug = 'chelsea'), '[{"team":"Manchester City"}]'::jsonb, '{europe,world}', 87, 120000000, 48, 30, 160, false, '{"pace":79,"shooting":85,"passing":86,"dribbling":87,"defending":52,"physical":68}'::jsonb),
  ('zinedine-zidane', 'Zinedine Zidane', 'Zidane', 'Francia', 54, 'MID', 'CAM', (select id from public.teams where slug = 'real-madrid'), '[{"team":"Cannes"},{"team":"Bordeaux"},{"team":"Juventus"}]'::jsonb, '{europe,world}', 95, 110000000, 156, 175, 790, true, '{"pace":84,"shooting":89,"passing":95,"dribbling":96,"defending":72,"physical":82}'::jsonb),
  ('diego-maradona', 'Diego Armando Maradona', 'Maradona', 'Argentina', 60, 'MID', 'CAM', (select id from public.teams where slug = 'argentina-nt'), '[{"team":"Argentinos Juniors"},{"team":"Boca Juniors"},{"team":"Barcelona"},{"team":"Napoli"},{"team":"Sevilla"}]'::jsonb, '{continental,europe,world}', 97, 150000000, 346, 210, 680, true, '{"pace":90,"shooting":93,"passing":95,"dribbling":98,"defending":44,"physical":78}'::jsonb),
  ('juan-roman-riquelme', 'Juan Román Riquelme', 'Riquelme', 'Argentina', 48, 'MID', 'CAM', (select id from public.teams where slug = 'boca-juniors'), '[{"team":"Barcelona"},{"team":"Villarreal"},{"team":"Argentinos Juniors"}]'::jsonb, '{continental,europe,world}', 90, 35000000, 174, 195, 670, true, '{"pace":68,"shooting":85,"passing":95,"dribbling":91,"defending":40,"physical":68}'::jsonb),

  -- Europa / Mundial / Continental — Delanteros
  ('lionel-messi', 'Lionel Andrés Messi', 'Lionel Messi', 'Argentina', 39, 'FWD', 'RW', (select id from public.teams where slug = 'argentina-nt'), '[{"team":"Barcelona"},{"team":"PSG"},{"team":"Inter Miami"}]'::jsonb, '{europe,continental,world}', 93, 25000000, 850, 380, 1080, true, '{"pace":80,"shooting":91,"passing":94,"dribbling":95,"defending":34,"physical":64}'::jsonb),
  ('cristiano-ronaldo', 'Cristiano Ronaldo dos Santos', 'Cristiano Ronaldo', 'Portugal', 41, 'FWD', 'ST', (select id from public.teams where slug = 'portugal-nt'), '[{"team":"Sporting CP"},{"team":"Manchester United"},{"team":"Real Madrid"},{"team":"Juventus"},{"team":"Al-Nassr"}]'::jsonb, '{europe,world}', 90, 15000000, 920, 257, 1250, true, '{"pace":81,"shooting":92,"passing":79,"dribbling":83,"defending":34,"physical":79}'::jsonb),
  ('kylian-mbappe', 'Kylian Mbappé Lottin', 'Mbappé', 'Francia', 28, 'FWD', 'ST', (select id from public.teams where slug = 'real-madrid'), '[{"team":"Monaco"},{"team":"PSG"}]'::jsonb, '{europe,world}', 92, 180000000, 350, 140, 490, false, '{"pace":97,"shooting":90,"passing":80,"dribbling":92,"defending":36,"physical":79}'::jsonb),
  ('erling-haaland', 'Erling Braut Haaland', 'Haaland', 'Noruega', 26, 'FWD', 'ST', (select id from public.teams where slug = 'manchester-city'), '[{"team":"Molde"},{"team":"Salzburg"},{"team":"Borussia Dortmund"}]'::jsonb, '{europe,world}', 92, 200000000, 275, 50, 320, false, '{"pace":89,"shooting":93,"passing":70,"dribbling":80,"defending":45,"physical":90}'::jsonb),
  ('vinicius-jr', 'Vinícius José Paixão', 'Vinícius Jr.', 'Brasil', 26, 'FWD', 'LW', (select id from public.teams where slug = 'real-madrid'), '[{"team":"Flamengo"}]'::jsonb, '{europe,continental,world}', 91, 200000000, 115, 92, 340, false, '{"pace":95,"shooting":85,"passing":82,"dribbling":92,"defending":29,"physical":69}'::jsonb),
  ('lamine-yamal', 'Lamine Yamal Nasraoui', 'Lamine Yamal', 'España', 19, 'FWD', 'RW', (select id from public.teams where slug = 'barcelona'), '[]'::jsonb, '{europe,world}', 87, 180000000, 28, 36, 115, false, '{"pace":86,"shooting":80,"passing":84,"dribbling":91,"defending":25,"physical":58}'::jsonb),
  ('lautaro-martinez', 'Lautaro Javier Martínez', 'Lautaro', 'Argentina', 29, 'FWD', 'ST', (select id from public.teams where slug = 'inter-milan'), '[{"team":"Racing Club"}]'::jsonb, '{europe,continental,world}', 89, 100000000, 195, 58, 420, false, '{"pace":82,"shooting":89,"passing":75,"dribbling":85,"defending":48,"physical":84}'::jsonb),
  ('julian-alvarez', 'Julián Álvarez', 'Julián Álvarez', 'Argentina', 26, 'FWD', 'ST', (select id from public.teams where slug = 'atletico-madrid'), '[{"team":"River Plate"},{"team":"Manchester City"}]'::jsonb, '{europe,continental,world}', 86, 80000000, 112, 46, 310, false, '{"pace":85,"shooting":85,"passing":80,"dribbling":84,"defending":56,"physical":77}'::jsonb),
  ('mohamed-salah', 'Mohamed Salah Hamed', 'Salah', 'Egipto', 34, 'FWD', 'RW', (select id from public.teams where slug = 'liverpool-en'), '[{"team":"Basel"},{"team":"Chelsea"},{"team":"Fiorentina"},{"team":"Roma"}]'::jsonb, '{europe,world}', 90, 55000000, 310, 155, 620, false, '{"pace":89,"shooting":89,"passing":82,"dribbling":88,"defending":45,"physical":76}'::jsonb),
  ('harry-kane', 'Harry Edward Kane', 'Harry Kane', 'Inglaterra', 33, 'FWD', 'ST', (select id from public.teams where slug = 'bayern-munich'), '[{"team":"Tottenham"},{"team":"Leicester"}]'::jsonb, '{europe,world}', 90, 90000000, 415, 108, 660, false, '{"pace":68,"shooting":93,"passing":84,"dribbling":82,"defending":49,"physical":83}'::jsonb),
  ('neymar-jr', 'Neymar da Silva Santos Jr.', 'Neymar', 'Brasil', 34, 'FWD', 'LW', (select id from public.teams where slug = 'brasil-nt'), '[{"team":"Santos"},{"team":"Barcelona"},{"team":"PSG"},{"team":"Al-Hilal"}]'::jsonb, '{europe,continental,world}', 87, 30000000, 440, 255, 720, true, '{"pace":84,"shooting":85,"passing":86,"dribbling":93,"defending":37,"physical":61}'::jsonb),
  ('pele', 'Edson Arantes do Nascimento', 'Pelé', 'Brasil', 82, 'FWD', 'ST', (select id from public.teams where slug = 'brasil-nt'), '[{"team":"Santos"},{"team":"New York Cosmos"}]'::jsonb, '{continental,world}', 98, 200000000, 762, 300, 825, true, '{"pace":95,"shooting":96,"passing":91,"dribbling":96,"defending":56,"physical":82}'::jsonb),
  ('ronaldo-nazario', 'Ronaldo Luís Nazário de Lima', 'Ronaldo Nazário', 'Brasil', 50, 'FWD', 'ST', (select id from public.teams where slug = 'brasil-nt'), '[{"team":"Cruzeiro"},{"team":"PSV"},{"team":"Barcelona"},{"team":"Inter"},{"team":"Real Madrid"},{"team":"AC Milan"}]'::jsonb, '{europe,continental,world}', 96, 140000000, 414, 105, 616, true, '{"pace":96,"shooting":95,"passing":80,"dribbling":96,"defending":40,"physical":82}'::jsonb)
on conflict (slug) do nothing;

-- 4. CLUB HONORS (títulos verificados clave)
insert into public.club_honors (team_id, competition_id, title_name, region, scope, titles_count, first_title_year, last_title_year)
values
  ((select id from public.teams where slug = 'penarol'), (select id from public.competitions where slug = 'campeonato-uruguayo'), 'Campeonato Uruguayo', 'uruguay', 'local', 52, 1900, 2024),
  ((select id from public.teams where slug = 'nacional'), (select id from public.competitions where slug = 'campeonato-uruguayo'), 'Campeonato Uruguayo', 'uruguay', 'local', 49, 1902, 2022),
  ((select id from public.teams where slug = 'penarol'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 5, 1960, 1987),
  ((select id from public.teams where slug = 'nacional'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 3, 1971, 1988),
  ((select id from public.teams where slug = 'nacional'), (select id from public.competitions where slug = 'world-cup'), 'Copa Intercontinental', 'world', 'world', 3, 1971, 1988),
  ((select id from public.teams where slug = 'penarol'), (select id from public.competitions where slug = 'world-cup'), 'Copa Intercontinental', 'world', 'world', 3, 1961, 1982),
  ((select id from public.teams where slug = 'defensor-sporting'), (select id from public.competitions where slug = 'campeonato-uruguayo'), 'Campeonato Uruguayo', 'uruguay', 'local', 4, 1976, 2008),
  ((select id from public.teams where slug = 'danubio'), (select id from public.competitions where slug = 'campeonato-uruguayo'), 'Campeonato Uruguayo', 'uruguay', 'local', 4, 1988, 2014),
  ((select id from public.teams where slug = 'liverpool-uy'), (select id from public.competitions where slug = 'campeonato-uruguayo'), 'Campeonato Uruguayo', 'uruguay', 'local', 1, 2023, 2023),
  ((select id from public.teams where slug = 'uruguay-nt'), (select id from public.competitions where slug = 'world-cup'), 'Copa Mundial FIFA', 'world', 'world', 2, 1930, 1950),
  ((select id from public.teams where slug = 'uruguay-nt'), (select id from public.competitions where slug = 'copa-america'), 'Copa América', 'continental', 'continental', 15, 1916, 2011),
  ((select id from public.teams where slug = 'independiente'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 7, 1964, 1984),
  ((select id from public.teams where slug = 'boca-juniors'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 6, 1977, 2007),
  ((select id from public.teams where slug = 'river-plate'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 4, 1986, 2018),
  ((select id from public.teams where slug = 'flamengo'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 3, 1981, 2022),
  ((select id from public.teams where slug = 'palmeiras'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 3, 1999, 2021),
  ((select id from public.teams where slug = 'sao-paulo'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 3, 1992, 2005),
  ((select id from public.teams where slug = 'olimpia'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 3, 1979, 2002),
  ((select id from public.teams where slug = 'atletico-nacional'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 2, 1989, 2016),
  ((select id from public.teams where slug = 'colo-colo'), (select id from public.competitions where slug = 'copa-libertadores'), 'Copa Libertadores', 'continental', 'continental', 1, 1991, 1991),
  ((select id from public.teams where slug = 'real-madrid'), (select id from public.competitions where slug = 'champions-league'), 'UEFA Champions League', 'europe', 'continental', 15, 1956, 2024),
  ((select id from public.teams where slug = 'ac-milan'), (select id from public.competitions where slug = 'champions-league'), 'UEFA Champions League', 'europe', 'continental', 7, 1963, 2007),
  ((select id from public.teams where slug = 'liverpool-en'), (select id from public.competitions where slug = 'champions-league'), 'UEFA Champions League', 'europe', 'continental', 6, 1977, 2019),
  ((select id from public.teams where slug = 'bayern-munich'), (select id from public.competitions where slug = 'champions-league'), 'UEFA Champions League', 'europe', 'continental', 6, 1974, 2020),
  ((select id from public.teams where slug = 'barcelona'), (select id from public.competitions where slug = 'champions-league'), 'UEFA Champions League', 'europe', 'continental', 5, 1992, 2015),
  ((select id from public.teams where slug = 'inter-milan'), (select id from public.competitions where slug = 'champions-league'), 'UEFA Champions League', 'europe', 'continental', 3, 1964, 2010),
  ((select id from public.teams where slug = 'juventus'), (select id from public.competitions where slug = 'champions-league'), 'UEFA Champions League', 'europe', 'continental', 2, 1985, 1996),
  ((select id from public.teams where slug = 'chelsea'), (select id from public.competitions where slug = 'champions-league'), 'UEFA Champions League', 'europe', 'continental', 2, 2012, 2021),
  ((select id from public.teams where slug = 'manchester-city'), (select id from public.competitions where slug = 'champions-league'), 'UEFA Champions League', 'europe', 'continental', 1, 2023, 2023),
  ((select id from public.teams where slug = 'brasil-nt'), (select id from public.competitions where slug = 'world-cup'), 'Copa Mundial FIFA', 'world', 'world', 5, 1958, 2002),
  ((select id from public.teams where slug = 'alemania-nt'), (select id from public.competitions where slug = 'world-cup'), 'Copa Mundial FIFA', 'world', 'world', 4, 1954, 2014),
  ((select id from public.teams where slug = 'italia-nt'), (select id from public.competitions where slug = 'world-cup'), 'Copa Mundial FIFA', 'world', 'world', 4, 1934, 2006),
  ((select id from public.teams where slug = 'argentina-nt'), (select id from public.competitions where slug = 'world-cup'), 'Copa Mundial FIFA', 'world', 'world', 3, 1978, 2022),
  ((select id from public.teams where slug = 'francia-nt'), (select id from public.competitions where slug = 'world-cup'), 'Copa Mundial FIFA', 'world', 'world', 2, 1998, 2018),
  ((select id from public.teams where slug = 'argentina-nt'), (select id from public.competitions where slug = 'copa-america'), 'Copa América', 'continental', 'continental', 16, 1921, 2024),
  ((select id from public.teams where slug = 'brasil-nt'), (select id from public.competitions where slug = 'copa-america'), 'Copa América', 'continental', 'continental', 9, 1919, 2019),
  ((select id from public.teams where slug = 'inglaterra-nt'), (select id from public.competitions where slug = 'world-cup'), 'Copa Mundial FIFA', 'world', 'world', 1, 1966, 1966),
  ((select id from public.teams where slug = 'espana-nt'), (select id from public.competitions where slug = 'world-cup'), 'Copa Mundial FIFA', 'world', 'world', 1, 2010, 2010)
on conflict (team_id, title_name) do nothing;

-- 5. FIXTURES (16 partidos realistas futuros para Penca)
insert into public.fixtures (external_id, competition_id, season, matchday, home_team_id, away_team_id, kickoff_at, status, venue, is_featured)
values
  (90001, (select id from public.competitions where slug = 'campeonato-uruguayo'), 2026, 'Fecha 8', (select id from public.teams where slug = 'nacional'), (select id from public.teams where slug = 'penarol'), now() + interval '2 days 4 hours', 'scheduled', 'Gran Parque Central', true),
  (90002, (select id from public.competitions where slug = 'campeonato-uruguayo'), 2026, 'Fecha 8', (select id from public.teams where slug = 'defensor-sporting'), (select id from public.teams where slug = 'danubio'), now() + interval '2 days 1 hour', 'scheduled', 'Estadio Luis Franzini', false),
  (90003, (select id from public.competitions where slug = 'campeonato-uruguayo'), 2026, 'Fecha 8', (select id from public.teams where slug = 'liverpool-uy'), (select id from public.teams where slug = 'wanderers'), now() + interval '1 day 22 hours', 'scheduled', 'Estadio Belvedere', false),
  (90004, (select id from public.competitions where slug = 'campeonato-uruguayo'), 2026, 'Fecha 8', (select id from public.teams where slug = 'cerro'), (select id from public.teams where slug = 'boston-river'), now() + interval '3 days 2 hours', 'scheduled', 'Estadio Luis Tróccoli', false),
  (90005, (select id from public.competitions where slug = 'copa-libertadores'), 2026, 'Fecha 4', (select id from public.teams where slug = 'penarol'), (select id from public.teams where slug = 'flamengo'), now() + interval '4 days 3 hours', 'scheduled', 'Campeón del Siglo', true),
  (90006, (select id from public.competitions where slug = 'copa-libertadores'), 2026, 'Fecha 4', (select id from public.teams where slug = 'nacional'), (select id from public.teams where slug = 'river-plate'), now() + interval '4 days 5 hours', 'scheduled', 'Gran Parque Central', true),
  (90007, (select id from public.competitions where slug = 'copa-libertadores'), 2026, 'Fecha 4', (select id from public.teams where slug = 'palmeiras'), (select id from public.teams where slug = 'boca-juniors'), now() + interval '5 days 2 hours', 'scheduled', 'Allianz Parque', true),
  (90008, (select id from public.competitions where slug = 'copa-libertadores'), 2026, 'Fecha 4', (select id from public.teams where slug = 'racing'), (select id from public.teams where slug = 'colo-colo'), now() + interval '5 days 4 hours', 'scheduled', 'El Cilindro', false),
  (90009, (select id from public.competitions where slug = 'champions-league'), 2026, 'Cuartos - Ida', (select id from public.teams where slug = 'real-madrid'), (select id from public.teams where slug = 'manchester-city'), now() + interval '3 days 6 hours', 'scheduled', 'Santiago Bernabéu', true),
  (90010, (select id from public.competitions where slug = 'champions-league'), 2026, 'Cuartos - Ida', (select id from public.teams where slug = 'barcelona'), (select id from public.teams where slug = 'psg'), now() + interval '3 days 6 hours', 'scheduled', 'Spotify Camp Nou', true),
  (90011, (select id from public.competitions where slug = 'champions-league'), 2026, 'Cuartos - Ida', (select id from public.teams where slug = 'bayern-munich'), (select id from public.teams where slug = 'arsenal'), now() + interval '4 days 6 hours', 'scheduled', 'Allianz Arena', false),
  (90012, (select id from public.competitions where slug = 'champions-league'), 2026, 'Cuartos - Ida', (select id from public.teams where slug = 'inter-milan'), (select id from public.teams where slug = 'liverpool-en'), now() + interval '4 days 6 hours', 'scheduled', 'San Siro', false),
  (90013, (select id from public.competitions where slug = 'premier-league'), 2026, 'Fecha 30', (select id from public.teams where slug = 'liverpool-en'), (select id from public.teams where slug = 'arsenal'), now() + interval '6 days 1 hour', 'scheduled', 'Anfield', true),
  (90014, (select id from public.competitions where slug = 'la-liga'), 2026, 'Fecha 29', (select id from public.teams where slug = 'atletico-madrid'), (select id from public.teams where slug = 'barcelona'), now() + interval '6 days 4 hours', 'scheduled', 'Riyadh Air Metropolitano', true),
  (90015, (select id from public.competitions where slug = 'serie-a'), 2026, 'Fecha 30', (select id from public.teams where slug = 'ac-milan'), (select id from public.teams where slug = 'juventus'), now() + interval '7 days 2 hours', 'scheduled', 'San Siro', false),
  (90016, (select id from public.competitions where slug = 'world-cup'), 2026, 'Eliminatorias', (select id from public.teams where slug = 'uruguay-nt'), (select id from public.teams where slug = 'argentina-nt'), now() + interval '8 days 4 hours', 'scheduled', 'Estadio Centenario', true)
on conflict (external_id) do nothing;

-- 6. TRIVIA QUESTIONS CURADAS (36 preguntas en las 6 secciones)
insert into public.trivia_questions (region, section, difficulty, question, options, correct_index, explanation)
values
  ('uruguay', 'uruguay', 'easy', '¿Qué estadio es la casa de Club Nacional de Football?', '["Estadio Campeón del Siglo","Gran Parque Central","Estadio Belvedere","Estadio Luis Franzini"]'::jsonb, 1, 'El Gran Parque Central fue sede del primer partido de la historia de los Mundiales en 1930.'),
  ('uruguay', 'uruguay', 'easy', '¿En qué año se inauguró el Estadio Centenario de Montevideo?', '["1924","1928","1930","1934"]'::jsonb, 2, 'Fue inaugurado el 18 de julio de 1930 durante el primer Mundial.'),
  ('uruguay', 'uruguay', 'medium', '¿Qué club uruguayo fue campeón del Campeonato Uruguayo 2023 por primera vez?', '["Defensor Sporting","Liverpool FC","Boston River","Wanderers"]'::jsonb, 1, 'Liverpool FC derrotó a Peñarol en las finales de 2023 para lograr su primer título local.'),
  ('uruguay', 'uruguay', 'medium', '¿Cuál es el club más antiguo aún activo entre Nacional, Peñarol, Danubio y Defensor?', '["Nacional","Peñarol","Defensor Sporting","Danubio"]'::jsonb, 1, 'Peñarol data de 1891 (su fecha histórica de fundación es motivo de debate clásico, seguida por Nacional en 1899).'),
  ('uruguay', 'uruguay', 'hard', '¿Quién marcó el gol de la victoria de Uruguay en el Maracanazo de 1950?', '["Juan Alberto Schiaffino","Alcides Ghiggia","Obdulio Varela","Oscar Míguez"]'::jsonb, 1, 'Alcides Ghiggia anotó el 2-1 definitivo a los 79 minutos ante Brasil.'),
  ('uruguay', 'uruguay', 'medium', '¿En qué equipo uruguayo debutó profesionalmente Edinson Cavani?', '["Nacional","Peñarol","Danubio","Defensor Sporting"]'::jsonb, 2, 'Cavani debutó en la Primera de Danubio en 2006 antes de pasar a Palermo.'),
  ('europe', 'european_clubs', 'easy', '¿Qué club ha ganado más UEFA Champions League en la historia?', '["AC Milan","Liverpool","Bayern Múnich","Real Madrid"]'::jsonb, 3, 'Real Madrid lidera el palmarés con 15 Orejonas.'),
  ('europe', 'european_clubs', 'easy', '¿Qué club italiano comparte el estadio San Siro / Giuseppe Meazza con el AC Milan?', '["Juventus","Roma","Inter de Milán","Napoli"]'::jsonb, 2, 'AC Milan e Inter comparten el histórico estadio de Milán.'),
  ('europe', 'european_clubs', 'medium', '¿Qué club ganó el triplete (Premier, FA Cup y Champions) en la temporada 2022-23?', '["Liverpool","Arsenal","Manchester City","Chelsea"]'::jsonb, 2, 'El Manchester City de Pep Guardiola completó el triplete en 2023.'),
  ('europe', 'european_clubs', 'medium', '¿Quién anotó el gol del Real Madrid en la final de Champions 2022 ante Liverpool?', '["Karim Benzema","Vinícius Jr.","Federico Valverde","Rodrygo"]'::jsonb, 1, 'Vinícius Jr. definió tras asistencia de Federico Valverde.'),
  ('europe', 'european_clubs', 'hard', '¿Cuántas Champions League ganó el AC Milan en su historia?', '["5","6","7","8"]'::jsonb, 2, 'AC Milan suma 7 títulos europeos, la última en 2007.'),
  ('europe', 'european_clubs', 'hard', '¿Qué futbolista inglés jugó en el Liverpool, Real Madrid y ganó el Balón de Oro 2001?', '["Steven Gerrard","Michael Owen","Frank Lampard","Wayne Rooney"]'::jsonb, 1, 'Michael Owen conquistó el Balón de Oro en 2001.'),
  ('continental', 'libertadores_sudamericana', 'easy', '¿Qué club argentino es el máximo ganador histórico de la Copa Libertadores?', '["Boca Juniors","River Plate","Independiente","Estudiantes"]'::jsonb, 2, 'Independiente de Avellaneda suma 7 Copas Libertadores.'),
  ('continental', 'libertadores_sudamericana', 'easy', '¿Cuántas Copas Libertadores ganó Peñarol?', '["3","4","5","6"]'::jsonb, 2, 'Peñarol conquistó 5 Libertadores (1960, 1961, 1966, 1982, 1987).'),
  ('continental', 'libertadores_sudamericana', 'medium', '¿En qué año ganó Nacional su tercera y última Copa Libertadores?', '["1980","1985","1988","1991"]'::jsonb, 2, 'Nacional venció a Newell''s Old Boys en la final de 1988.'),
  ('continental', 'libertadores_sudamericana', 'medium', '¿Qué club fue el primer campeón de la Copa Libertadores en 1960?', '["Olimpia","Nacional","Peñarol","Santos"]'::jsonb, 2, 'Peñarol derrotó a Olimpia en la edición inaugural de 1960.'),
  ('continental', 'libertadores_sudamericana', 'hard', '¿En qué estadio se jugó la revancha de la final de la Libertadores 2018 entre River y Boca?', '["Estadio Monumental","La Bombonera","Estadio Centenario","Santiago Bernabéu"]'::jsonb, 3, 'La vuelta se disputó en el Santiago Bernabéu de Madrid.'),
  ('continental', 'libertadores_sudamericana', 'medium', '¿Qué selección tiene el récord de más títulos de Copa América junto con Uruguay?', '["Brasil","Argentina","Chile","Paraguay"]'::jsonb, 1, 'Argentina ganó en 2024 su 16.ª Copa América, superando las 15 de Uruguay.'),
  ('world', 'world_cups', 'easy', '¿Qué selección ganó el primer Mundial de la historia en 1930?', '["Argentina","Brasil","Uruguay","Italia"]'::jsonb, 2, 'Uruguay venció 4-2 a Argentina en la final de Montevideo 1930.'),
  ('world', 'world_cups', 'easy', '¿Cuántos Mundiales ha ganado la selección de Brasil?', '["4","5","6","3"]'::jsonb, 1, 'Brasil es pentacampeón mundial (1958, 1962, 1970, 1994, 2002).'),
  ('world', 'world_cups', 'medium', '¿Quién ganó el Balón de Oro al mejor jugador del Mundial de Sudáfrica 2010?', '["Andrés Iniesta","Xavi Hernández","Wesley Sneijder","Diego Forlán"]'::jsonb, 3, 'Diego Forlán fue elegido el mejor jugador de Sudáfrica 2010.'),
  ('world', 'world_cups', 'medium', '¿Qué jugador ostenta el récord de más goles en la historia de los Mundiales masculinos?', '["Ronaldo Nazário","Miroslav Klose","Lionel Messi","Gerd Müller"]'::jsonb, 1, 'Miroslav Klose anotó 16 goles en 4 Copas del Mundo.'),
  ('world', 'world_cups', 'hard', '¿En qué Mundial anotó Diego Maradona la "Mano de Dios" y el "Gol del Siglo"?', '["España 1982","México 1986","Italia 1990","USA 1994"]'::jsonb, 1, 'Fue ante Inglaterra en los cuartos de final de México 1986.'),
  ('world', 'world_cups', 'easy', '¿Contra qué selección ganó Argentina la final del Mundial de Qatar 2022?', '["Croacia","Alemania","Francia","Países Bajos"]'::jsonb, 2, 'Argentina empató 3-3 y ganó por penales ante Francia.'),
  ('uruguay', 'transfers_careers', 'easy', '¿De qué club uruguayo salió Federico Valverde rumbo al Real Madrid?', '["Nacional","Peñarol","Defensor Sporting","Danubio"]'::jsonb, 1, 'Valverde se formó en Peñarol y emigró a Madrid en 2016.'),
  ('europe', 'transfers_careers', 'medium', '¿En qué orden jugó Luis Suárez en estos clubes europeos?', '["Liverpool → Ajax → Barcelona","Ajax → Liverpool → Barcelona","Barcelona → Ajax → Liverpool","Ajax → Atlético → Liverpool"]'::jsonb, 1, 'En Europa pasó de Groningen y Ajax a Liverpool, Barcelona y Atlético.'),
  ('continental', 'transfers_careers', 'medium', '¿Por qué club argentino pasó Enzo Francescoli en dos etapas exitosas?', '["Boca Juniors","Racing Club","River Plate","San Lorenzo"]'::jsonb, 2, 'El Príncipe es ídolo histórico de River Plate.'),
  ('europe', 'transfers_careers', 'easy', '¿En qué club inglés brilló Cristiano Ronaldo antes de fichar por el Real Madrid en 2009?', '["Chelsea","Liverpool","Arsenal","Manchester United"]'::jsonb, 3, 'CR7 jugó en Manchester United de 2003 a 2009.'),
  ('uruguay', 'transfers_careers', 'hard', '¿En qué club uruguayo jugó Diego Godín antes de pasar a Nacional?', '["Cerro","Fénix","Wanderers","River Plate UY"]'::jsonb, 0, 'Godín debutó en primera con el Club Atlético Cerro.'),
  ('europe', 'transfers_careers', 'medium', '¿De qué club francés llegó Kylian Mbappé al Real Madrid en 2024?', '["Monaco","Lyon","Marseille","PSG"]'::jsonb, 3, 'Tras siete temporadas en el PSG, llegó libre al Real Madrid.'),
  ('world', 'titles_records', 'easy', '¿Qué jugador ha ganado más Balones de Oro en la historia?', '["Cristiano Ronaldo","Lionel Messi","Johan Cruyff","Michel Platini"]'::jsonb, 1, 'Lionel Messi ganó 8 Balones de Oro.'),
  ('uruguay', 'titles_records', 'medium', '¿Cuántas Copas Intercontinentales ganó cada uno de los grandes de Uruguay (Nacional y Peñarol)?', '["2 cada uno","3 cada uno","4 Peñarol y 2 Nacional","3 Peñarol y 2 Nacional"]'::jsonb, 1, 'Ambos gigantes uruguayos conquistaron 3 Copas Intercontinentales.'),
  ('europe', 'titles_records', 'medium', '¿Qué entrenador ganó la Champions League con tres equipos? No, solo con dos distintos pero 5 veces en total.', '["Pep Guardiola","José Mourinho","Carlo Ancelotti","Zinedine Zidane"]'::jsonb, 2, 'Carlo Ancelotti lidera los técnicos con 5 Champions (2 con Milan y 3 con Real Madrid).'),
  ('continental', 'titles_records', 'hard', '¿Cuál es el club brasileño con más finales de Copa Libertadores disputadas hasta 2024?', '["Flamengo","Palmeiras","São Paulo","Santos"]'::jsonb, 1, 'Palmeiras disputó 6 finales (junto a São Paulo en 6 también, ambas referencias históricas).'),
  ('world', 'titles_records', 'medium', '¿Qué país ha perdido más finales de Copa del Mundo?', '["Argentina","Países Bajos","Alemania","Brasil"]'::jsonb, 2, 'Alemania perdió 4 finales (1966, 1982, 1986, 2002).'),
  ('uruguay', 'titles_records', 'easy', '¿Quién es el máximo goleador histórico de la selección uruguaya?', '["Edinson Cavani","Diego Forlán","Luis Suárez","Héctor Scarone"]'::jsonb, 2, 'Luis Suárez cerró su ciclo en la Celeste con 69 goles oficiales.')
on conflict (question) do nothing;

-- 7. APROXIMADO QUESTIONS CURADAS (30 preguntas numéricas)
insert into public.approx_questions (region, category, difficulty, question, exact_answer, unit, min_hint, max_hint, context_note)
values
  ('uruguay', 'goals', 'medium', '¿Cuántos goles oficiales anotó Luis Suárez con la selección mayor de Uruguay?', 69, 'goles', 40, 100, 'Máximo goleador histórico de la Celeste.'),
  ('uruguay', 'goals', 'medium', '¿Cuántos goles oficiales convirtió Edinson Cavani con la selección de Uruguay?', 58, 'goles', 35, 85, 'Segundo goleador histórico de Uruguay.'),
  ('uruguay', 'stadiums', 'medium', '¿Cuál es la capacidad aproximada del Gran Parque Central?', 34000, 'espectadores', 20000, 50000, 'Estadio de Club Nacional en La Blanqueada.'),
  ('uruguay', 'stadiums', 'medium', '¿Cuál es la capacidad aproximada del Estadio Campeón del Siglo?', 40700, 'espectadores', 25000, 60000, 'Estadio de Peñarol inaugurado en 2016.'),
  ('uruguay', 'stadiums', 'easy', '¿Cuál es la capacidad actual aproximada del Estadio Centenario?', 60235, 'espectadores', 40000, 80000, 'Monumento Histórico del Fútbol Mundial.'),
  ('uruguay', 'years', 'easy', '¿En qué año ganó Nacional su última Copa Libertadores?', 1988, 'año', 1970, 2010, 'Final disputada ante Newell''s Old Boys.'),
  ('uruguay', 'years', 'easy', '¿En qué año ganó Peñarol su última Copa Libertadores?', 1987, 'año', 1970, 2010, 'Gol agónico de Diego Aguirre ante América de Cali.'),
  ('uruguay', 'years', 'easy', '¿En qué año se fundó Club Nacional de Football?', 1899, 'año', 1880, 1920, 'Fundado el 14 de mayo de 1899.'),
  ('uruguay', 'titles', 'medium', '¿Cuántos Campeonatos Uruguayos ganó Peñarol (hasta 2024)?', 52, 'títulos', 35, 65, 'Conteo histórico oficial en AUF.'),
  ('uruguay', 'titles', 'medium', '¿Cuántos Campeonatos Uruguayos ganó Nacional (hasta 2024)?', 49, 'títulos', 35, 65, 'Conteo histórico oficial en AUF.'),
  ('world', 'goals', 'medium', '¿Cuántos goles oficiales anotó Lionel Messi en su paso por el FC Barcelona?', 672, 'goles', 450, 850, 'En 778 partidos oficiales con el Barça.'),
  ('world', 'appearances', 'hard', '¿Cuántos partidos oficiales disputó Lionel Messi en el FC Barcelona?', 778, 'partidos', 550, 950, 'Récord histórico del club catalán.'),
  ('world', 'goals', 'medium', '¿Cuántos goles oficiales hizo Cristiano Ronaldo en el Real Madrid?', 450, 'goles', 300, 600, 'En solo 438 partidos oficiales.'),
  ('europe', 'transfers', 'medium', '¿Cuántos millones de euros pagó el PSG por Neymar en 2017?', 222, 'M €', 120, 300, 'El fichaje más caro de la historia del fútbol.'),
  ('europe', 'transfers', 'medium', '¿Cuántos millones de euros fijos pagó el Real Madrid por Jude Bellingham?', 103, 'M €', 60, 180, 'Sin incluir variables adicionales.'),
  ('europe', 'stadiums', 'medium', '¿Cuál es la capacidad aproximada del Santiago Bernabéu tras su reforma?', 78297, 'espectadores', 60000, 100000, 'Casa del Real Madrid CF.'),
  ('europe', 'stadiums', 'medium', '¿Cuál es la capacidad de Anfield (Liverpool FC)?', 61276, 'espectadores', 40000, 80000, 'Incluye la ampliación de Anfield Road Stand.'),
  ('europe', 'titles', 'easy', '¿Cuántas UEFA Champions League ha ganado el Real Madrid?', 15, 'títulos', 8, 20, 'Incluye la era Copa de Europa.'),
  ('europe', 'years', 'medium', '¿En qué año ganó el FC Barcelona su primera Champions League (Copa de Europa)?', 1992, 'año', 1975, 2010, 'Final en Wembley con gol de Ronald Koeman.'),
  ('continental', 'stadiums', 'medium', '¿Cuál es la capacidad actual del Estadio Monumental de River Plate?', 84567, 'espectadores', 60000, 100000, 'El estadio con mayor capacidad de Sudamérica.'),
  ('continental', 'stadiums', 'medium', '¿Cuál es la capacidad aproximada de La Bombonera?', 54000, 'espectadores', 40000, 75000, 'Estadio Alberto J. Armando en Buenos Aires.'),
  ('continental', 'stadiums', 'medium', '¿Cuál es la capacidad actual del Estadio Maracaná?', 78838, 'espectadores', 55000, 110000, 'Remodelado para el Mundial de Brasil 2014.'),
  ('continental', 'years', 'easy', '¿En qué año ganó Uruguay su última Copa América?', 2011, 'año', 1990, 2024, 'En Argentina, venciendo 3-0 a Paraguay en la final.'),
  ('continental', 'titles', 'medium', '¿Cuántas Copas Libertadores ganó Independiente?', 7, 'títulos', 3, 10, 'Rey de Copas del fútbol sudamericano.'),
  ('continental', 'years', 'medium', '¿En qué año se disputó la primera edición de la Copa Libertadores?', 1960, 'año', 1950, 1975, 'Peñarol fue el primer campeón.'),
  ('world', 'years', 'easy', '¿En qué año ganó Uruguay el recordado Maracanazo?', 1950, 'año', 1930, 1970, 'Final en el Maracaná ante casi 200.000 personas.'),
  ('world', 'goals', 'medium', '¿Cuántos goles marcó Miroslav Klose en Mundiales (récord)?', 16, 'goles', 10, 24, 'Superó los 15 de Ronaldo Nazário en 2014.'),
  ('world', 'years', 'easy', '¿En qué año se disputó el Mundial de Sudáfrica?', 2010, 'año', 1998, 2022, 'Uruguay terminó 4.° y Forlán fue Balón de Oro.'),
  ('world', 'appearances', 'hard', '¿Cuántas selecciones participarán en el Mundial FIFA 2026?', 48, 'selecciones', 32, 64, 'Ampliación histórica respecto a las 32 anteriores.'),
  ('world', 'titles', 'easy', '¿Cuántos Balones de Oro ganó Lionel Messi?', 8, 'premios', 4, 10, 'Récord absoluto en el fútbol mundial.')
on conflict (question) do nothing;

-- 8. IMPOSTOR WORDS (70 palabras en 5 categorías)
insert into public.impostor_words (category, region, word, vague_hint, difficulty)
values
  -- Jugadores Uruguayos (16)
  ('uruguayan_players', 'uruguay', 'Luis Suárez', 'Delantero con pasado en Liverpool y Barça', 'easy'),
  ('uruguayan_players', 'uruguay', 'Federico Valverde', 'Mediocampista todoterreno en Europa', 'easy'),
  ('uruguayan_players', 'uruguay', 'Edinson Cavani', 'Goleador de pelo largo', 'easy'),
  ('uruguayan_players', 'uruguay', 'Darwin Núñez', '9 rápido formado en Peñarol', 'easy'),
  ('uruguayan_players', 'uruguay', 'Diego Forlán', 'Balón de Oro mundialista', 'easy'),
  ('uruguayan_players', 'uruguay', 'Enzo Francescoli', 'Ídolo uruguayo en River Plate', 'medium'),
  ('uruguayan_players', 'uruguay', 'Álvaro Recoba', 'Zurda mágica de Nacional', 'medium'),
  ('uruguayan_players', 'uruguay', 'Diego Godín', 'Zaguero capitán histórico', 'easy'),
  ('uruguayan_players', 'uruguay', 'Ronald Araújo', 'Defensor central en España', 'easy'),
  ('uruguayan_players', 'uruguay', 'Giorgian De Arrascaeta', '10 uruguayo que brilla en Brasil', 'medium'),
  ('uruguayan_players', 'uruguay', 'Sergio Rochet', 'Arquero de la Celeste', 'medium'),
  ('uruguayan_players', 'uruguay', 'Manuel Ugarte', 'Volante de marca', 'medium'),
  ('uruguayan_players', 'uruguay', 'Rubén Sosa', 'Veloz delantero campeón de América', 'hard'),
  ('uruguayan_players', 'uruguay', 'Sebastián Abreu', 'Delantero trotamundos', 'medium'),
  ('uruguayan_players', 'uruguay', 'Fernando Muslera', 'Arquero récord de presencias', 'easy'),
  ('uruguayan_players', 'uruguay', 'Antonio Pacheco', 'Ídolo histórico aurinegro', 'hard'),

  -- Estrellas Mundiales (16)
  ('world_stars', 'world', 'Lionel Messi', 'Zurdo múltiple Balón de Oro', 'easy'),
  ('world_stars', 'world', 'Cristiano Ronaldo', 'Goleador histórico portugués', 'easy'),
  ('world_stars', 'world', 'Kylian Mbappé', 'Velocidad pura en ataque', 'easy'),
  ('world_stars', 'world', 'Erling Haaland', 'Androide noruego del área', 'easy'),
  ('world_stars', 'world', 'Vinícius Jr.', 'Extremo brasileño desequilibrante', 'easy'),
  ('world_stars', 'world', 'Jude Bellingham', 'Mediocampista inglés con llegada', 'easy'),
  ('world_stars', 'world', 'Lamine Yamal', 'Joya adolescente española', 'easy'),
  ('world_stars', 'world', 'Neymar', 'Talento brasileño de gambeta', 'easy'),
  ('world_stars', 'world', 'Kevin De Bruyne', 'Especialista en asistencias', 'medium'),
  ('world_stars', 'world', 'Luka Modrić', 'Cerebro croata veterano', 'medium'),
  ('world_stars', 'world', 'Dibu Martínez', 'Arquero especialista en penales', 'easy'),
  ('world_stars', 'world', 'Mohamed Salah', 'Extremo goleador africano', 'medium'),
  ('world_stars', 'world', 'Robert Lewandowski', '9 polaco letal', 'medium'),
  ('world_stars', 'world', 'Ronaldinho', 'Sonrisa y magia en el Barça', 'easy'),
  ('world_stars', 'world', 'Zinedine Zidane', 'Elegancia francesa campeona del mundo', 'medium'),
  ('world_stars', 'world', 'Diego Maradona', 'Eterno 10 campeón en 1986', 'easy'),

  -- Clubes (14)
  ('clubs', 'uruguay', 'Nacional', 'Gigante uruguayo tricolor', 'easy'),
  ('clubs', 'uruguay', 'Peñarol', 'Gigante uruguayo aurinegro', 'easy'),
  ('clubs', 'uruguay', 'Defensor Sporting', 'Club violeta de Montevideo', 'medium'),
  ('clubs', 'uruguay', 'Danubio', 'Cantera histórica en blanco y negro', 'medium'),
  ('clubs', 'continental', 'Boca Juniors', 'Club de la Ribera en Buenos Aires', 'easy'),
  ('clubs', 'continental', 'River Plate', 'Banda roja argentina', 'easy'),
  ('clubs', 'continental', 'Flamengo', 'El club más popular de Brasil', 'easy'),
  ('clubs', 'continental', 'Palmeiras', 'Verdão de São Paulo', 'medium'),
  ('clubs', 'europe', 'Real Madrid', 'Rey de Europa en blanco', 'easy'),
  ('clubs', 'europe', 'FC Barcelona', 'Club blaugrana catalán', 'easy'),
  ('clubs', 'europe', 'Manchester City', 'Club celeste inglés', 'easy'),
  ('clubs', 'europe', 'Liverpool', 'Reds de Anfield', 'easy'),
  ('clubs', 'europe', 'AC Milan', 'Rossonero multicampeón de Europa', 'medium'),
  ('clubs', 'europe', 'Bayern Múnich', 'Dominador alemán', 'medium'),

  -- DTs / Leyendas (12)
  ('managers_legends', 'uruguay', 'Óscar Tabárez', 'El Maestro de la Celeste', 'easy'),
  ('managers_legends', 'uruguay', 'Marcelo Bielsa', 'Técnico intenso y obsesivo', 'easy'),
  ('managers_legends', 'europe', 'Pep Guardiola', 'Guru del juego de posición', 'easy'),
  ('managers_legends', 'europe', 'Carlo Ancelotti', 'Récord de Champions como DT', 'easy'),
  ('managers_legends', 'europe', 'José Mourinho', 'The Special One', 'easy'),
  ('managers_legends', 'europe', 'Jürgen Klopp', 'Fútbol rock and roll', 'medium'),
  ('managers_legends', 'continental', 'Marcelo Gallardo', 'Muñeco multicampeón', 'medium'),
  ('managers_legends', 'continental', 'Carlos Bianchi', 'Virrey de la Libertadores', 'medium'),
  ('managers_legends', 'world', 'Lionel Scaloni', 'DT campeón del mundo en Qatar', 'easy'),
  ('managers_legends', 'world', 'Johan Cruyff', 'Revolucionó el fútbol total', 'hard'),
  ('managers_legends', 'world', 'Pelé', 'O Rei tricampeón mundial', 'easy'),
  ('managers_legends', 'uruguay', 'Obdulio Varela', 'El Negro Jefe de 1950', 'medium'),

  -- Estadios (12)
  ('stadiums', 'uruguay', 'Estadio Centenario', 'Catedral del fútbol en Montevideo', 'easy'),
  ('stadiums', 'uruguay', 'Gran Parque Central', 'Sede del primer partido mundialista', 'easy'),
  ('stadiums', 'uruguay', 'Campeón del Siglo', 'Estadio moderno en la ruta 102', 'easy'),
  ('stadiums', 'continental', 'La Bombonera', 'Estadio icónico que late', 'easy'),
  ('stadiums', 'continental', 'Estadio Monumental', 'Coloso de Núñez', 'easy'),
  ('stadiums', 'continental', 'Maracaná', 'Templo del fútbol en Río', 'easy'),
  ('stadiums', 'europe', 'Santiago Bernabéu', 'Templo blanco en Madrid', 'easy'),
  ('stadiums', 'europe', 'Camp Nou', 'Estadio gigante en Barcelona', 'easy'),
  ('stadiums', 'europe', 'Anfield', 'Nunca caminarás solo', 'easy'),
  ('stadiums', 'europe', 'San Siro', 'Compartido en Milán', 'medium'),
  ('stadiums', 'europe', 'Wembley', 'Catedral del fútbol inglés', 'medium'),
  ('stadiums', 'europe', 'Allianz Arena', 'Estadio iluminado en Alemania', 'medium')
on conflict (category, word) do nothing;
