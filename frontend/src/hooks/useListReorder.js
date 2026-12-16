import { useCallback, useEffect, useState } from 'react';

export function useListReorder(sourceItems = [], persistOrder, notify, label = 'items') {
  const [orderedItems, setOrderedItems] = useState(sourceItems);
  const [draggedId, setDraggedId] = useState(null);
  const [reordering, setReordering] = useState(false);

  useEffect(() => {
    setOrderedItems(sourceItems);
  }, [sourceItems]);

  const commitOrder = useCallback(
    async (nextList, previousList) => {
      setOrderedItems(nextList);
      try {
        setReordering(true);
        await persistOrder(nextList.map((item) => item._id));
        notify('success', `${label} order updated`);
      } catch (err) {
        setOrderedItems(previousList);
        notify('error', err.response?.data?.message || `Failed to reorder ${label.toLowerCase()}`);
      } finally {
        setReordering(false);
      }
    },
    [label, notify, persistOrder]
  );

  const moveItem = useCallback(
    async (id, direction) => {
      if (reordering) return;
      const idx = orderedItems.findIndex((item) => item._id === id);
      const targetIdx = idx + direction;
      if (idx < 0 || targetIdx < 0 || targetIdx >= orderedItems.length) return;

      const nextList = [...orderedItems];
      const [moved] = nextList.splice(idx, 1);
      nextList.splice(targetIdx, 0, moved);
      await commitOrder(nextList, orderedItems);
    },
    [commitOrder, orderedItems, reordering]
  );

  const getDragProps = useCallback(
    (id, disabled = false) => {
      if (disabled || reordering) return {};
      return {
        draggable: true,
        onDragStart: () => setDraggedId(id),
        onDragOver: (e) => e.preventDefault(),
        onDragEnd: () => setDraggedId(null),
        onDrop: async (e) => {
          e.preventDefault();
          if (!draggedId || draggedId === id) {
            setDraggedId(null);
            return;
          }
          const fromIdx = orderedItems.findIndex((item) => item._id === draggedId);
          const toIdx = orderedItems.findIndex((item) => item._id === id);
          setDraggedId(null);
          if (fromIdx < 0 || toIdx < 0) return;

          const nextList = [...orderedItems];
          const [moved] = nextList.splice(fromIdx, 1);
          nextList.splice(toIdx, 0, moved);
          await commitOrder(nextList, orderedItems);
        },
      };
    },
    [commitOrder, draggedId, orderedItems, reordering]
  );

  return { orderedItems, draggedId, reordering, moveItem, getDragProps };
}
