// The form becomes a ready-written email; there is no backend to post to.
export function mailto(name, message) {
  const subject = `Portfolio enquiry from ${name.trim()}`;
  return `mailto:shakyanitish55@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}

export function initContact() {
  const form = document.querySelector('.letter');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    location.href = mailto(form.elements.name.value, form.elements.message.value);
  });
}
