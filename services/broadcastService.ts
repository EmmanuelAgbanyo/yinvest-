
const CHANNEL_NAME = 'y-invest-data-sync';

// A single channel instance for the entire application
const channel = new BroadcastChannel(CHANNEL_NAME);

// A unique ID for this specific browser tab/context to prevent it from reacting to its own messages.
const tabId = `tab_${Math.random().toString(36).substring(2, 9)}`;

/**
 * Posts a message to the channel to inform other tabs that data has been updated.
 */
export const postDataUpdate = () => {
  try {
    channel.postMessage({ type: 'data_updated', source: tabId });
  } catch (error) {
    console.error("Failed to post message to BroadcastChannel:", error);
  }
};

/**
 * Sets up a listener that executes a callback function when a 'data_updated' message
 * is received from another tab.
 * @param {() => void} callback The function to execute on receiving a message.
 * @returns {() => void} A function to remove the event listener for cleanup.
 */
export const addDataUpdateListener = (callback: () => void): (() => void) => {
  const listener = (event: MessageEvent) => {
    // Ensure the message is the correct type and not from the current tab
    if (event.data && event.data.type === 'data_updated' && event.data.source !== tabId) {
      callback();
    }
  };

  channel.addEventListener('message', listener);

  // Return a cleanup function
  return () => {
    channel.removeEventListener('message', listener);
  };
};

// Close the channel when the window is about to be unloaded to free up resources.
window.addEventListener('beforeunload', () => {
    channel.close();
});
