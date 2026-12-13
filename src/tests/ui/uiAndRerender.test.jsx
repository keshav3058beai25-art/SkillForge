import React, { useState, useCallback } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import QuoteCard from '../../components/QuoteCard';
import ErrorBoundary from '../../components/ErrorBoundary';

describe('Navbar UI & Accessibility', () => {
  it('renders navigation links and toggles aria-expanded on mobile menu button', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const toggleBtn = screen.getByLabelText(/Toggle navigation menu/i);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');

    expect(screen.getByRole('link', { name: /Dashboard/i })).toHaveAttribute(
      'href',
      '/dashboard'
    );
    expect(screen.getByRole('link', { name: /Courses/i })).toHaveAttribute(
      'href',
      '/courses'
    );
  });
});

describe('QuoteCard UI & Offline Fallback', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('displays fallback quote gracefully when fetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Offline'));

    render(<QuoteCard />);

    await waitFor(() => {
      expect(
        screen.getByText(/Simplicity is the soul of efficiency/i)
      ).toBeInTheDocument();
    });
  });
});

describe('ErrorBoundary UI', () => {
  it('catches rendering errors and recovers when Try Again is clicked', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    let shouldThrow = true;
    function BuggyComponent() {
      if (shouldThrow) {
        throw new Error('Test render crash');
      }
      return <div>Recovered cleanly</div>;
    }

    render(
      <ErrorBoundary>
        <BuggyComponent />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByText('Test render crash')).toBeInTheDocument();

    shouldThrow = false;
    await user.click(screen.getByRole('button', { name: /Try Again/i }));
    expect(screen.getByText('Recovered cleanly')).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});

describe('React.memo & useCallback Re-render Optimization', () => {
  it('prevents memoized child from re-rendering when unrelated parent state changes', async () => {
    const user = userEvent.setup();
    let childRenderCount = 0;

    const MemoizedChild = React.memo(function MemoizedChild({ onAction, label }) {
      childRenderCount += 1;
      return (
        <button type="button" onClick={onAction}>
          {label}
        </button>
      );
    });

    function ParentDemo() {
      const [unrelatedCount, setUnrelatedCount] = useState(0);
      const stableCallback = useCallback(() => {}, []);

      return (
        <div>
          <span data-testid="parent-count">{unrelatedCount}</span>
          <button
            type="button"
            onClick={() => setUnrelatedCount((c) => c + 1)}
          >
            Increment Parent
          </button>
          <MemoizedChild onAction={stableCallback} label="Stable Child" />
        </div>
      );
    }

    render(<ParentDemo />);
    expect(childRenderCount).toBe(1);

    await user.click(screen.getByRole('button', { name: 'Increment Parent' }));
    await user.click(screen.getByRole('button', { name: 'Increment Parent' }));

    expect(screen.getByTestId('parent-count')).toHaveTextContent('2');
    // Child did NOT re-render because props (label, stableCallback) stayed identical
    expect(childRenderCount).toBe(1);
  });
});
