const slotsView = document.querySelector('#slots');
const template = document.querySelector('#slot-template');
const status = document.querySelector('#status');
const refresh = document.querySelector('#refresh');
const attempts = new Map();
const schedule = document.querySelector('#schedule');
const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });
const timeFormat = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: 'UTC' });
let slots = [];
let busy = false;

function message(text, error = false) {
  status.textContent = text;
  status.dataset.error = String(error);
}

async function request(url, options) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.error?.message || 'The booking service could not complete this request.');
    error.status = response.status;
    throw error;
  }
  return body;
}

function render() {
  slotsView.replaceChildren();
  refresh.disabled = busy;
  for (const slot of slots) {
    const card = template.content.cloneNode(true);
    card.querySelector('h2').textContent = slot.room;
    const time = card.querySelector('time');
    time.dateTime = slot.startsAt;
    time.textContent = timeFormat.format(new Date(slot.startsAt)) + ' UTC';
    const button = card.querySelector('button');
    button.textContent = slot.available ? 'Book slot' : 'Booked';
    button.setAttribute('aria-label', slot.available
      ? `Book ${slot.room} at ${time.textContent}`
      : `${slot.room} at ${time.textContent} is booked`);
    button.disabled = busy || !slot.available;
    button.classList.toggle('booked', !slot.available);
    button.addEventListener('click', () => reserve(slot.id));
    slotsView.append(card);
  }
}

async function loadSlots() {
  slots = await request('/api/slots');
  if (slots.length) schedule.textContent = dateFormat.format(new Date(slots[0].startsAt)) + ' · Times in UTC';
}

async function reload() {
  busy = true;
  message('Loading availability…');
  render();
  try {
    await loadSlots();
    message(slots.length ? '' : 'There are no time slots yet.');
  } catch (error) {
    message(error.message, true);
  } finally {
    busy = false;
    render();
  }
}

async function reserve(slotId) {
  if (busy) return;
  busy = true;
  const key = attempts.get(slotId) || crypto.randomUUID();
  attempts.set(slotId, key);
  message('Reserving your slot…');
  render();

  try {
    const booking = await request(`/api/slots/${slotId}/bookings`, {
      method: 'POST',
      headers: { 'Idempotency-Key': key },
    });
    attempts.delete(slotId);
    slots = slots.map(slot => slot.id === slotId ? { ...slot, available: false } : slot);
    message('Slot booked. Checking confirmation…');
    try {
      await watchConfirmation(booking.id);
    } catch {
      message('Slot booked. Confirmation is pending.');
    }
  } catch (error) {
    if (error.status === 409) {
      attempts.delete(slotId);
      await loadSlots().catch(() => {});
      message(error.message, true);
    } else {
      message('The booking could not be confirmed. Retry this slot to check the same request.', true);
    }
  } finally {
    busy = false;
    render();
  }
}

async function watchConfirmation(id) {
  for (let check = 0; check < 8; check++) {
    const confirmation = await request(`/api/bookings/${id}/confirmation`);
    if (confirmation.status === 'processed') {
      message('Slot booked. Confirmation processed.');
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  message('Slot booked. Confirmation is pending.');
}

refresh.addEventListener('click', reload);
void reload();
