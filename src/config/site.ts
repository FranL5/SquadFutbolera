export const siteConfig = {
  name: "Squad Futbolera",
  shortName: "SquadFut",
  tagline: "Juegos futboleros multijugador para la banda",
  description:
    "La plataforma nocturna mobile-first para jugar con amigos: Subasta Ciega de 11 Ideal, Penca con Cartas de Sabotaje, El Impostor, Conquista Futbolera y Aproximado.",
  themeColor: "#090D16",
  locale: "es-UY",
  navItems: [
    { href: "/", label: "Hub", key: "hub" },
    { href: "/rooms", label: "Salas", key: "rooms" },
    { href: "/daily", label: "Diario", key: "daily" },
    { href: "/leaderboard", label: "Ranking", key: "leaderboard" },
    { href: "/profile", label: "Perfil", key: "profile" },
  ],
} as const;
