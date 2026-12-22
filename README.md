# Squad Futbolera

Plataforma **Web + PWA Mobile-First** de juegos futboleros multijugador para jugar con amigos. Estética *Night Stadium / Broadcast Moderno*.

## Los 5 Modos de Juego
1. **El Impostor Futbolero** (Presencial 1 cel / cada cel + Online por Chat) — *Fase 2*
2. **Aproximado Futbolero** (Rápida en vivo + Desafío Diario) — *Fase 2*
3. **Conquista Futbolera** (Mapa SVG interactivo + Duelos de Trivia por secciones) — *Fase 3*
4. **Subasta Ciega de 11 Ideal + Copa Relámpago** — *Fase 3*
5. **Penca / Prode con Cartas de Sabotaje** — *Fase 4*

## Ejecutar en Modo Demo Local (sin API keys)
La app funciona al instante sin configurar Supabase ni API-Football gracias al store local (`localStorage`) y al seed espejado en TypeScript:

```bash
npm install
npm run dev
```

Abrí `http://localhost:3000`. Podés crear salas nuevas o entrar directo a la sala **`DEMO`** y sumar amigos ficticios con **`+ Amigo demo`**.

## Conectar Supabase Real
1. Copiá `.env.example` a `.env.local` y completá `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`.
2. Ejecutá `supabase/schema.sql` en el SQL Editor de tu proyecto Supabase (incluye RLS endurecido, esquema `private`, `game_round_secrets` separado y Realtime).
3. Ejecutá `supabase/seed.sql` (idempotente) para cargar competiciones, clubes, jugadores, palmarés, partidos y bancos curados.

## Scripts útiles
- `npm run dev` — Servidor de desarrollo
- `npm run typecheck` — Verificación TypeScript (`tsc --noEmit`)
- `npm run lint` — ESLint
- `npm run build` — Build de producción + generación de `public/sw.js` (Serwist PWA)
- `npm run generate:icons` — Regenerar iconos PWA en `public/icons/`
