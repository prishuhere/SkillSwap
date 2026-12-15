import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { App } from './App';
import { STUDENT_ROLL_NUMBER } from './config';

describe('SkillSwap App UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders header, roll number, hero, rule strip, and marketplace offers', () => {
    render(<App />);
    expect(screen.getAllByText(new RegExp(`Roll No:`)).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(new RegExp(STUDENT_ROLL_NUMBER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Teach what you know. Learn what you need.')).toBeInTheDocument();
    expect(screen.getByText('My Sessions (2/3)')).toBeInTheDocument();
    expect(screen.getAllByText('Fully Booked').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('TypeScript & React State Patterns')).toBeInTheDocument();
  });

  it('supports combined search, category, and level filters', () => {
    render(<App />);
    const search = screen.getByLabelText('Search Skills or Mentors');
    fireEvent.change(search, { target: { value: 'Priya' } });
    expect(screen.getByText('Figma Design Systems & Tokens')).toBeInTheDocument();
    expect(screen.queryByText('TypeScript & React State Patterns')).not.toBeInTheDocument();

    const levelSelect = screen.getByLabelText('Level');
    fireEvent.change(levelSelect, { target: { value: 'Beginner' } });
    expect(screen.getByText('Accessible UI & Color Contrast Audit')).toBeInTheDocument();
    expect(screen.queryByText('Figma Design Systems & Tokens')).not.toBeInTheDocument();
  });

  it('switches demo member, displays self-booking block, and resets demo', () => {
    render(<App />);

    // Self-booking block for Aarav on his own offer
    const ownOfferButtons = screen.getAllByRole('button', {
      name: /Your Offer \(Booking Blocked\)/i,
    });
    fireEvent.click(ownOfferButtons[0]);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'You cannot book your own skill offer.'
    );

    // Switch to Priya Nair
    const switcher = screen.getByLabelText(/Active Member:/i);
    fireEvent.change(switcher, { target: { value: 'mem-priya' } });
    expect(screen.getByText('My Sessions (1/3)')).toBeInTheDocument();

    // Reset Demo
    fireEvent.click(screen.getByRole('button', { name: /Reset Demo/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Demo data reset to the initial seeded state in localStorage.'
    );
    expect(screen.getByText('My Sessions (2/3)')).toBeInTheDocument();
  });

  it('opens Settings modal for Instagram-style switching, dark mode, CSV export, and rules', () => {
    render(<App />);

    // Low-credit callout visible on Marketplace for Aarav (2 Cr < 5)
    expect(screen.getByText(/Low Credit Balance \(2 Cr\)/i)).toBeInTheDocument();

    // Open Settings modal
    fireEvent.click(screen.getByRole('button', { name: /Settings/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent('Roll No: 2601030028');
    expect(dialog).toHaveTextContent('Priya Nair');

    // Toggle Dark Mode and verify persistence
    fireEvent.click(screen.getByRole('button', { name: /Dark Mode/i }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('skillswap_theme_v1')).toBe('dark');

    // Export CSV
    fireEvent.click(screen.getByRole('button', { name: /Export CSV/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Exported 3 ledger entries for Aarav Sharma/i);

    // Switch account from Settings (Instagram-style Switch button)
    const switchButtons = screen.getAllByRole('button', { name: /^Switch$/i });
    fireEvent.click(switchButtons[0]); // Priya Nair
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Switched active member to Priya Nair');
    expect(screen.getByText('My Sessions (1/3)')).toBeInTheDocument();

    // Verify Credit Wallet displays How to Earn & Recover Credits callout
    fireEvent.click(screen.getByRole('button', { name: /Credit Wallet/i }));
    expect(screen.getByText('How to Earn & Recover Credits')).toBeInTheDocument();
  });

  it('renders live clock and direct Google Calendar links in header and sessions', () => {
    render(<App />);
    expect(screen.getByLabelText('Current local date and time')).toBeInTheDocument();
    const headerCalLink = screen.getByRole('link', { name: /Google Calendar/i });
    expect(headerCalLink).toHaveAttribute('href', 'https://calendar.google.com/calendar/u/0/r');

    fireEvent.click(screen.getByRole('button', { name: /My Sessions \(2\/3\)/i }));
    const addEventLinks = screen.getAllByRole('link', { name: /Add to Google Calendar/i });
    expect(addEventLinks.length).toBeGreaterThanOrEqual(1);
    expect(addEventLinks[0].getAttribute('href')).toContain(
      'https://calendar.google.com/calendar/render?action=TEMPLATE'
    );

    // Quick Light/Dark toggle directly below the live clock
    fireEvent.click(screen.getByRole('button', { name: 'Dark theme' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Light theme' }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
