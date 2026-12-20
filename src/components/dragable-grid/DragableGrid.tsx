import {
  Children,
  isValidElement,
  useState,
  useCallback,
  type ReactNode,
  type ReactElement,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableItem({ id, children }: { id: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.85 : 1,
    cursor: isDragging ? 'grabbing' : 'grab',
    // height: '100%',
    minWidth: 0,
    position: 'relative',
    zIndex: isDragging ? 10 : 'auto',
  };

  // Чтобы клики по инпутам, кнопкам и селектам не запускали перетаскивание
  const handlePointerDownCapture = (e: PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('input, button, textarea, select, [role="combobox"]')) {
      e.stopPropagation();
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onPointerDownCapture={handlePointerDownCapture}
      {...attributes}
      {...listeners}
    >
      {children}
    </div>
  );
}

type DraggableGridProps = {
  storageKey: string;
  className?: string;
  children: ReactNode;
};

export function DraggableGrid({ storageKey, className, children }: DraggableGridProps) {
  // Собираем все дочерние элементы, у которых задан key
  const items = Children.toArray(children).filter(
    (child): child is ReactElement => isValidElement(child) && child.key !== null,
  );

  // React добавляет префикс ".$" к ключам при Children.toArray — убираем его
  const getCleanKey = (key: string | null) => String(key).replace(/^\.\$/, '');
  const defaultOrder = items.map((item) => getCleanKey(item.key));

  const [order, setOrder] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === defaultOrder.length) {
          return parsed;
        }
      }
    } catch {
      // Игнорируем ошибки localStorage
    }
    return defaultOrder;
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      setOrder((prev) => {
        const nextOrder = arrayMove(prev, prev.indexOf(String(active.id)), prev.indexOf(String(over.id)));
        try {
          localStorage.setItem(storageKey, JSON.stringify(nextOrder));
        } catch {
          // Игнорируем ошибки записи
        }
        return nextOrder;
      });
    },
    [storageKey],
  );

  // Сортируем переданные children согласно текущему порядку
  const sortedItems = order
    .map((id) => items.find((item) => getCleanKey(item.key) === id))
    .filter((item): item is ReactElement => Boolean(item));

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={order} strategy={rectSortingStrategy}>
        <div className={className}>
          {sortedItems.map((item) => {
            const id = getCleanKey(item.key);
            return (
              <SortableItem key={id} id={id}>
                {item}
              </SortableItem>
            );
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
}
