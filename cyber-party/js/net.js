// Peer-to-peer networking with PeerJS. The party host's browser runs the game;
// everyone else connects straight to it. PeerJS's free public server is only
// used to introduce the browsers to each other.
(function () {
  const PREFIX = 'cyberparty-v1-';
  const QUICK_SLOTS = 8;
  const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ';

  function peerOptions() {
    // For local testing: ?peerhost=localhost&peerport=9000 uses your own PeerServer.
    const q = new URLSearchParams(location.search);
    const opts = { debug: 1 };
    if (q.get('peerhost')) {
      opts.host = q.get('peerhost');
      opts.port = +(q.get('peerport') || 9000);
      opts.path = q.get('peerpath') || '/';
      opts.secure = q.get('peersecure') === '1';
      opts.config = { iceServers: [] };
    } else {
      opts.config = {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
          { urls: 'stun:stun.cloudflare.com:3478' },
        ],
      };
    }
    return opts;
  }

  function randomCode() {
    let s = '';
    for (let i = 0; i < 4; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }
  const roomPeerId = (code) => PREFIX + 'room-' + code.toUpperCase();
  const quickPeerId = (n) => PREFIX + 'quick-' + n;

  // Open a peer with a chosen id. Resolves with the peer, or rejects with
  // 'taken' if someone already has that id.
  function openPeer(id) {
    return new Promise((resolve, reject) => {
      const peer = id ? new Peer(id, peerOptions()) : new Peer(peerOptions());
      let done = false;
      const t = setTimeout(() => { if (!done) { done = true; peer.destroy(); reject(new Error('timeout')); } }, 12000);
      peer.on('open', () => { if (done) return; done = true; clearTimeout(t); resolve(peer); });
      peer.on('error', (e) => {
        if (done) return;
        done = true; clearTimeout(t); peer.destroy();
        reject(new Error(e.type === 'unavailable-id' ? 'taken' : (e.type || 'error')));
      });
    });
  }

  // Connect an existing peer to a host id. Resolves with an open DataConnection,
  // rejects with 'missing' if nobody has that id.
  function dial(peer, hostId) {
    return new Promise((resolve, reject) => {
      let done = false;
      const conn = peer.connect(hostId, { reliable: true, serialization: 'json' });
      const fail = (why) => { if (done) return; done = true; cleanup(); try { conn.close(); } catch (e) {} reject(new Error(why)); };
      const onErr = (e) => { if (e.type === 'peer-unavailable') fail('missing'); };
      const cleanup = () => { clearTimeout(t); peer.off('error', onErr); };
      const t = setTimeout(() => fail('timeout'), 10000);
      peer.on('error', onErr);
      conn.on('open', () => { if (done) return; done = true; cleanup(); resolve(conn); });
      conn.on('error', () => fail('conn-error'));
    });
  }

  // Wait for the host's first reply to our hello.
  function handshake(conn, hello) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { conn.off('data', onData); reject(new Error('timeout')); }, 6000);
      const onData = (msg) => {
        if (!msg || (msg.t !== 'welcome' && msg.t !== 'reject')) return;
        clearTimeout(t); conn.off('data', onData);
        if (msg.t === 'reject') reject(new Error(msg.reason || 'rejected'));
        else resolve(msg);
      };
      conn.on('data', onData);
      conn.send(hello);
    });
  }

  const Net = {
    PREFIX, QUICK_SLOTS, randomCode, roomPeerId, quickPeerId, openPeer, dial, handshake,

    // Host a party with a fresh code (retries if the code is taken).
    async hostParty() {
      for (let i = 0; i < 6; i++) {
        const code = randomCode();
        try { const peer = await openPeer(roomPeerId(code)); return { peer, code }; }
        catch (e) { if (e.message !== 'taken') throw e; }
      }
      throw new Error('Could not get a party code. Try again.');
    },

    // Join a party by code.
    async joinParty(code, hello) {
      const peer = await openPeer(null);
      try {
        const conn = await dial(peer, roomPeerId(code));
        const welcome = await handshake(conn, hello);
        return { peer, conn, welcome };
      } catch (e) {
        peer.destroy();
        if (e.message === 'missing') throw new Error(`No party with code ${code.toUpperCase()}.`);
        if (e.message === 'full') throw new Error('That party is full.');
        if (e.message === 'in-game') throw new Error('That party is in the middle of a game. Try again when it ends.');
        throw new Error('Could not reach that party (' + e.message + ').');
      }
    },

    // Quick play. Public rooms have fixed ids (slot 1, 2, 3…). For each slot in
    // order: try to claim it (instant). If someone already has it, try to join
    // them; if their room is full or mid-game, move on to the next slot.
    // Returns {role:'client', peer, conn, welcome} or {role:'host', peer, slot}.
    async quickPlay(hello, onStatus, maxSlot) {
      const last = maxSlot || QUICK_SLOTS;
      for (let n = 1; n <= last; n++) {
        onStatus && onStatus(`Looking for a room… (${n}/${last})`);
        if (!maxSlot) {
          try { const hp = await openPeer(quickPeerId(n)); return { role: 'host', peer: hp, slot: n }; }
          catch (e) { if (e.message !== 'taken') throw e; }
        }
        const p2 = await openPeer(null);
        try {
          const conn = await dial(p2, quickPeerId(n));
          const welcome = await handshake(conn, hello);
          return { role: 'client', peer: p2, conn, welcome };
        } catch (e) { p2.destroy(); }
      }
      if (maxSlot) return null;
      throw new Error('Every quick play room is busy. Try again in a moment.');
    },

    // For a host sitting alone in quick play room `slot`: is there someone
    // waiting in a lower room? If so, join them instead (returns a client result).
    async quickMerge(hello, slot) {
      if (slot <= 1) return null;
      return Net.quickPlay(hello, null, slot - 1);
    },
  };
  window.CP_Net = Net;
})();
