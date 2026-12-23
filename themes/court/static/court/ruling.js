// Every post ends with a vote. The vote is not binding.
{
  const out = document.querySelector('#ruling'), no = ['The court thanks you for your honesty.', 'Correct. The judge has wagged.', 'So noted. A biscuit has been issued in your name.'];
  const yes = ['Overruled.', 'Overruled, but nicely argued.', 'The court has considered this carefully while asleep. Overruled.', 'Objection noted, objection eaten.', 'Sustained! No, sorry, that was a sneeze. Overruled.'];
  let i = 0;
  document.querySelectorAll('#rule [data-v]').forEach(b => b.onclick = () => {
    const l = b.dataset.v === 'yes' ? yes : no; out.textContent = l[i++ % l.length];
    out.className = ''; void out.offsetWidth; out.className = 'stamp ' + b.dataset.v;
  });
}
