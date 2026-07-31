// Captures table. Data arrives from the tasking API; the table is replaced wholesale.
const rows = document.getElementById('rows');

async function loadCaptures() {
  const res = await fetch('/api/captures');
  const data = await res.json();
  rows.innerHTML = data.map(c => `
    <tr>
      <td>${c.id}</td>
      <td>${c.target}</td>
      <td>${c.satellite}</td>
      <td class="num">${c.areaKm2}</td>
      <td><span class="status status--${c.status === 'delivered' ? 'ok' : 'bad'}">${c.status}</span></td>
      <td><button class="icon-btn" title="More">···</button></td>
    </tr>
  `).join('');
}

document.querySelectorAll('form').forEach(f => {
  f.addEventListener('submit', e => {
    e.preventDefault();
    // TODO: post the tasking request
  });
});
