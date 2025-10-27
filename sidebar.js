async function fetchRoomsWithNames() {
  try {
    const res = await fetch('https://matrix.org/_matrix/client/r0/sync', {
      headers: { Authorization: `Bearer ${this.accessToken}` }
    });
    const data = await res.json();
    const joinedRooms = Object.keys(data.rooms?.join || {});
    this.rooms = joinedRooms.map(id => ({
      room_id: id,
      name: data.rooms.join[id].state?.events?.find(e => e.type === 'm.room.name')?.content?.name || id
    }));
  } catch (e) {
    console.error('Error fetching rooms:', e);
  }
}

async function createRoom() {
  if (!this.newRoomName) return;
  try {
    const res = await fetch('https://matrix.org/_matrix/client/r0/createRoom', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: this.newRoomName })
    });
    const data = await res.json();
    if (data.room_id) {
      this.rooms.push({ room_id: data.room_id, name: this.newRoomName });
      this.newRoomName = '';
    }
  } catch (e) {
    console.error('Error creating room:', e);
  }
}

async function joinRoom() {
  if (!this.joinRoomId) return;
  try {
    const res = await fetch(`https://matrix.org/_matrix/client/r0/join/${encodeURIComponent(this.joinRoomId)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.accessToken}` }
    });
    const data = await res.json();
    if (data.room_id) {
      this.rooms.push({ room_id: data.room_id, name: data.room_id });
      this.joinRoomId = '';
    }
  } catch (e) {
    console.error('Error joining room:', e);
  }
}

async function inviteToRoom() {
  if (!this.roomId || !this.inviteUser) return;
  try {
    await fetch(`https://matrix.org/_matrix/client/r0/rooms/${encodeURIComponent(this.roomId)}/invite`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ user_id: this.inviteUser })
    });
    this.inviteUser = '';
  } catch (e) {
    console.error('Error inviting user:', e);
  }
}
