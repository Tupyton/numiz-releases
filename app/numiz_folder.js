// Respaldo automático en una carpeta del computador (Chrome y Edge de
// escritorio). La carpeta elegida se guarda en IndexedDB del navegador: no
// sale del equipo. Lo usa `web_backup_folder_gate_web.dart`.
(function () {
  const dbName = 'numiz-folder';
  const store = 'handles';

  function open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(store);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function run(mode, action) {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const request = action(tx.objectStore(store));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } finally {
      db.close();
    }
  }

  window.numizFolder = {
    supported: typeof window.showDirectoryPicker === 'function',

    // Abre el selector y recuerda la carpeta. Devuelve su nombre, o null si
    // se canceló.
    async pick() {
      let handle;
      try {
        handle = await window.showDirectoryPicker({
          id: 'numiz-backup',
          mode: 'readwrite',
        });
      } catch (error) {
        if (error && error.name === 'AbortError') return null;
        throw error;
      }
      await run('readwrite', (s) => s.put(handle, 'backup'));
      return handle.name;
    },

    // Escribe [name] y deja solo los [keep] más nuevos que empiezan por
    // [prefix] (el nombre lleva la fecha, así que el orden es el de la fecha).
    async write(name, bytes, prefix, keep) {
      const handle = await run('readonly', (s) => s.get('backup'));
      if (!handle) throw new Error('missing');
      let permission = await handle.queryPermission({ mode: 'readwrite' });
      if (permission !== 'granted') {
        // Sin un toque antes, el navegador no deja preguntar: queda para la
        // próxima, o para cuando se saque a mano.
        permission = await handle.requestPermission({ mode: 'readwrite' });
      }
      if (permission !== 'granted') throw new Error('denied');
      const file = await handle.getFileHandle(name, { create: true });
      const writable = await file.createWritable();
      await writable.write(bytes);
      await writable.close();
      const names = [];
      for await (const [entry, kind] of handle.entries()) {
        if (kind.kind === 'file' && entry.startsWith(prefix)) names.push(entry);
      }
      names.sort();
      while (names.length > keep) {
        await handle.removeEntry(names.shift());
      }
    },
  };
})();
