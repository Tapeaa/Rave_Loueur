/**
 * Navigateur uniquement : expo-print y appelle window.print() sur la page courante
 * (aucun fichier n'est produit). On imprime donc le HTML du document dans une iframe
 * isolée ; l'utilisateur choisit « Enregistrer au format PDF » dans la boîte d'impression.
 */
export function printHtmlInBrowser(html: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('Impression indisponible'));
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    let done = false;
    const cleanup = () => setTimeout(() => iframe.remove(), 1000);
    iframe.onload = () => {
      if (done) return;
      done = true;
      const win = iframe.contentWindow;
      if (!win) {
        cleanup();
        reject(new Error('Impression indisponible'));
        return;
      }
      const imgs = Array.from(win.document.images || []);
      Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((r) => {
                img.onload = () => r();
                img.onerror = () => r();
              })
        )
      ).then(() => {
        try {
          win.focus();
          win.print();
          resolve();
        } catch (e) {
          reject(e);
        } finally {
          cleanup();
        }
      });
    };
    iframe.srcdoc = html;
    document.body.appendChild(iframe);
  });
}
