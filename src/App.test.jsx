// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { useDashboard } from './store';
import data from './data/dashboard.json';

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  useDashboard.setState({ categories: structuredClone(data.categories) });
});
afterEach(cleanup);

describe('dashboard requirements', () => {
  it('renders every category and visible widget from the JSON', () => {
    render(<App />);
    for (const category of data.categories) {
      expect(screen.getByRole('heading', { name: category.name })).toBeTruthy();
      for (const widget of category.widgets) expect(screen.getByRole('heading', { name: widget.name })).toBeTruthy();
    }
  });

  it('adds trimmed name and text to the chosen category and persists it', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Add widget to CWPP Dashboard' }));
    await user.type(screen.getByLabelText('Widget name'), '  New alert  ');
    await user.type(screen.getByLabelText('Widget text'), '  Test content  ');
    await user.click(screen.getByRole('button', { name: 'Add widget', exact: true }));
    const section = screen.getByRole('region', { name: 'CWPP Dashboard' });
    expect(within(section).getByRole('heading', { name: 'New alert' })).toBeTruthy();
    expect(within(section).getByText('Test content')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    const saved = JSON.parse(localStorage.getItem('cnapp-dashboard-v1'));
    expect(saved.state.categories[1].widgets.at(-1).name).toBe('New alert');
    useDashboard.setState({ categories: [] });
    localStorage.setItem('cnapp-dashboard-v1', JSON.stringify(saved));
    await useDashboard.persist.rehydrate();
    expect(useDashboard.getState().categories[1].widgets.at(-1).text).toBe('Test content');
  });

  it('removes via cross, finds removed widgets in search and restores them', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Remove Cloud Accounts', exact: true }));
    expect(screen.queryByRole('heading', { name: 'Cloud Accounts', exact: true })).toBeNull();
    await user.type(screen.getByRole('searchbox'), 'CLOUD ACCOUNTS');
    expect(screen.getByRole('heading', { name: 'Cloud Accounts', exact: true })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Add to dashboard' }));
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByRole('heading', { name: 'Cloud Accounts', exact: true })).toBeTruthy();
  });

  it('confirms checkbox changes across categories and allows restoration', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Add widget to CSPM Executive Dashboard' }));
    await user.click(screen.getByRole('checkbox', { name: 'Cloud Accounts', exact: true }));
    await user.selectOptions(screen.getByLabelText('Category'), 'cwpp');
    await user.click(screen.getByRole('checkbox', { name: 'Workload Alerts' }));
    await user.click(screen.getByRole('button', { name: 'Confirm selection' }));
    expect(screen.queryByRole('heading', { name: 'Cloud Accounts', exact: true })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Workload Alerts' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Add widget to CWPP Dashboard' }));
    await user.click(screen.getByRole('checkbox', { name: 'Workload Alerts' }));
    await user.click(screen.getByRole('button', { name: 'Confirm selection' }));
    expect(screen.getByRole('heading', { name: 'Workload Alerts' })).toBeTruthy();
  });

  it('discards unconfirmed changes on cancel', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Add widget to Registry Scan' }));
    await user.click(screen.getByRole('checkbox', { name: 'Image Security Issues' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('heading', { name: 'Image Security Issues' })).toBeTruthy();
  });

  it('searches text across categories and handles no results', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('searchbox'), 'security review');
    expect(screen.getByRole('heading', { name: 'Image Security Issues' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Cloud Accounts', exact: true })).toBeNull();
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'nothing-matches-this');
    expect(screen.getByText(/No widgets match/)).toBeTruthy();
  });

  it('rejects whitespace-only content', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Add widget to Registry Scan' }));
    await user.type(screen.getByLabelText('Widget name'), '   ');
    await user.type(screen.getByLabelText('Widget text'), '   ');
    await user.click(screen.getByRole('button', { name: 'Add widget', exact: true }));
    expect(screen.getByRole('alert').textContent).toBe('Enter a widget name and widget text.');
    expect(useDashboard.getState().categories[2].widgets).toHaveLength(2);
  });
});
