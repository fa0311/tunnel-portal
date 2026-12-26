// UDP is let through only from addresses that opened https://<number>.<domain> first.
// A reply to a spoofed sender would otherwise go to whoever was spoofed.
// The stream side cannot read the dictionary of the http side, so it asks over localhost.
function key(address, peer) {
  return address + " " + peer;
}

function remember(r) {
  var address = r.headersIn["X-Real-IP"];

  if (address && r.variables.peer) {
    ngx.shared.udp_allow.set(key(address, r.variables.peer), "1");
  }

  return "";
}

function allowed(r) {
  r.return(ngx.shared.udp_allow.has(key(r.args.address, r.args.peer)) ? 204 : 403);
}

async function access(s) {
  try {
    var query = "address=" + s.remoteAddress + "&peer=" + s.variables.port_peer;
    var reply = await ngx.fetch("http://127.0.0.1:8002/udp-allowed?" + query);

    if (reply.status === 204) {
      s.allow();
      return;
    }
  } catch (e) {
    s.error("udp allow check failed: " + e);
  }

  s.deny();
}

export default { remember, allowed, access };
