// Create a private room
async function createRoom() {
  if (!this.newRoomName || !this.newRoomName.trim()) return;
  try {
    const res = await fetch('https://matrix.org/_matrix/client/r0/createRoom', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.accessToken}`
      },
      body: JSON.stringify({
        preset: 'private_chat',
        name: this.newRoomName.trim(),
        invite: this.inviteUser ? [this.inviteUser.trim()] : []
      })
    });
    const data = await res.json();
    if (data && data.room_id) {
      this.newRoomId = data.room_id;
      this.roomId = data.room_id;
      this.messages = [];
      this.lastSyncToken = '';
      await this.fetchRoomsWithNames();
      this.fetchMessages();
      this.inviteUser = '';
      alert(`Room "${this.newRoomName}" created with ID: ${this.newRoomId}`);
      this.newRoomName = '';
    } else {
      console.error('Create room failed:', data);
      alert('Create room failed: ' + (data?.error || 'Unknown error'));
    }
  } catch (e) {
    console.error('Create room error:', e);
    alert('Create room error: ' + (e?.message || e));
  }
}

// Load joined rooms and resolve names; keep sorted
async function fetchRoomsWithNames() {
  if (!this.accessToken) return;
  try {
    const res = await fetch('https://matrix.org/_matrix/client/r0/joined_rooms', {
      headers: { 'Authorization': `Bearer ${this.accessToken}` }
    });
    const data = await res.json();
    if (data && Array.isArray(data.joined_rooms)) {
      const roomPromises = data.joined_rooms.map(async (roomId) => {
        try {
          const nameRes = await fetch(`https://matrix.org/_matrix/client/r0/rooms/${encodeURIComponent(roomId)}/state/m.room.name`, {
            headers: { 'Authorization': `Bearer ${this.accessToken}` }
          });
          const nameData = await nameRes.json();
          return {
            roomId,
            name: nameData?.name || this.getRoomName(roomId) || roomId
          };
        } catch {
          return { roomId, name: this.getRoomName(roomId) || roomId };
        }
      });
      this.rooms = (await Promise.all(roomPromises))
        .sort((a, b) => (a.name || a.roomId).localeCompare(b.name || b.roomId));
      if (this.rooms.length > 0 && !this.roomId) {
        this.roomId = this.rooms[0].roomId;
        this.fetchMessages();
      }
    }
  } catch (e) {
    console.error('Fetch rooms error:', e);
  }
}

// Switch active room
function switchRoom(id) {
  if (!id || id === this.roomId) return;
  this.roomId = id;
  this.messages = [];
  this.lastSyncToken = '';
  this.fetchMessages();
}

// Very basic helper to derive a readable fallback name
function getRoomName(roomId) {
  if (!roomId) return '';
  // Example: !abcdef:matrix.org -> "abcdef"
  const m = String(roomId).match(/^![^a-zA-Z0-9]*([a-zA-Z0-9]+)/);
  return (m && m[1]) ? `Room ${m[1].slice(0, 6)}` : roomId;
}

// Placeholder fetchMessages (kept minimal for this step)
async function fetchMessages() {
  // In this assignment step, message retrieval isn't fully required.
  // We keep a lightweight no-op to avoid runtime errors.
  if (!this.accessToken || !this.roomId) return;
  // You could optionally call /sync here and filter events for the active room.
}

// Expose globals for Alpine state wiring
window.createRoom = createRoom;
window.fetchRoomsWithNames = fetchRoomsWithNames;
window.switchRoom = switchRoom;
window.getRoomName = getRoomName;
window.fetchMessages = fetchMessages;
