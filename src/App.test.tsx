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
});
