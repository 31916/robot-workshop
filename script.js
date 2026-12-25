/* 記事一覧：カテゴリ・キーワード・日付順 */
document.querySelectorAll('[data-filter-group]').forEach((group) => {
  const buttons = [...group.querySelectorAll('[data-filter]')];
  const items = [...group.querySelectorAll('.filter-item')];
  const itemList = group.querySelector('[data-items]');
  const search = group.querySelector('[data-search]');
  const sort = group.querySelector('[data-sort]');
  const status = group.querySelector('[data-status]');
  const empty = group.querySelector('[data-empty]');
  let active = 'all';
  const normalize = (str) => str.normalize('NFKC').toLocaleLowerCase('ja');

  function render() {
    const keywords = normalize(search?.value || '').trim().split(/\s+/).filter(Boolean);
    let count = 0;
    buttons.forEach((button) => {
      const selected = button.dataset.filter === active;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    if (sort && itemList) {
      const direction = sort.value === 'old' ? 1 : -1;
      [...items].sort((a, b) => direction * a.dataset.date.localeCompare(b.dataset.date)).forEach((item) => itemList.append(item));
    }
    items.forEach((item) => {
      const matches = keywords.every((word) => normalize(item.textContent).includes(word));
      const show = (active === 'all' || item.dataset.category === active) && matches;
      item.hidden = !show;
      if (show) count++;
    });
    if (status) status.textContent = `${count}件の記事を表示しています。`;
    if (empty) empty.hidden = count > 0;
  }
  buttons.forEach((button) => button.addEventListener('click', () => { active = button.dataset.filter; render(); }));
  search?.addEventListener('input', render);
  sort?.addEventListener('change', render);
  group.querySelector('[data-reset]')?.addEventListener('click', () => {
    active = 'all';
    if (search) search.value = '';
    if (sort) sort.value = 'new';
    render();
    (search || buttons[0])?.focus();
  });
  render();
});

/* お問い合わせ：入力 → 確認 → Formspree送信 → 受付結果 */
const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  const config = window.WORKSHOP_CONFIG || {};
  const endpoint = String(config.contactEndpoint || '').trim();
  const enabled = config.contactEnabled === true && /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+\/?$/.test(endpoint);
  const availability = document.getElementById('contact-availability');
  const reviewButton = document.getElementById('review-button');
  const formStatus = document.getElementById('form-status');
  const dialog = document.getElementById('review-dialog');
  const reviewData = document.getElementById('review-data');
  const reviewStatus = document.getElementById('review-status');
  const editButton = document.getElementById('edit-button');
  const sendButton = document.getElementById('send-button');
  const message = document.getElementById('message');
  const counter = document.getElementById('char-count');
  let sending = false;
  let payload = null;
  const dialogSupported = typeof dialog.showModal === 'function';

  availability.textContent = enabled && dialogSupported
    ? 'フォームからお問い合わせを受け付けています。'
    : 'お問い合わせの受付準備中です。現在、このフォームからは送信できません。';
  availability.classList.toggle('ready', enabled && dialogSupported);
  reviewButton.disabled = !enabled || !dialogSupported;
  const count = () => { counter.textContent = `${message.value.length} / 2000`; };
  message.addEventListener('input', count);
  count();
  const setStatus = (element, text, error = false) => {
    element.textContent = text;
    element.hidden = !text;
    element.classList.toggle('error', error);
  };
  function checkText(field, messageText) {
    const valid = field.value.trim().length > 0;
    field.setCustomValidity(valid ? '' : messageText);
    return valid;
  }
  const nameField = contactForm.elements.namedItem('name');
  const clearValidity = (field) => field.addEventListener('input', () => field.setCustomValidity(''));
  clearValidity(nameField);
  clearValidity(message);

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault(); // GitHub Pagesに個人情報を送らない。
    if (!enabled || !dialogSupported || sending) return;
    checkText(nameField, 'お名前を入力してください。');
    checkText(message, 'お問い合わせ内容を入力してください。');
    if (!contactForm.reportValidity()) return;
    const data = new FormData(contactForm);
    if (String(data.get('_gotcha') || '').trim()) {
      setStatus(formStatus, '送信できませんでした。入力内容をご確認ください。', true);
      return;
    }
    // 確認画面に表示した値だけを送信する。
    const fields = [['name', 'お名前'], ['organization', '所属・団体名'], ['email', 'メールアドレス'], ['category', 'ご用件'], ['message', 'お問い合わせ内容']];
    payload = new FormData();
    reviewData.replaceChildren();
    fields.forEach(([key, label]) => {
      const value = String(data.get(key) || '').trim();
      payload.append(key, value);
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value || '（記載なし）'; // HTMLとして挿入せず、入力文字列として扱う。
      reviewData.append(dt, dd);
    });
    payload.append('consent', '同意');
    payload.append('_gotcha', '');
    payload.append('_subject', `地域ロボット工房：${data.get('category')}`);
    setStatus(formStatus, '');
    setStatus(reviewStatus, '');
    dialog.showModal();
  });
  editButton.addEventListener('click', () => { if (!sending) dialog.close(); });
  dialog.addEventListener('cancel', (event) => { if (sending) event.preventDefault(); });
  dialog.addEventListener('close', () => {
    reviewData.replaceChildren();
    payload = null;
    if (!sending) reviewButton.focus();
  });

  sendButton.addEventListener('click', async () => {
    if (!enabled || sending || !payload) return;
    sending = true;
    sendButton.disabled = true;
    editButton.disabled = true;
    reviewButton.disabled = true;
    sendButton.textContent = '送信中…';
    setStatus(reviewStatus, '送信しています。');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    let accepted = false;
    try {
      const response = await fetch(endpoint, { method: 'POST', body: payload, headers: { Accept: 'application/json' }, signal: controller.signal, credentials: 'omit' });
      const data = await response.json().catch(() => null);
      if (response.ok && data?.ok === true) {
        accepted = true;
        contactForm.reset();
        count();
        dialog.close();
        setStatus(formStatus, 'お問い合わせを受け付けました。\nご入力いただいた内容を送信サービスが受理しました。返信までお待ちください。');
      } else if (response.status === 429) {
        setStatus(reviewStatus, '現在、受付が混み合っています。時間をおいて再度お試しください。', true);
      } else if (response.status === 400 || response.status === 422) {
        setStatus(reviewStatus, '入力内容が受付サービスの条件を満たしていない可能性があります。入力に戻って確認してください。', true);
      } else {
        setStatus(reviewStatus, '送信結果を確認できませんでした。受付状況を確認してから再度お試しください。', true);
      }
    } catch (error) {
      setStatus(reviewStatus, '通信エラーにより送信結果を確認できませんでした。重複送信を避けるため、受付状況を確認してから再度お試しください。', true);
    } finally {
      clearTimeout(timer);
      sending = false;
      sendButton.disabled = false;
      editButton.disabled = false;
      reviewButton.disabled = false;
      sendButton.textContent = '送信する';
      if (accepted) {
        formStatus.setAttribute('tabindex', '-1');
        formStatus.focus();
      }
    }
  });
}
