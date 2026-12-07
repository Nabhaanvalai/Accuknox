import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import initialDashboard from './data/dashboard.json';

export const useDashboard = create(persist((set) => ({
  categories: initialDashboard.categories,
  addWidget: (categoryId, name, text) => {
    if (!name.trim() || !text.trim()) return;
    set((state) => ({
      categories: state.categories.map((category) => category.id === categoryId
        ? { ...category, widgets: [...category.widgets, {
          id: crypto.randomUUID(), name: name.trim(), text: text.trim(), visible: true,
        }] } : category),
    }));
  },
  setVisibility: (categoryId, widgetId, visible) => set((state) => ({
    categories: state.categories.map((category) => category.id === categoryId
      ? { ...category, widgets: category.widgets.map((widget) => widget.id === widgetId
        ? { ...widget, visible } : widget) } : category),
  })),
  saveSelection: (selection) => set((state) => ({
    categories: state.categories.map((category) => ({
      ...category,
      widgets: category.widgets.map((widget) => ({ ...widget, visible: selection[widget.id] ?? widget.visible })),
    })),
  })),
}), { name: 'cnapp-dashboard-v1' }));
