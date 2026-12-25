// 1. 活動風景をカテゴリで絞り込む
const filterButtons = document.querySelectorAll('.filter-button');
const activityCards = document.querySelectorAll('.activity-card');
const filterStatus = document.getElementById('filter-status');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const category = button.dataset.filter;
    let count = 0;

    // 選ばれているボタンの色を変える
    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-pressed', String(isActive));
    });

    // 選ばれたカテゴリだけを表示する
    activityCards.forEach((card) => {
      const show = category === 'all' || card.dataset.category === category;
      card.hidden = !show;
      if (show) count++;
    });

    filterStatus.textContent = `${button.textContent}：${count}件の活動を表示しています。`;
  });
});

// 2. お問い合わせフォーム（デモ）
// 実際の公開時には、送信先のサービスやAPIへの接続が必要です。
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  formStatus.hidden = false;
  formStatus.textContent = '入力内容を確認しました。これはデモです。内容は送信・保存されていません。';
});

// デモ処理を登録してから送信ボタンを有効にする
contactForm.querySelector('button[type="submit"]').disabled = false;
