function readVarint(data, p) {
  var n = 0;

  for (var shift = 0; ; shift += 7) {
    var b = data[p.pos++];
    n |= (b & 0x7f) << shift;

    if (!(b & 0x80)) {
      return n;
    }
  }
}

// Read only the server address from the handshake. The stream itself is passed through untouched.
function parseHost(data) {
  var p = { pos: 0 };

  readVarint(data, p); // packet length
  readVarint(data, p); // packet id
  readVarint(data, p); // protocol version

  var len = readVarint(data, p);

  return data
    .slice(p.pos, p.pos + len)
    .toString()
    .split("\0")[0];
}

function preread(s) {
  s.on("upstream", function (data) {
    if (!data.length) {
      return;
    }

    s.variables.mc_host = parseHost(data);

    s.done();
  });
}

export default {
  preread: preread
};
