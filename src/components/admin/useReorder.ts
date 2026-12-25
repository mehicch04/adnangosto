import { useRef, useState, type DragEvent } from "react";

export function moveItem<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function useReorder<T>(
  items: T[],
  setItems: (next: T[]) => void,
  keyOf: (item: T) => string,
  onDrop: (next: T[], before: T[]) => void,
  enabled = true,
) {
  const [dragging, setDragging] = useState<string | null>(null);
  const before = useRef<T[]>([]);
  const order = (list: T[]) => list.map(keyOf).join();

  const bind = (item: T) => ({
    draggable: enabled,
    onDragStart: (e: DragEvent) => {
      e.dataTransfer.effectAllowed = "move";
      before.current = items;
      setDragging(keyOf(item));
    },
    onDragOver: (e: DragEvent) => {
      if (!dragging) return;
      e.preventDefault();
      if (dragging === keyOf(item)) return;
      const from = items.findIndex((x) => keyOf(x) === dragging);
      const to = items.findIndex((x) => keyOf(x) === keyOf(item));
      if (from >= 0 && to >= 0) setItems(moveItem(items, from, to));
    },
    onDragEnd: () => {
      setDragging(null);
      if (order(before.current) !== order(items)) onDrop(items, before.current);
    },
  });

  return { dragging, bind };
}
