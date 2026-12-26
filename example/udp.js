// UDP is forwarded only from addresses that opened https://<number>.<domain> first,
// so a reply cannot be aimed at a spoofed sender.
// The stream side cannot read the dictionary of the http side, so it asks over localhost.
function remember(r) {
  ngx.shared.udp_allow.set(r.headersIn["X-Real-IP"] + "-" + r.variables.peer, "1");

  return "";
}

function allowed(r) {
  r.return(ngx.shared.udp_allow.has(r.args.key) ? 204 : 403);
}

// A failed request throws, which ends the session without forwarding anything.
async function access(s) {
  var key = s.remoteAddress + "-" + s.variables.port_peer;
  var reply = await ngx.fetch("http://127.0.0.1:8002/udp-allowed?key=" + key);

  reply.status === 204 ? s.allow() : s.deny();
}

export default { remember, allowed, access };
