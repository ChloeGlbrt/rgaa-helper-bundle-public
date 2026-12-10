// Relais macOS : rend joignables depuis le conteneur les serveurs qui n'écoutent qu'en IPv6 (::1).
//
// Docker Desktop (et Podman) joignent cet ordinateur sur 127.0.0.1. Or, sous macOS, beaucoup de serveurs de
// développement (Angular, Vite...) n'écoutent que sur ::1 quand on les lance sans option : le conteneur ne les
// trouve pas. Ce relais repère ces serveurs (avec lsof, fourni avec macOS) et ouvre pour chacun le même port
// sur 127.0.0.1, en renvoyant tout vers ::1.
//
// Il ne touche jamais à un port déjà ouvert sur 127.0.0.1 (ou sur toutes les adresses), et rend le port dès que
// le serveur s'arrête. Il s'arrête tout seul quand le tableau de bord RGAA Helper ne répond plus.
// Lancé par start.sh ; journal dans host-relay.log.

import { execFile } from "node:child_process";
import net from "node:net";

const SCAN_EVERY_MS = 2_000;
const DASHBOARD_PORT = 38080;
// Arrêt quand le tableau de bord ne répond plus depuis ce délai (ou n'a jamais répondu au bout de 15 minutes).
const DASHBOARD_GONE_MS = 60_000;
const DASHBOARD_FIRST_WAIT_MS = 15 * 60_000;

/** Ports relayés : numéro -> serveur net ouvert sur 127.0.0.1. */
const relays = new Map();
const startedAt = Date.now();
let dashboardSeenAt = 0;

function log(message) {
  console.log(`${new Date().toISOString()} ${message}`);
}

/** Liste des ports en écoute de cet utilisateur : { port, v4: joignable en IPv4, v6only: uniquement sur ::1 }. */
function listeningPorts() {
  return new Promise((resolve) => {
    execFile("lsof", ["-nP", "-iTCP", "-sTCP:LISTEN", "-F", "ptn"], (error, stdout) => {
      // lsof renvoie un code d'erreur quand rien n'écoute : on lit quand même la sortie.
      const ports = new Map();
      let pid = 0;
      let type = "";
      for (const line of (stdout || "").split("\n")) {
        const field = line[0];
        const value = line.slice(1);
        if (field === "p") {
          pid = Number(value);
        } else if (field === "t") {
          type = value;
        } else if (field === "n" && pid !== process.pid) {
          const match = value.match(/^(.*):(\d+)$/);
          if (!match) continue;
          const [, host, portText] = match;
          const port = Number(portText);
          const entry = ports.get(port) || { v4: false, loopback6: false };
          if (host === "[::1]") {
            entry.loopback6 = true;
          } else if (type === "IPv4" || host === "*" || host.startsWith("127.")) {
            // 127.x, *:port en IPv4 ou en IPv6 « double pile » : déjà joignable sur 127.0.0.1.
            entry.v4 = true;
          }
          ports.set(port, entry);
        }
      }
      resolve(ports);
    });
  });
}

function openRelay(port) {
  const server = net.createServer((client) => {
    const upstream = net.connect({ host: "::1", port });
    client.pipe(upstream);
    upstream.pipe(client);
    const close = () => {
      client.destroy();
      upstream.destroy();
    };
    client.on("error", close);
    upstream.on("error", close);
    client.on("close", close);
    upstream.on("close", close);
  });
  server.on("error", (error) => {
    // Port pris entre-temps (par exemple le serveur relancé sur 127.0.0.1) : on le laisse.
    relays.delete(port);
    log(`port ${port} non relayé : ${error.code || error.message}`);
  });
  server.listen({ host: "127.0.0.1", port }, () => log(`port ${port} : 127.0.0.1 -> [::1]`));
  relays.set(port, server);
}

function closeRelay(port) {
  const server = relays.get(port);
  relays.delete(port);
  if (server) {
    server.close();
    log(`port ${port} rendu (serveur arrêté ou désormais joignable en IPv4)`);
  }
}

function dashboardAnswers() {
  return new Promise((resolve) => {
    const socket = net.connect({ host: "127.0.0.1", port: DASHBOARD_PORT });
    socket.setTimeout(2_000);
    socket.on("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.on("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.on("error", () => resolve(false));
  });
}

async function scan() {
  const now = Date.now();
  if (await dashboardAnswers()) {
    dashboardSeenAt = now;
  } else if (dashboardSeenAt ? now - dashboardSeenAt > DASHBOARD_GONE_MS : now - startedAt > DASHBOARD_FIRST_WAIT_MS) {
    log("tableau de bord arrêté : fin du relais");
    process.exit(0);
  }

  const ports = await listeningPorts();
  for (const [port, entry] of ports) {
    if (entry.loopback6 && !entry.v4 && !relays.has(port) && port !== DASHBOARD_PORT) {
      openRelay(port);
    }
  }
  for (const port of [...relays.keys()]) {
    const entry = ports.get(port);
    if (!entry || !entry.loopback6 || entry.v4) {
      closeRelay(port);
    }
  }
}

process.on("SIGTERM", () => process.exit(0));
process.on("SIGINT", () => process.exit(0));
log("relais démarré");
await scan();
setInterval(() => scan().catch((error) => log(`erreur : ${error.message}`)), SCAN_EVERY_MS);
