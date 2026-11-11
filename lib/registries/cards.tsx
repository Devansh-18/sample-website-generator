import React from 'react';
import { Card0 } from '@/components/cards/Card0';
import { Card1 } from '@/components/cards/Card1';
import { createCardSuite, CardSuite } from '@/components/cards/factory';
import {
  FeatureCardData,
  FeatureCardProps,
  FeatureCardComponent,
  TestimonialCardProps,
  TestimonialCardComponent,
  ProcessStepCardProps,
  ProcessStepCardComponent,
  StatCardProps,
  StatCardComponent,
  PillarCardProps,
  PillarCardComponent,
  TeamMemberCardProps,
  TeamMemberCardComponent,
  CardShellProps,
  CardShellComponent,
} from '@/components/cards/types';

export type {
  CardSuite,
  CardShellProps,
  CardShellComponent,
  FeatureCardData,
  FeatureCardProps,
  FeatureCardComponent,
  TestimonialCardProps,
  TestimonialCardComponent,
  ProcessStepCardProps,
  ProcessStepCardComponent,
  StatCardProps,
  StatCardComponent,
  PillarCardProps,
  PillarCardComponent,
  TeamMemberCardProps,
  TeamMemberCardComponent,
};

const card0Suite = createCardSuite(Card0);
const card1Suite = createCardSuite(Card1);

export const CardArtisanalMedia = card0Suite.FeatureCard;
export const Card0Testimonial = card0Suite.TestimonialCard;
export const Card0ProcessStep = card0Suite.ProcessStepCard;
export const Card0Stat = card0Suite.StatCard;
export const Card0Pillar = card0Suite.PillarCard;
export const Card0TeamMember = card0Suite.TeamMemberCard;
export { Card0, Card1 };

export interface CardPreset {
  id: string;
  name: string;
  component: FeatureCardComponent; // Primary feature card (backward compatibility)
  cards: CardSuite;                // Full suite of card representations
}

export const cardRegistry: Record<number, CardPreset> = {
  0: {
    id: 'card0',
    name: 'Artisanal Media Card (Equal Height & Micro-Lift)',
    component: card0Suite.FeatureCard,
    cards: card0Suite,
  },
  1: {
    id: 'card1',
    name: '3D Tactile Tilt Card (Dynamic Perspective & Glare)',
    component: card1Suite.FeatureCard,
    cards: card1Suite,
  },
};

/**
 * Retrieves the primary FeatureCard component for the given index.
 */
export function getCardByIndex(index: number): FeatureCardComponent {
  const preset = cardRegistry[index] || cardRegistry[0];
  return preset.component;
}

/**
 * Retrieves the full CardSuite (all card designs) for the given index.
 * Guarantees that whatever card preset is selected (Card0, Card1, etc.),
 * every card across the entire site renders from that active suite.
 */
export function getCardSuiteByIndex(index: number): CardSuite {
  const preset = cardRegistry[index] || cardRegistry[0];
  return preset.cards;
}

/**
 * Retrieves the CardPreset metadata and components for the given index.
 */
export function getCardPresetByIndex(index: number): CardPreset {
  return cardRegistry[index] || cardRegistry[0];
}
