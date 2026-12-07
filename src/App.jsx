import React, { useEffect, useRef, useState } from 'react';
import { useDashboard } from './store';

function WidgetManager({ categoryId, onClose, onAdded }) {
  const { categories, addWidget, saveSelection } = useDashboard();
  const [activeId, setActiveId] = useState(categoryId);
  const [selection, setSelection] = useState(() => Object.fromEntries(
    categories.flatMap((category) => category.widgets.map((widget) => [widget.id, widget.visible])),
  ));
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const dialog = useRef(null);
  const category = categories.find((item) => item.id === activeId);

  useEffect(() => {
    dialog.current.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  function createWidget(event) {
    event.preventDefault();
    if (!name.trim() || !text.trim()) {
      setError('Enter a widget name and widget text.');
      return;
    }
    saveSelection(selection);
    addWidget(activeId, name, text);
    onAdded(name.trim());
    onClose();
  }

  return (
    <dialog ref={dialog} className="drawer" aria-labelledby="manager-title" onCancel={onClose}>
      <header className="drawer-header">
        <h2 id="manager-title">Add Widget</h2>
        <button className="close-button" onClick={onClose} aria-label="Close widget manager">×</button>
      </header>
      <div className="drawer-body">
        <p>Personalise your dashboard by adding or selecting widgets.</p>
        <label htmlFor="category">Category</label>
        <select id="category" value={activeId} onChange={(event) => setActiveId(event.target.value)}>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <h3>Widgets in this category</h3>
        <p className="hint">Uncheck a widget to remove it. Check it again to restore it.</p>
        <div className="widget-list">
          {category.widgets.map((widget) => (
            <label className="check-row" key={widget.id}>
              <input type="checkbox" checked={selection[widget.id] ?? widget.visible}
                onChange={(event) => setSelection({ ...selection, [widget.id]: event.target.checked })} />
              <span>{widget.name}</span>
            </label>
          ))}
          {!category.widgets.length && <p>No widgets yet. Add your first one below.</p>}
        </div>
        <form id="new-widget" onSubmit={createWidget}>
          <h3>Create a widget</h3>
          <label htmlFor="widget-name">Widget name</label>
          <input id="widget-name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Security summary" />
          <label htmlFor="widget-text">Widget text</label>
          <textarea id="widget-text" required maxLength={2000} rows={4} value={text} onChange={(event) => setText(event.target.value)} placeholder="Enter the content for your widget" />
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" type="submit">Add widget</button>
        </form>
      </div>
      <footer className="drawer-footer">
        <button onClick={onClose}>Cancel</button>
        <button className="primary" onClick={() => { saveSelection(selection); onClose(); }}>Confirm selection</button>
      </footer>
    </dialog>
  );
}

export default function App() {
  const { categories, setVisibility } = useDashboard();
  const [query, setQuery] = useState('');
  const [managerCategory, setManagerCategory] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const search = query.trim().toLowerCase();
  const results = categories.flatMap((category) => category.widgets
    .filter((widget) => `${widget.name} ${widget.text}`.toLowerCase().includes(search))
    .map((widget) => ({ ...widget, categoryId: category.id, categoryName: category.name })));

  function card(widget, categoryId, categoryName) {
    return (
      <article className="widget" key={widget.id}>
        <div className="widget-heading">
          <h3>{widget.name}</h3>
          {widget.visible && <button className="remove-button" aria-label={`Remove ${widget.name}`}
            onClick={() => { setVisibility(categoryId, widget.id, false); setAnnouncement(`${widget.name} removed.`); }}>×</button>}
        </div>
        {categoryName && <span className="category-label">{categoryName}</span>}
        <p className="widget-text">{widget.text}</p>
        {!widget.visible && <button className="restore-button" onClick={() => {
          setVisibility(categoryId, widget.id, true); setAnnouncement(`${widget.name} restored.`);
        }}>Add to dashboard</button>}
      </article>
    );
  }

  return (
    <>
      <header className="topbar">
        <nav aria-label="Breadcrumb"><span>Home</span><span aria-hidden="true">›</span><strong>Dashboard V2</strong></nav>
        <div className="search-box">
          <label className="sr-only" htmlFor="search">Search all widgets</label>
          <input id="search" type="search" placeholder="Search all widgets…" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
      </header>
      <main>
        <div className="page-heading">
          <h1>CNAPP Dashboard</h1>
          <button onClick={() => setManagerCategory(categories[0].id)}>Add Widget <span aria-hidden="true">＋</span></button>
        </div>
        <p className="sr-only" role="status">{announcement}</p>
        {search ? <section aria-labelledby="search-title">
          <div className="section-heading"><h2 id="search-title">Search results ({results.length})</h2><button onClick={() => setQuery('')}>Clear search</button></div>
          <p className="hint">Results include removed widgets, which you can add back to the dashboard.</p>
          <div className="widget-grid">{results.map((widget) => card(widget, widget.categoryId, widget.categoryName))}</div>
          {!results.length && <p className="empty-state">No widgets match “{query}”. Try another name or text.</p>}
        </section> : categories.map((category) => (
          <section key={category.id} aria-labelledby={`heading-${category.id}`}>
            <h2 id={`heading-${category.id}`}>{category.name}</h2>
            <div className="widget-grid">
              {category.widgets.filter((widget) => widget.visible).map((widget) => card(widget, category.id))}
              <div className="add-card"><button onClick={() => setManagerCategory(category.id)} aria-label={`Add widget to ${category.name}`}><span aria-hidden="true">＋</span> Add Widget</button></div>
            </div>
          </section>
        ))}
      </main>
      {managerCategory && <WidgetManager categoryId={managerCategory} onClose={() => setManagerCategory(null)} onAdded={(name) => { setQuery(''); setAnnouncement(`${name} added.`); }} />}
    </>
  );
}
