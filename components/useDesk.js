import { useState } from 'react';
import { useSRUIState } from '@sillyrealms/sdk';

// Component owners have separate module instances. Keep the channel in this stage only.
// Clearing the snapshot on unmount also releases callbacks from the old command owner.
function channel() {
  let desk = null;
  const readers = new Set();
  return {
    read: () => desk,
    subscribe(listener) {
      readers.add(listener);
      return () => readers.delete(listener);
    },
    publish(value) {
      desk = value;
      for (const listener of readers) listener();
    },
  };
}
export default function useDesk() {
  const [initial] = useState(channel);
  return useSRUIState('illustrations.channel', initial)[0];
}
