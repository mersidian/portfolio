// Contact: the note opens in the visitor's own email app. Nothing is sent or kept by this page.
{
  const $ = id => document.getElementById(id);
  const form = $('note'), says = $('note-says'), to = form.getAttribute('action').replace('mailto:', '');
  const words = () => {
    const name = $('who').value.trim(), text = $('text').value.trim();
    return { name, text, whole: text + (name ? `\n\n${name}` : '') };
  };
  async function copy(button, text) {
    const label = button.dataset.label || (button.dataset.label = button.textContent);
    let done = true;
    try { await navigator.clipboard.writeText(text); } catch { done = false; }
    button.textContent = done ? 'Copied' : 'Select it and copy';
    setTimeout(() => { button.textContent = label; }, 2400);
  }

  form.noValidate = true;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const { name, text, whole } = words();
    if (!text) {
      says.textContent = 'The note is still empty. Write a few words first.';
      $('text').focus();
      return;
    }
    const subject = name ? `A note from ${name}` : 'A note from your website';
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(whole.replace(/\n/g, '\r\n'))}`;
    says.textContent = `Your email app should open now. If it does not, copy the note and send it to ${to}.`;
    $('copy-note').hidden = false;
  });
  $('copy-note').onclick = e => copy(e.currentTarget, words().whole);
  $('copy-address').hidden = false;
  $('copy-address').onclick = e => copy(e.currentTarget, to);
}
