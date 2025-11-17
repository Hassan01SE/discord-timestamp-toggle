const toggleCheckbox = document.getElementById('toggleCheckbox');
const statusText = document.getElementById('status');

// Load saved state
chrome.storage.sync.get(['hideTimestamps'], (result) => {
  const isHidden = result.hideTimestamps || false;
  toggleCheckbox.checked = isHidden;
  updateStatus(isHidden);
});

// Handle toggle change
toggleCheckbox.addEventListener('change', () => {
  const isHidden = toggleCheckbox.checked;
  
  // Save to storage
  chrome.storage.sync.set({ hideTimestamps: isHidden }, () => {
    updateStatus(isHidden);
    
    // Send message to content.js with error handling
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].url && tabs[0].url.includes('discord.com')) {
        chrome.tabs.sendMessage(tabs[0].id, { 
          action: 'toggleTimestamps', 
          hide: isHidden 
        }).catch(() => {
          // If content script isn't ready, reload the tab
          chrome.tabs.reload(tabs[0].id);
        });
      }
    });
  });
});

function updateStatus(isHidden) {
  statusText.textContent = isHidden ? 'On' : 'Off';
  statusText.style.color = isHidden ? '#90EE90' : 'rgba(255, 255, 255, 0.8)';
}