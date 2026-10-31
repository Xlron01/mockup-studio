import { state } from './state.js';
import { clearSelection } from './selection.js';

export async function exportAllFrames() {
  const btn = document.getElementById('exportBtn');
  if (!btn) return;
  const orig = btn.textContent;
  btn.textContent = 'Preparing...';
  btn.disabled = true;

  try {
    clearSelection();
    window.renderAll();

    // Give the DOM a moment to settle
    await new Promise(r => setTimeout(r, 100));

    // Wait for fonts if any
    if (document.fonts) await document.fonts.ready;

    // Use a high scale for retina quality export
    const scale = state.exportScale || 2;

    for (let i = 0; i < state.frames.length; i++) {
      const frame = state.frames[i];
      btn.textContent = `Exporting ${i+1}/${state.frames.length}...`;
      const el = document.getElementById(frame.id);
      if (!el) continue;

      let dataUrl;
      try {
        if (window.htmlToImage) {
          const w = frame.width;
          const h = frame.height;
          dataUrl = await window.htmlToImage.toPng(el, {
            pixelRatio: scale,
            width: w,
            height: h,
            style: { transform: 'none' },
            filter: node => {
              if (node.classList && (
                  node.classList.contains('handle') ||
                  node.classList.contains('crop-handle') ||
                  node.classList.contains('layer-outline') ||
                  node.classList.contains('frame-label')
              )) return false;
              return true;
            }
          });
        }
      } catch (err) {
        console.error('htmlToImage failed for frame', frame.id, err);
      }

      if (dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        const safeName = (frame.name || `frame_${i+1}`).replace(/[^a-z0-9]/gi, '_').toLowerCase();
        a.download = `${safeName}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }

      // Small delay between frames
      await new Promise(r => setTimeout(r, 300));
    }

    btn.textContent = '✓ Exported';
  } catch (err) {
    console.error('Export error:', err);
    alert('Export failed:\\n' + err.message);
    btn.textContent = 'Try again';
  } finally {
    setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 2000);
  }
}

export function initExport() {
  const btn = document.getElementById('exportBtn');
  if (btn) btn.addEventListener('click', exportAllFrames);
}
