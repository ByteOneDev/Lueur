/* Lueur — questions à l'utilisateur (confirmer, saisir un nom).
   Remplace confirm() et prompt() : dans l'app Tauri, confirm() est asynchrone (donc toujours « vrai »
   dans un if) et prompt() n'existe pas. */
const Ask = (() => {
  'use strict';
  let close = null;
  /** input : valeur de départ d'un champ, ou undefined pour une simple confirmation */
  function open({ text, ok, danger, input }) {
    if (close) close(null);
    return new Promise(res => {
      const back = document.activeElement;
      const el = document.createElement('div');
      el.className = 'modal ask';
      el.setAttribute('role', 'alertdialog');
      el.setAttribute('aria-modal', 'true');
      const card = document.createElement('div'), p = document.createElement('p'), row = document.createElement('div');
      card.className = 'modal-card'; row.className = 'ask-row';
      p.textContent = text; p.id = 'askText';
      el.setAttribute('aria-labelledby', 'askText');
      const field = input === undefined ? null : document.createElement('input');
      if (field) { field.type = 'text'; field.value = input; field.spellcheck = false; field.setAttribute('aria-label', text); }
      const btn = (label, cls) => { const b = document.createElement('button'); b.className = 'btn small ' + cls; b.textContent = label; row.append(b); return b; };
      const no = btn('Annuler', 'ask-no'), yes = btn(ok, danger ? 'ask-danger' : 'ask-ok');
      card.append(p, ...(field ? [field] : []), row);
      el.append(card);
      close = v => {
        close = null; el.remove();
        if (back && back.isConnected && back.focus) back.focus({ preventScroll: true });
        res(v);
      };
      const accept = () => close(field ? field.value : true);
      no.onclick = () => close(null);
      yes.onclick = accept;
      el.addEventListener('mousedown', e => { if (e.target === el) { e.preventDefault(); close(null); } });
      el.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.key === 'Escape') { e.preventDefault(); close(null); }
        else if (e.key === 'Enter' && e.target === field && !e.isComposing) { e.preventDefault(); accept(); }
        else if (e.key === 'Tab') {
          const f = [field, no, yes].filter(Boolean), i = f.indexOf(document.activeElement);
          e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
        }
      });
      document.body.append(el);
      if (field) { field.focus(); field.select(); } else no.focus();
    });
  }
  return {
    confirm: async (text, ok = 'Supprimer') => (await open({ text, ok, danger: true })) === true,
    prompt: (text, value = '', ok = 'Renommer') => open({ text, ok, input: value }),
  };
})();
