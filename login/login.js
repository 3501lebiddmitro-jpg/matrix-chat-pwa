// Login logic (Matrix password login)
function login() {
  return (async function() {
    try {
      const res = await fetch('https://matrix.org/_matrix/client/r0/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'm.login.password',
          user: this.username,
          password: this.password
        })
      });
      const data = await res.json();
      if (data && data.access_token) {
        this.accessToken = data.access_token;
        this.userId = data.user_id || '';
        // Initial load
        await this.fetchRoomsWithNames();
        this.fetchMessages();
        // Polling
        setInterval(() => {
          this.fetchRoomsWithNames();
          this.fetchMessages();
        }, 5000);
        this.error = '';
      } else {
        this.error = 'Login failed: ' + (data?.error || 'Unknown error');
      }
    } catch (e) {
      this.error = 'Error during login: ' + (e?.message || e);
      console.error(e);
    }
  }).call(this);
}

// expose to global so Alpine can reference it in chatApp()
window.login = login;
