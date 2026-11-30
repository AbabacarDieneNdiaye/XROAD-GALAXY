import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@/i18n';
import { TopBar } from '@/components/hud/TopBar';
import { EncyclopediaPanel } from '@/components/panels/EncyclopediaPanel';
import { SecurityPanel } from '@/components/panels/SecurityPanel';
import { FlowSimulatorPanel } from '@/components/panels/FlowSimulatorPanel';
import { RequestLabPanel } from '@/components/panels/RequestLabPanel';
import { TroubleshootPanel } from '@/components/panels/TroubleshootPanel';
import { BuilderPanel } from '@/components/panels/BuilderPanel';
import { MonitoringPanel } from '@/components/panels/MonitoringPanel';
import { GovernancePanel } from '@/components/panels/GovernancePanel';
import { QuizModal } from '@/components/quiz/QuizModal';
import { useGalaxyStore } from '@/store/useGalaxyStore';
import { useQuizStore } from '@/store/useQuizStore';
import { useRequestLabStore } from '@/store/useRequestLabStore';
import { useTroubleshootStore } from '@/store/useTroubleshootStore';

describe('X-Road Galaxy UI components', () => {
  beforeEach(() => {
    useGalaxyStore.setState({
      mode: 'explore',
      language: 'en',
      selectedNodeId: 'central-server',
      securityLayer: 'all',
      activeScenarioId: 'rest-message-flow',
      flowStepIndex: 0,
      isFlowPlaying: false,
    });
    useQuizStore.setState({
      status: 'idle',
      answers: {},
      currentIndex: 0,
    });
  });

  it('renders TopBar and switches application modes', () => {
    render(<TopBar />);
    expect(screen.getByText('X-Road Galaxy')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Security|Sécurité/i }));
    expect(useGalaxyStore.getState().mode).toBe('security');
  });

  it('renders EncyclopediaPanel with selected Central Server details', () => {
    render(<EncyclopediaPanel />);
    expect(screen.getByText('Central Server')).toBeInTheDocument();
    expect(screen.getByText('EE-GALAXY')).toBeInTheDocument();
  });

  it('renders SecurityPanel and switches security layers', () => {
    render(<SecurityPanel />);
    fireEvent.click(screen.getByRole('button', { name: /^(Tunnel mTLS|mTLS Tunnel)$/i }));
    expect(useGalaxyStore.getState().securityLayer).toBe('mtls');
  });

  it('renders FlowSimulatorPanel and steps through REST flow', () => {
    render(<FlowSimulatorPanel />);
    expect(screen.getByText(/1\. Consumer IS sends REST request/i)).toBeInTheDocument();
    const nextBtn = screen.getByLabelText(/Next|Suivant/i);
    fireEvent.click(nextBtn);
    expect(useGalaxyStore.getState().flowStepIndex).toBe(1);
  });

  it('starts a quiz session in QuizModal', () => {
    render(<QuizModal />);
    fireEvent.click(screen.getByRole('button', { name: /Start Quiz|Lancer le Quiz/i }));
    expect(useQuizStore.getState().status).toBe('active');
  });

  it('executes a request in RequestLabPanel and shows status', () => {
    render(<RequestLabPanel />);
    fireEvent.click(screen.getByRole('button', { name: /Execute X-Road Request|Exécuter la requête X-Road/i }));
    expect(useRequestLabStore.getState().result).not.toBeNull();
    expect(screen.getByText(/200 OK/)).toBeInTheDocument();
  });

  it('renders TroubleshootPanel, reveals a hint, and diagnoses INC-01', () => {
    useTroubleshootStore.setState({
      activeIncidentId: 'fail-expired-auth',
      viewMode: 'challenge',
      revealedHints: {},
      selectedDiagnosis: {},
      remediatedMap: {},
      solvedIncidentIds: [],
    });
    render(<TroubleshootPanel />);
    expect(screen.getByText(/Server\.ClientProxy\.SslAuthenticationFailed/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Hint|indice/i }));
    expect(useTroubleshootStore.getState().revealedHints['fail-expired-auth']).toBe(1);
  });

  it('renders V3 Builder, Monitoring, and Governance panels cleanly', () => {
    const { unmount: u1 } = render(<BuilderPanel />);
    expect(screen.getByText(/FI-NORDIC/)).toBeInTheDocument();
    u1();

    const { unmount: u2 } = render(<MonitoringPanel />);
    expect(screen.getByText(/LIVE|DIRECT/)).toBeInTheDocument();
    u2();

    render(<GovernancePanel />);
    expect(screen.getByText(/GOV-01/)).toBeInTheDocument();
  });
});
