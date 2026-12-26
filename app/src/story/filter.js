// Category buttons show one kind of site at a time.
const buttons = [...document.querySelectorAll('[data-filter]')];
buttons.forEach((button) => button.addEventListener('click', () => {
  buttons.forEach((b) => b.setAttribute('aria-pressed', b === button));
  document.querySelectorAll('[data-type]').forEach((card) => { card.hidden = button.dataset.filter !== 'all' && card.dataset.type !== button.dataset.filter; });
}));
