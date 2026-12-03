// Loaded with `node --import` into the HyperFrames process when rendering without Docker.
// It blocks the network for the render without changing HyperFrames:
//  - Chromium: every browser it starts gets flags that send all traffic to a dead proxy and
//    make every host name unresolvable, except the local server that serves the project;
//  - Node: sockets to anything but this machine are refused (fetch, http, ws).
// Each blocked attempt is reported on stderr with the DERUSHLY_BLOCKED marker.
import childProcess from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import net from "node:net";
import { basename } from "node:path";
const BROWSER_FLAGS = [
    // Loopback stays direct (Chromium never proxies localhost); everything else hits a closed port.
    "--proxy-server=http://127.0.0.1:9",
    "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1",
    "--disable-background-networking",
    "--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
    "--webrtc-ip-handling-policy=disable_non_proxied_udp",
];
const isBrowser = (cmd) => typeof cmd === "string" && /(chrome|chromium|headless[_-]shell)(\.exe)?$/i.test(basename(cmd));
const report = (what) => process.stderr.write(`DERUSHLY_BLOCKED ${what}\n`);
function withFlags(original) {
    return function (cmd, args, ...rest) {
        if (isBrowser(cmd)) {
            const list = Array.isArray(args) ? args : [];
            const extra = BROWSER_FLAGS.filter((f) => !list.some((a) => String(a).split("=")[0] === f.split("=")[0]));
            if (process.env.DERUSHLY_NETGUARD_DEBUG)
                process.stderr.write(`DERUSHLY_NETGUARD browser ${basename(String(cmd))} +${extra.length} flags\n`);
            return original.call(this, cmd, [...list, ...extra], ...(Array.isArray(args) ? rest : [args, ...rest]));
        }
        return original.call(this, cmd, args, ...rest);
    };
}
const cp = childProcess;
for (const name of ["spawn", "spawnSync", "execFile", "execFileSync"])
    cp[name] = withFlags(cp[name]);
const LOOPBACK = /^(localhost|127(\.\d{1,3}){3}|::1|::ffff:127(\.\d{1,3}){3}|0\.0\.0\.0)$/i;
const originalConnect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
    const first = args[0];
    const opts = Array.isArray(first) ? first[0] : first;
    let host;
    let path;
    if (opts && typeof opts === "object") {
        host = opts.host;
        path = opts.path;
    }
    else if (typeof first === "string" && !/^\d+$/.test(first)) {
        path = first;
    }
    else {
        host = typeof args[1] === "string" ? args[1] : undefined;
    }
    if (!path && host && !LOOPBACK.test(host.replace(/^\[|\]$/g, ""))) {
        report(`node ${host}`);
        process.nextTick(() => this.destroy(Object.assign(new Error(`network blocked by derushly (render without network): ${host}`), { code: "ENETUNREACH" })));
        return this;
    }
    return originalConnect.apply(this, args);
};
syncBuiltinESMExports();
//# sourceMappingURL=netguard.js.map