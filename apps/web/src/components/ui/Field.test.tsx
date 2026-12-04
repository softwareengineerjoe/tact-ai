import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Field, Input } from './Field';

describe('Field', () => {
  it('wires label, hint and error to the control', () => {
    render(
      <Field label='Title' required hint='Short and clear.' error='Title is required'>
        {(control) => <Input {...control} />}
      </Field>,
    );
    const input = screen.getByLabelText(/Title/);
    expect(input).toBeRequired();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Short and clear. Title is required');
  });

  it('does not mark a valid field invalid', () => {
    render(<Field label='Notes' optional>{(c) => <Input {...c} />}</Field>);
    expect(screen.getByLabelText(/Notes/)).not.toHaveAttribute('aria-invalid');
    expect(screen.getByText('(optional)')).toBeInTheDocument();
  });
});
