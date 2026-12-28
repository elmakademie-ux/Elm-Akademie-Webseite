import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button, Input, ProgressBar } from '@/components/ui';
import { toPercent } from '@/components/ui/progress-bar';
import { ProgressCard } from '@/features/progress/progress-card';

describe('Button', () => {
  test('calls onPress', async () => {
    const onPress = jest.fn();
    await render(<Button title="Weiter" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Weiter' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test.each([{ disabled: true }, { loading: true }])('ignores presses with %p', async (state) => {
    const onPress = jest.fn();
    await render(<Button title="Weiter" onPress={onPress} {...state} />);
    const button = screen.getByRole('button');
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
  });
});

describe('Input', () => {
  test('is found by its label and reports changes', async () => {
    const onChangeText = jest.fn();
    await render(<Input label="E-Mail" onChangeText={onChangeText} />);
    await fireEvent.changeText(screen.getByLabelText('E-Mail'), 'a@b.de');
    expect(onChangeText).toHaveBeenCalledWith('a@b.de');
  });

  test('shows the error instead of the hint', async () => {
    await render(<Input label="E-Mail" hint="Hinweis" error="Fehler" />);
    expect(screen.getByText('Fehler')).toBeOnTheScreen();
    expect(screen.queryByText('Hinweis')).toBeNull();
  });
});

describe('ProgressBar', () => {
  test.each([
    [-1, 0],
    [0.456, 46],
    [2, 100],
    [NaN, 0],
  ])('turns %p into %p percent', (value, percent) => {
    expect(toPercent(value)).toBe(percent);
  });

  test('exposes the value to screen readers', async () => {
    await render(<ProgressBar label="A1" value={0.5} />);
    expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ now: 50, text: '50 %' });
  });

  test('keeps missing data apart from 0 %', async () => {
    await render(<ProgressBar label="A1" value={null} />);
    expect(screen.getByText('Keine Daten')).toBeOnTheScreen();
    expect(screen.queryByTestId('progress-fill')).toBeNull();
  });
});

test('ProgressCard shows stored progress when there is some', async () => {
  await render(<ProgressCard progress={{ A1: 1, A2: 0.25, B1: 0, B2: 0 }} />);
  expect(screen.getByText('25 %')).toBeOnTheScreen();
  expect(screen.queryByText(/Noch keine Daten/)).toBeNull();
});
