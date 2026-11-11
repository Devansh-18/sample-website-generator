import { describe, it, expect } from 'vitest';
import React from 'react';
import {
  cardRegistry,
  getCardByIndex,
  getCardSuiteByIndex,
  getCardPresetByIndex,
} from '../lib/registries/cards';
import { createCardSuite } from '../components/cards/factory';
import { CardShellProps } from '../components/cards/types';
import { Card1 } from '../components/cards/Card1';

describe('Card Suite & Preset Registry Architecture', () => {
  it('registers Card 0 preset with full CardSuite and Shell', () => {
    const preset = getCardPresetByIndex(0);
    expect(preset).toBeDefined();
    expect(preset.id).toBe('card0');
    expect(preset.cards).toBeDefined();

    // Verify CardShell and all 6 domain card types exist in the suite
    expect(typeof preset.cards.Shell).toBe('function');
    expect(typeof preset.cards.FeatureCard).toBe('function');
    expect(typeof preset.cards.TestimonialCard).toBe('function');
    expect(typeof preset.cards.ProcessStepCard).toBe('function');
    expect(typeof preset.cards.StatCard).toBe('function');
    expect(typeof preset.cards.PillarCard).toBe('function');
    expect(typeof preset.cards.TeamMemberCard).toBe('function');
  });

  it('registers Card 1 preset (3D Tilt Card) with full CardSuite and Shell', () => {
    const preset = getCardPresetByIndex(1);
    expect(preset).toBeDefined();
    expect(preset.id).toBe('card1');
    expect(preset.cards).toBeDefined();
    expect(preset.cards.Shell).toBe(Card1);

    // Verify CardShell and all 6 domain card types exist in Card 1 suite
    expect(typeof preset.cards.FeatureCard).toBe('function');
    expect(typeof preset.cards.TestimonialCard).toBe('function');
    expect(typeof preset.cards.ProcessStepCard).toBe('function');
    expect(typeof preset.cards.StatCard).toBe('function');
    expect(typeof preset.cards.PillarCard).toBe('function');
    expect(typeof preset.cards.TeamMemberCard).toBe('function');
  });

  it('getCardSuiteByIndex(1) returns Card 1 suite and all 6 card components', () => {
    const suite = getCardSuiteByIndex(1);
    expect(suite).toBeDefined();
    expect(suite.Shell).toBe(Card1);
    expect(typeof suite.FeatureCard).toBe('function');
    expect(typeof suite.TestimonialCard).toBe('function');
    expect(typeof suite.ProcessStepCard).toBe('function');
    expect(typeof suite.StatCard).toBe('function');
    expect(typeof suite.PillarCard).toBe('function');
    expect(typeof suite.TeamMemberCard).toBe('function');
  });

  it('createCardSuite enables instant O(N+M) extensibility for future Card2..Card100', () => {
    function MockCardShell({ children }: CardShellProps) {
      return React.createElement('div', { className: 'card-mock' }, children);
    }

    const generatedSuite = createCardSuite(MockCardShell);
    expect(generatedSuite).toBeDefined();
    expect(generatedSuite.Shell).toBe(MockCardShell);
    expect(typeof generatedSuite.FeatureCard).toBe('function');
    expect(typeof generatedSuite.TestimonialCard).toBe('function');
    expect(typeof generatedSuite.ProcessStepCard).toBe('function');
    expect(typeof generatedSuite.StatCard).toBe('function');
    expect(typeof generatedSuite.PillarCard).toBe('function');
    expect(typeof generatedSuite.TeamMemberCard).toBe('function');
  });

  it('safely falls back to default preset on out-of-bound index', () => {
    const outOfBoundsSuite = getCardSuiteByIndex(999);
    expect(outOfBoundsSuite).toBeDefined();
    expect(outOfBoundsSuite).toEqual(cardRegistry[0].cards);

    const outOfBoundsComponent = getCardByIndex(999);
    expect(outOfBoundsComponent).toBe(cardRegistry[0].component);
  });
});
