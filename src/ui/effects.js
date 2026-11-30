export function pulseMessage(element, text, kind='info') {
  element.textContent = text;
  element.dataset.kind = kind;
  element.classList.add('visible');
  clearTimeout(pulseMessage.timer);
  pulseMessage.timer = setTimeout(() => element.classList.remove('visible'), 1800);
}