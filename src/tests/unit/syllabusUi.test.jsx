import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useDebounce } from '../../hooks/useDebounce';
import { validateRegistrationForm, hasFormErrors } from '../../utils/validation';
import Modal from '../../components/ui/Modal';
import Tabs from '../../components/ui/Tabs';
import Pagination from '../../components/ui/Pagination';
import { ToastProvider, useToast } from '../../context/ToastContext';

describe('useDebounce hook', () => {
  it('delays value updates until after the specified delay', () => {
    vi.useFakeTimers();

    function DebounceProbe({ value }) {
      const debounced = useDebounce(value, 300);
      return <span data-testid="debounced">{debounced}</span>;
    }

    const { rerender } = render(<DebounceProbe value="rea" />);
    expect(screen.getByTestId('debounced')).toHaveTextContent('rea');

    rerender(<DebounceProbe value="react" />);
    expect(screen.getByTestId('debounced')).toHaveTextContent('rea');

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByTestId('debounced')).toHaveTextContent('react');

    vi.useRealTimers();
  });
});

describe('validateRegistrationForm', () => {
  it('returns field errors for invalid inputs and mismatched passwords', () => {
    const errors = validateRegistrationForm({
      fullName: 'Jo',
      email: 'invalid-email',
      password: 'weak',
      confirmPassword: 'different',
      track: '',
      agreeTerms: false,
    });

    expect(hasFormErrors(errors)).toBe(true);
    expect(errors.fullName).toMatch(/at least 3 characters/i);
    expect(errors.email).toMatch(/valid email/i);
    expect(errors.password).toMatch(/at least 8 characters/i);
    expect(errors.confirmPassword).toMatch(/do not match/i);
    expect(errors.track).toMatch(/select a preferred/i);
    expect(errors.agreeTerms).toMatch(/must agree/i);
  });

  it('passes when all registration fields are valid', () => {
    const errors = validateRegistrationForm({
      fullName: 'Keshav Sharma',
      email: 'keshav@college.edu',
      password: 'Password1',
      confirmPassword: 'Password1',
      track: 'Frontend',
      agreeTerms: true,
    });

    expect(hasFormErrors(errors)).toBe(false);
  });
});

describe('Modal component', () => {
  it('renders when open and closes on button click or Escape key', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Modal isOpen={true} onClose={onClose} title="Confirm Action">
        <p>Are you sure?</p>
      </Modal>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Close modal/i }));
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe('Tabs component', () => {
  it('switches tab panels and updates aria-selected', async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        tabs={[
          { id: 'one', label: 'First Tab', content: <div>First Content</div> },
          { id: 'two', label: 'Second Tab', content: <div>Second Content</div> },
        ]}
      />
    );

    expect(screen.getByText('First Content')).toBeInTheDocument();
    const secondTab = screen.getByRole('tab', { name: 'Second Tab' });
    await user.click(secondTab);

    expect(secondTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Second Content')).toBeInTheDocument();
  });
});

describe('Pagination component', () => {
  it('calls onPageChange and disables boundary buttons appropriately', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <Pagination
        currentPage={1}
        totalPages={3}
        onPageChange={onPageChange}
        totalItems={12}
      />
    );

    expect(screen.getByRole('button', { name: /Prev/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Next/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});

describe('ToastProvider', () => {
  it('displays and dismisses toast notifications', async () => {
    const user = userEvent.setup();

    function ToastTrigger() {
      const { showToast } = useToast();
      return (
        <button type="button" onClick={() => showToast('Saved item!', 'success', 0)}>
          Notify
        </button>
      );
    }

    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByText('Saved item!')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Dismiss notification/i }));
    expect(screen.queryByText('Saved item!')).not.toBeInTheDocument();
  });
});
