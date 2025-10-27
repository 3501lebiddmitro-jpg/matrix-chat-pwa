function scrollMessagesToBottom() {
  const box = document.getElementById('messagesScroll');
  if (box) box.scrollTop = box.scrollHeight;
}

async function fetchMessages() {
  if (!this.roomId || !this.accessToken) return;
  try {
    const res = await fetch(
      `https://matrix.org/_matrix/client/r0/rooms/${encodeURIComponent(this.roomId)}/messages?dir=b`,
      { headers: { Authorization: `Bearer ${this.accessToken}` } }
    );
    const data = await res.json();
    if (Array.isArray(data.chunk)) {
      this.messages = data.chunk
        .filter(e => e.type === 'm.room.message' && e.content?.body)
        .map(e => ({
          event_id: e.event_id,
          sender: e.sender,
          content: e.content
        }))
        .reverse();
      setTimeout(scrollMessagesToBottom, 0);
    }
  } catch (e) {
    console.error('Error fetching messages:', e);
  }
}

async function sendMessage() {
  if (!this.newMessage || !this.roomId) return;
  const body = this.newMessage;
  const txnId = Date.now();
  try {
    await fetch(
      `https://matrix.org/_matrix/client/r0/rooms/${encodeURIComponent(this.roomId)}/send/m.room.message/${txnId}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ msgtype: 'm.text', body })
      }
    );
    this.newMessage = '';
    await this.fetchMessages();
    setTimeout(scrollMessagesToBottom, 0);
  } catch (e) {
    console.error('Error sending message:', e);
  }
}
