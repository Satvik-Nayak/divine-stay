(() => {
  const form = document.getElementById('guest-review-form');
  const list = document.getElementById('site-review-list');
  const more = document.getElementById('site-review-more');
  const formStatus = document.getElementById('review-form-status');
  const listStatus = document.getElementById('review-list-status');
  const submit = form.querySelector('button[type="submit"]');
  const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
  let next = null;
  let pending = null;
  let loadNumber = 0;

  async function request(url, options) {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(12000) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  }

  function reviewItem(review) {
    const item = document.createElement('li');
    item.className = 'guest-review site-review-card';
    const header = document.createElement('div');
    header.className = 'site-review-meta';
    const name = document.createElement('strong');
    name.textContent = review.name || 'Guest';
    const date = document.createElement('time');
    date.dateTime = review.created_at;
    date.textContent = dateFormat.format(new Date(review.created_at));
    const stars = document.createElement('div');
    stars.className = 'site-review-stars';
    stars.setAttribute('role', 'img');
    stars.setAttribute('aria-label', `${review.rating} out of 5 stars`);
    stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
    const copy = document.createElement('p');
    copy.textContent = review.review;
    header.append(name, date);
    item.append(header, stars, copy);
    return item;
  }

  async function loadReviews(append = false) {
    const number = ++loadNumber;
    const endpoint = new URL(form.dataset.endpoint);
    if (append && next) endpoint.searchParams.set('before', next);
    more.disabled = true;
    listStatus.textContent = 'Loading guest reviews…';

    try {
      const data = await request(endpoint);
      const cards = data.reviews.map(reviewItem);
      if (number !== loadNumber) return;
      if (append) list.append(...cards);
      else list.replaceChildren(...cards);
      next = data.next;
      listStatus.textContent = list.children.length ? '' : 'No reviews have been posted here yet.';
    } catch {
      if (number !== loadNumber) return;
      listStatus.textContent = 'Guest reviews couldn’t load. Refresh the page to try again.';
    } finally {
      if (number === loadNumber) {
        more.hidden = !next;
        more.disabled = false;
      }
    }
  }

  more.addEventListener('click', () => loadReviews(true));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const review = String(fields.get('review')).trim();
    if (review.length < 5) {
      formStatus.textContent = 'Please write at least 5 characters about your stay.';
      form.elements.review.focus();
      return;
    }

    const details = JSON.stringify({
      name: String(fields.get('name')).trim(),
      rating: Number(fields.get('rating')),
      review,
      website: fields.get('website'),
    });
    if (pending?.details !== details) pending = { details, id: crypto.randomUUID() };

    submit.disabled = true;
    formStatus.textContent = 'Posting your review…';
    try {
      await request(form.dataset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...JSON.parse(details), requestId: pending.id }),
      });
      form.reset();
      pending = null;
      formStatus.textContent = 'Your review was posted.';
      await loadReviews();
    } catch (error) {
      formStatus.textContent = error?.name === 'TimeoutError' || error instanceof TypeError
        ? 'We couldn’t confirm your review. Your text is still here. Please try again.'
        : error.message || 'Your review couldn’t be posted. Please try again.';
    } finally {
      submit.disabled = false;
    }
  });

  submit.disabled = false;
  loadReviews();
})();
