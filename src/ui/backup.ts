import type { Save } from '../save.ts';
/** Lets the player copy their progress as a code, or paste one from another device. */
export function backupDialog(save: Save, done: (loaded: boolean) => void) {
  const d = document.createElement('dialog');
  d.innerHTML = `<h2>Backup code</h2><p>Copy this code to keep your progress or move it to another device. To restore, paste a code here and choose Load. Loading replaces the progress on this device.</p>
  <textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Backup code"></textarea><p role="status"></p><div class="row"><button data-a="copy">Copy code</button><button data-a="load" class="alt">Load code</button><button data-a="close" class="alt">Close</button></div>`;
  document.body.append(d); const box = d.querySelector('textarea')!, msg = d.querySelector('[role=status]')!; box.value = save.code(); let loaded = false;
  d.addEventListener('click', async e => {
    const a = (e.target as HTMLElement).dataset?.a; if (!a) return;
    if (a === 'copy') { box.value = save.code(); box.select(); try { await navigator.clipboard.writeText(box.value); msg.textContent = 'Code copied.'; } catch { msg.textContent = document.execCommand('copy') ? 'Code copied.' : 'Select the code and copy it yourself.'; } }
    if (a === 'load') { if (save.load(box.value)) { loaded = true; msg.textContent = 'Progress loaded.'; } else msg.textContent = "That code isn't complete. Check that you copied all of it."; }
    if (a === 'close') d.close();
  });
  d.addEventListener('close', () => { d.remove(); done(loaded); }); d.showModal();
}
