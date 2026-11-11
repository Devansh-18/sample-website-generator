import React from 'react';
import {
  CardShellComponent,
  FeatureCardProps,
  TestimonialCardProps,
  ProcessStepCardProps,
  StatCardProps,
  PillarCardProps,
  TeamMemberCardProps,
} from './types';
import {
  FeatureCardView,
  TestimonialCardView,
  ProcessStepCardView,
  StatCardView,
  PillarCardView,
  TeamMemberCardView,
} from './views';

export interface CardSuite {
  Shell: CardShellComponent;
  FeatureCard: React.ComponentType<FeatureCardProps>;
  TestimonialCard: React.ComponentType<TestimonialCardProps>;
  ProcessStepCard: React.ComponentType<ProcessStepCardProps>;
  StatCard: React.ComponentType<StatCardProps>;
  PillarCard: React.ComponentType<PillarCardProps>;
  TeamMemberCard: React.ComponentType<TeamMemberCardProps>;
}

/**
 * createCardSuite
 *
 * Given any Card Preset Shell (Card0, Card1, etc.), dynamically constructs the complete
 * unified CardSuite. This achieves O(N + M) scalability:
 * - Every card type across all pages renders consistently from the selected CardShell.
 * - Adding a new card preset (Card1) requires writing ONLY 1 shell component.
 * - Adding a new domain card layout requires writing ONLY 1 content view.
 */
export function createCardSuite(CardShell: CardShellComponent): CardSuite {
  const FeatureCard = (props: FeatureCardProps) => (
    <CardShell className="h-full w-full">
      <FeatureCardView {...props} />
    </CardShell>
  );
  FeatureCard.displayName = 'FeatureCard';

  const TestimonialCard = (props: TestimonialCardProps) => (
    <CardShell className="h-full w-full">
      <TestimonialCardView {...props} />
    </CardShell>
  );
  TestimonialCard.displayName = 'TestimonialCard';

  const ProcessStepCard = (props: ProcessStepCardProps) => (
    <CardShell className="h-full w-full">
      <ProcessStepCardView {...props} />
    </CardShell>
  );
  ProcessStepCard.displayName = 'ProcessStepCard';

  const StatCard = (props: StatCardProps) => (
    <CardShell className="h-full w-full">
      <StatCardView {...props} />
    </CardShell>
  );
  StatCard.displayName = 'StatCard';

  const PillarCard = (props: PillarCardProps) => (
    <CardShell className="h-full w-full">
      <PillarCardView {...props} />
    </CardShell>
  );
  PillarCard.displayName = 'PillarCard';

  const TeamMemberCard = (props: TeamMemberCardProps) => (
    <CardShell className="h-full w-full">
      <TeamMemberCardView {...props} />
    </CardShell>
  );
  TeamMemberCard.displayName = 'TeamMemberCard';

  return {
    Shell: CardShell,
    FeatureCard,
    TestimonialCard,
    ProcessStepCard,
    StatCard,
    PillarCard,
    TeamMemberCard,
  };
}
