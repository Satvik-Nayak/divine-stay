const form = document.querySelector('#booking-form');
const arrival = form.elements.arrival;
const departure = form.elements.departure;
const guestName = form.elements.guestName;

function calendarDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function updateDateLimits() {
  arrival.min = calendarDate(new Date());
  const firstNight = arrival.value || arrival.min;
  const earliestDeparture = new Date(`${firstNight}T12:00:00`);
  earliestDeparture.setDate(earliestDeparture.getDate() + 1);
  departure.min = calendarDate(earliestDeparture);
}

function readableDate(value) {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(`${value}T12:00:00`));
}

updateDateLimits();
arrival.addEventListener('change', updateDateLimits);
guestName.addEventListener('input', () => guestName.setCustomValidity(''));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateDateLimits();
  guestName.setCustomValidity(guestName.value.trim() ? '' : 'Enter your name.');
  if (!form.reportValidity()) return;
  const details = new FormData(form);
  const message = [
    'Hi Divine Stay! I’d like to check availability for a stay.',
    '',
    `Name: ${details.get('guestName').trim()}`,
    `Check-in: ${readableDate(details.get('arrival'))}`,
    `Check-out: ${readableDate(details.get('departure'))}`,
    `Guests: ${details.get('guests')}`,
  ];
  const notes = details.get('notes').trim();
  if (notes) message.push(`Special requests: ${notes}`);
  window.location.assign(`https://wa.me/919606895609?text=${encodeURIComponent(message.join('\n'))}`);
});

const filters = document.querySelector('.filter');
const places = document.querySelectorAll('.place');
if (filters) {
  filters.hidden = false;
  filters.addEventListener('click', (event) => {
    const selected = event.target.closest('button[data-filter]');
    if (!selected) return;
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    for (const place of places) {
      place.hidden = selected.dataset.filter !== 'all' && place.dataset.kind !== selected.dataset.filter;
    }
  });
}
