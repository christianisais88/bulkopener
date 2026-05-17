document.addEventListener('DOMContentLoaded', () => {
  const openBtn = document.getElementById('openBtn');
  const saveBtn = document.getElementById('saveBtn');
  const urlList = document.getElementById('urlList');
  const collectionList = document.getElementById('collectionList');

  // Load saved collections on startup
  loadCollections();

  // 1. LAUNCH TABS FUNCTION
  openBtn.addEventListener('click', () => {
    openAllUrls(urlList.value);
  });

  // 2. SAVE COLLECTION FUNCTION
  saveBtn.addEventListener('click', () => {
    const text = urlList.value.trim();
    if (!text) {
      alert('Please paste some links first!');
      return;
    }

    const name = prompt('Enter a name for this collection:');
    if (!name) return; // User cancelled

    chrome.storage.local.get({ collections: {} }, (data) => {
      const collections = data.collections;
      collections[name] = text;
      
      chrome.storage.local.set({ collections }, () => {
        urlList.value = ''; // clear input
        loadCollections();   // refresh list
      });
    });
  });

  // Helper logic to parse and open links
  function openAllUrls(rawText) {
    const lines = rawText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    if(lines.length === 0) return alert('No links found to open.');

    lines.forEach(url => {
      let fullUrl = url;
      if (!/^https?:\/\//i.test(url)) {
        fullUrl = 'https://' + url;
      }
      chrome.tabs.create({ url: fullUrl });
    });
  }

  // 3. RENDER SAVED LISTS
  function loadCollections() {
    collectionList.innerHTML = '';
    chrome.storage.local.get({ collections: {} }, (data) => {
      const collections = data.collections;
      const keys = Object.keys(collections);

      if (keys.length === 0) {
        collectionList.innerHTML = '<div style="color:#999; padding:8px; font-size:12px;">No saved lists yet.</div>';
        return;
      }

      keys.forEach(name => {
        const item = document.createElement('div');
        item.className = 'collection-item';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'collection-name';
        nameSpan.textContent = name;
        // Click to instantly launch this collection
        nameSpan.addEventListener('click', () => {
          openAllUrls(collections[name]);
        });

        const delBtn = document.createElement('button');
        delBtn.className = 'delete-btn';
        delBtn.innerHTML = '&times;';
        delBtn.title = 'Delete Collection';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (confirm(`Delete "${name}"?`)) {
            delete collections[name];
            chrome.storage.local.set({ collections }, loadCollections);
          }
        });

        item.appendChild(nameSpan);
        item.appendChild(delBtn);
        collectionList.appendChild(item);
      });
    });
  }
});