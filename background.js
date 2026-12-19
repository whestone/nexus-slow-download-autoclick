chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.type === 'close-me' && sender.tab) {
    chrome.tabs.remove(sender.tab.id);
  }
});
