// Apply timestamp visibility on page load
chrome.storage.sync.get(['hideTimestamps'], (result) => {
  const shouldHide = result.hideTimestamps || false;
  applyTimestampVisibility(shouldHide);
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleTimestamps') {
    applyTimestampVisibility(request.hide);
  }
});

function applyTimestampVisibility(hide) {
  const styleId = 'discord-timestamp-toggle-style';
  let styleElement = document.getElementById(styleId);
  
  if (hide) {
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = styleId;
      document.head.appendChild(styleElement);
    }
    
    // Target Discord's timestamp classes - updated selectors
    styleElement.textContent = `
      time[id^="message-timestamp"],
      time.timestamp,
      .timestamp,
      [class*="timestamp"] {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
      }
    `;
    
    console.log('Discord Timestamp Toggle: Timestamps hidden');
  } else {
    if (styleElement) {
      styleElement.remove();
    }
    console.log('Discord Timestamp Toggle: Timestamps shown');
  }
}

// Observe DOM changes to reapply styles if necessary
const observer = new MutationObserver(() => {
  chrome.storage.sync.get(['hideTimestamps'], (result) => {
    if (result.hideTimestamps) {
      applyTimestampVisibility(true);
    }
  });
});

// Start observing when DOM is ready
if (document.body) {
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
} else {
  document.addEventListener('DOMContentLoaded', () => {
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  });
}