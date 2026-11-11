import React from 'react';
import {
  FeatureItem,
  TestimonialItem,
  ProcessStepItem,
  StatMetricItem,
  PillarItem,
  TeamMemberItem,
} from '@/lib/contracts/business.contract';

/**
 * CardShellProps
 * Common interface implemented by all visual card preset containers (Card0, Card1, etc.).
 */
export interface CardShellProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
  glowEffect?: boolean;
}

export type CardShellComponent = React.ComponentType<CardShellProps>;

/* =========================================================================
   Domain Data & Component Types (Bound strictly to Central Contracts)
   ========================================================================= */

export type FeatureCardData = FeatureItem;

export interface FeatureCardProps {
  item: FeatureCardData;
  headingClass?: string;
}

export type FeatureCardComponent = React.ComponentType<FeatureCardProps>;

export interface TestimonialCardProps extends TestimonialItem {
  headingClass?: string;
}

export type TestimonialCardComponent = React.ComponentType<TestimonialCardProps>;

export interface ProcessStepCardProps extends ProcessStepItem {
  headingClass?: string;
}

export type ProcessStepCardComponent = React.ComponentType<ProcessStepCardProps>;

export interface StatCardProps extends StatMetricItem {
  description?: string;
  headingClass?: string;
  onPrimary?: boolean;
}

export type StatCardComponent = React.ComponentType<StatCardProps>;

export interface PillarCardProps extends PillarItem {
  headingClass?: string;
}

export type PillarCardComponent = React.ComponentType<PillarCardProps>;

export interface TeamMemberCardProps extends TeamMemberItem {
  headingClass?: string;
}

export type TeamMemberCardComponent = React.ComponentType<TeamMemberCardProps>;

export interface ContactCoordinateProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}
