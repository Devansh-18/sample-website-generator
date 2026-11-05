import { HeritagePillButton, ButtonProps, ButtonComponent } from '@/components/buttons/Button0';

export type { ButtonProps, ButtonComponent };

export interface ButtonPreset {
  id: string;
  name: string;
  component: ButtonComponent;
}

export const buttonRegistry: Record<number, ButtonPreset> = {
  0: {
    id: 'btn0',
    name: 'Heritage Pill (Active Saffron)',
    component: HeritagePillButton,
  },
};

export function getButtonByIndex(index: number): ButtonComponent {
  const preset = buttonRegistry[index] || buttonRegistry[0];
  return preset.component;
}

export function getButtonPresetByIndex(index: number): ButtonPreset {
  return buttonRegistry[index] || buttonRegistry[0];
}

