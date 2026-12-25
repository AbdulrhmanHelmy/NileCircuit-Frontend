import net from "node:net";
import { createServer } from "node:http";
if (process.env.NODE_ENV === "production" || process.env.NC_LAB !== "1")
  throw Error("Local lab only");
const codes = new Map();
net
  .createServer((socket) => {
    socket.setTimeout(60000, () => socket.destroy());
    socket.on("error", () => socket.destroy());
    let queue = "",
      body = "",
      reading = false;
    const send = (line) => socket.write(line + "\r\n");
    send("220 localhost");
    socket.on("data", (data) => {
      queue += data;
      while (queue.includes("\n")) {
        const next = queue.indexOf("\n");
        const line = queue.slice(0, next).trim();
        queue = queue.slice(next + 1);
        if (reading && line !== ".") {
          body += line + "\n";
          continue;
        }
        if (reading) {
          reading = false;
          const recipient = body.match(
            /To:.*?([\w.+-]+@example\.invalid)/i,
          )?.[1];
          const challenge = body.match(/(?:^|\n)([\w-]{43})(?:\n|$)/)?.[1];
          if (recipient && challenge) {
            codes.set(recipient, challenge);
            setTimeout(
              () => {
                if (codes.get(recipient) === challenge) codes.delete(recipient);
              },
              15 * 60 * 1000,
            ).unref();
          }
          body = "";
        }
        if (line === "DATA") {
          reading = true;
          send("354 continue");
        } else if (line === "QUIT") socket.end("221 bye\r\n");
        else send("250 localhost");
      }
    });
  })
  .listen(2529, "127.0.0.1");
createServer((req, res) => {
  if (req.headers.origin || req.method !== "GET") {
    res.writeHead(403).end();
    return;
  }
  const address = req.url?.slice(1);
  res.setHeader("Cache-Control", "no-store");
  res.end(codes.get(address) || "");
  codes.delete(address);
}).listen(2530, "127.0.0.1");
