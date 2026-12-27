![KODEND, AI Software Factory](brand/logo.png)

# KODEND

**Ton code. Ton cap. Aucun maître à bord.**

Une usine à logiciels pour [Claude Code](https://claude.com/claude-code) : tu donnes une idée, elle passe par huit stations, jusqu'au site en ligne. Et si ta machine tombe, une ligne remet tout en place.

Libre marché, propriété, échange volontaire : [le code de KODEND](MANIFESTO.md).

*In English: a software factory for Claude Code. A starter site, 65 skills, and one command to back up and restore your whole Claude set-up in your own private GitHub repository. The tool speaks French.*

## Monter à bord

Sur Ubuntu, Debian ou le Linux d'un Chromebook. Choisis une des deux lignes, le résultat est le même.

Avec npm, si Node est déjà là :

```bash
npx github:herbyrichardsincorporation-cmd/kodend
```

Sans rien avant, sur une machine vide :

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/herbyrichardsincorporation-cmd/kodend/main/install.sh)
```

Cela installe les outils de base (git, gh, openssl, Node 22), Claude Code, la commande `kodend` et ses deux compétences. KODEND s'installe dans `~/kodend`. Tes réglages Claude ne sont pas touchés. [Lis le script](install.sh) avant de le lancer.

## Premier départ

```bash
kodend new "Mon Café"   # le site de départ, à ton nom
cd ~/mon-cafe
claude                  # puis : /kodend Mon Café
```

## À la barre

| Commande | Ce qu'elle fait |
|---|---|
| `/kodend Mon idée` (dans Claude) | l'usine : idée, plan, design, construction, contrôle, essai, lancement, mémoire |
| `/misyon Mon projet` (dans Claude) | la mission d'un projet, d'une démarche ou d'une méthode |
| `kodend new "Nom"` | crée un projet à partir du site de départ |
| `kodend add dossier` | retient un projet qui existe déjà |
| `kodend skills` | montre les 63 compétences d'autres auteurs, par paquet |
| `kodend skills add design` | installe un paquet (`design`, `video`, `docs`, `all`) ou une seule compétence |
| `kodend save` | sauvegarde tes compétences et tes règles dans **ton** dépôt privé `coffre` |
| `kodend vault save` | enferme les clés de tes projets sous ton mot de passe |
| `kodend doctor` | montre ce qui n'est pas encore à l'abri |
| `kodend update` | prend la dernière version de KODEND |

## Lever l'ancre

Nouvelle machine ? La même ligne avec `restore` remet tes compétences, tes règles et tes projets :

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/herbyrichardsincorporation-cmd/kodend/main/install.sh) restore
```

ou `npx github:herbyrichardsincorporation-cmd/kodend restore`.

Puis `kodend vault open` pour les clés.

## Dans la cale

- [`template/`](template) : le site de départ. Comptes, administration, messages, actualités, connexion Google. TanStack Start, React 19, Tailwind v4, Convex, Better Auth, Cloudflare Workers.
- [`skills/`](skills) : les deux compétences de la maison, `kodend` et `misyon`.
- [`vendor/`](vendor) : 63 compétences d'autres auteurs, pour le design, la vidéo et la documentation, [avec leur nom et leur licence](vendor/README.md).
- [`bin/kodend`](bin/kodend) : la commande.

## Ce qui reste chez toi

`kodend save` refuse d'envoyer quoi que ce soit s'il trouve une clé secrète dans les fichiers, ou si le dépôt n'est pas privé. Le mot de passe des clés n'est gardé nulle part : perdu, il ne se retrouve pas.

## Le cap

KODEND est jeune et s'améliore projet après projet : voir [le journal de bord](CHANGELOG.md). Une idée, un problème ? [Ouvre un sujet](https://github.com/herbyrichardsincorporation-cmd/kodend/issues).

## Droits

© 2026 Herby Xavier. L'outil, le site de départ et les compétences `/kodend` et `/misyon` sont sous [licence MIT](LICENSE) : utilise-les, change-les, vends ce que tu en fais. Garde seulement la mention de l'auteur dans les copies.

Ce que cette licence ne couvre pas :

- le nom KODEND, le logo (`brand/`) et le [manifeste](MANIFESTO.md), qui restent à leur auteur ;
- le dossier `vendor/`, qui appartient à ses auteurs, sous [leurs licences](vendor/README.md) ;
- les polices du site de départ, sous [licence SIL Open Font](template/public/fonts/OFL.txt).
