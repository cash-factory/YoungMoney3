import { useState, useEffect, useRef } from 'react';
import { ThemeProvider } from '@/context/ThemeProvider';
import { AuthProvider } from '@/context/AuthProvider';
import { useAuth } from '@/context/AuthContext';
import { Layout, type PageId } from '@/components/Layout';
import { PageExperience } from '@/components/PageExperience';
import { MediaLibraryPage } from '@/pages/MediaLibraryPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { TradesPage } from '@/pages/TradesPage';
import { CalendarPage } from '@/pages/CalendarPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { JournalPage } from '@/pages/JournalPage';
import { AIInsightsPage } from '@/pages/AIInsightsPage';
import { AuthPage } from '@/pages/AuthPage';
import { LandingPage } from '@/pages/LandingPage';
import { LivingDeskLandingPage } from '@/pages/LivingDeskLandingPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { TradingPlanPage } from '@/pages/TradingPlanPage';
import { GoalsPage } from '@/pages/GoalsPage';
import { RiskManagementPage } from '@/pages/RiskManagementPage';
import { MarketSessionsPage } from '@/pages/MarketSessionsPage';
import { SetupsPage } from '@/pages/SetupsPage';
import { StrategyTestingPage } from '@/pages/StrategyTestingPage';
import { ResourcesPage } from '@/pages/ResourcesPage';
import { NotesPage } from '@/pages/NotesPage';
import { StudyMaterialPage } from '@/pages/StudyMaterialPage';
import { BrokersChartingPage } from '@/pages/BrokersChartingPage';
import { WeeklyReviewsPage } from '@/pages/WeeklyReviewsPage';
import { StrategyLibraryPage } from '@/pages/StrategyLibraryPage';
import { AccountSettingsPage } from '@/pages/AccountSettingsPage';
import { AdminOperationsPage } from '@/pages/AdminOperationsPage';
import { LoadingSpinner } from '@/components/ui/Feedback';
import { supabase } from '@/lib/supabase';
import '@/decision-studio.css';
import '@/trading-semantic.css';
import '@/connection-hub.css';
import '@/copy-studio.css';
import '@/experience-refined.css';
import type { FastCapture } from '@/components/DecisionDesk';
import { SampleReplay } from '@/components/DecisionReplay';
import { QuickCaptureModal } from '@/components/QuickCaptureModal';
import { AppErrorBoundary } from '@/components/AppErrorBoundary';
import { reportDataError } from '@/lib/recovery';
import { Mt5Connections } from '@/components/Mt5Connections';
import { CopyStudioPage } from '@/pages/CopyStudioPage';
import { ActionFeedbackHost } from '@/lib/actionFeedback';
import { PlatformGuide } from '@/components/PlatformGuide';
import { guideShouldWelcome, writeGuideState } from '@/lib/platformGuide';

const PAGE_IDS: PageId[] = [
  'media', 'dashboard', 'trades', 'calendar', 'analytics', 'journal', 'ai',
  'trading-plan', 'goals', 'risk-management', 'market-sessions', 'setups', 'strategy-testing',
  'strategies', 'resources', 'notes', 'study-material', 'brokers-charting', 'weekly-reviews',
  'account-settings', 'admin-operations', 'mt5', 'copy-studio', 'workspace-setup',
];

function pageFromLocation(): PageId {
  const candidate = window.location.hash.slice(1);
  return PAGE_IDS.includes(candidate as PageId) ? candidate as PageId : 'dashboard';
}

function AppContent() {
  const { session, loading, profile, signOut } = useAuth();
  const [page, setPage] = useState<PageId>(pageFromLocation);
  const [dashboardSelection, setDashboardSelection] = useState<{ owner: string; account: string } | null>(null);
  const accountFilter = dashboardSelection && dashboardSelection.owner === session?.user.id
    ? dashboardSelection.account : 'all';
  const [quickCapture, setQuickCapture] = useState<{ mode: FastCapture; accountId?: string } | null>(null);
  const [sample,setSample]=useState(false);
  const openCapture = (mode: FastCapture) => setQuickCapture({
    mode, accountId: page === 'dashboard' && accountFilter !== 'all' ? accountFilter : undefined,
  });
  const [showLanding, setShowLanding] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return !/^#invite=review_[a-f0-9]{48}$/.test(window.location.hash) && !(params.get('from') === 'home-lab' && params.get('enter') === 'journal');
  });
  const [onboardingNeeded, setOnboardingNeeded] = useState<boolean | null>(null);
  const [onboardingError, setOnboardingError] = useState('');
  const [onboardingAttempt, setOnboardingAttempt] = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const guideAutoEvaluated = useRef<string | null>(null);
  const openGuide = () => { setQuickCapture(null); setGuideOpen(true); };

  useEffect(() => {
    const restorePageFromLocation = () => setPage(pageFromLocation());
    window.addEventListener('popstate', restorePageFromLocation);
    window.addEventListener('hashchange', restorePageFromLocation);
    return () => {
      window.removeEventListener('popstate', restorePageFromLocation);
      window.removeEventListener('hashchange', restorePageFromLocation);
    };
  }, []);

  const navigateToPage = (nextPage: PageId) => {
    if (nextPage !== page) {
      window.history.pushState({}, '', `#${nextPage}`);
      setPage(nextPage);
    }
  };

  useEffect(() => {
    if (!session?.user) {
      setQuickCapture(null);
      setDashboardSelection(null);
      setOnboardingNeeded(null);
      setOnboardingError('');
      return;
    }
    let cancelled = false;
    setOnboardingNeeded(null);
    setOnboardingError('');
    (async () => {
      const { count, error } = await supabase
        .from('trader_strategies')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', session.user.id);
      if (cancelled) return;
      if (error) {
        reportDataError('account setup', error);
        setOnboardingError(error.message);
      } else {
        setOnboardingNeeded(count === 0);
      }
    })();
    return () => { cancelled = true; };
  }, [session, onboardingAttempt]);

  // New accounts see the optional explorer once, only after session/profile and
  // setup checks resolve. Returning users can relaunch it from the dashboard.
  useEffect(() => {
    if (!session?.user) { setGuideOpen(false); return; }
    const userId = session.user.id;
    if (!profile || profile.id !== userId || onboardingNeeded === null || page !== 'dashboard') return;
    if (guideAutoEvaluated.current === userId) return;
    guideAutoEvaluated.current = userId;
    if (guideShouldWelcome(userId, profile.created_at || session.user.created_at)) setGuideOpen(true);
  }, [session?.user?.id, session?.user?.created_at, profile, onboardingNeeded, page]);

  if (loading) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <LoadingSpinner label="Loading..." />
      </div>
    );
  }

  const query = new URLSearchParams(window.location.search);
  const classic = query.get('homepage') === 'classic';
  if (showLanding && classic && query.get('from') === 'home-lab') {
    return <LegacyLabLink />;
  }
  if (showLanding && !session) {
    // Staging: use the approved Living Desk; retain the legacy homepage for rollback/QA.
    const enter = () => setShowLanding(false);
    return classic
      ? <LandingPage onEnter={enter} />
      : <LivingDeskLandingPage onEnter={enter} />;
  }

  if (!session) {
    return <AuthPage onBack={() => setShowLanding(true)} />;
  }

  if (profile?.account_status === 'suspended') {
    return <div className="min-h-screen bg-primary flex items-center justify-center p-5"><section role="alert" className="card max-w-lg p-6 text-center"><h1 className="text-lg font-bold">Account suspended</h1><p className="mt-2 text-sm text-secondary">This account is temporarily unavailable. Contact your administrator if you believe this is an error.</p><button className="btn-primary mt-5" onClick={() => signOut()}>Sign out</button></section></div>;
  }

  return (
    <Layout current={page} onNavigate={navigateToPage} onQuickAdd={() => openCapture('manual')} onOpenGuide={openGuide}>
      {onboardingError && <p role="alert" className="card p-3 mb-4 text-sm">Workspace setup could not be checked. <button className="btn-secondary" onClick={()=>setOnboardingAttempt(v=>v+1)}>Retry</button></p>}
      {onboardingNeeded && page !== 'workspace-setup' && <div className="card p-4 mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-secondary">Create your first strategy and risk settings when you’re ready.</p><button className="btn-secondary" onClick={()=>navigateToPage('workspace-setup')}>Set up workspace</button></div>}
      <PageExperience key={page} page={page}>
        {page === 'workspace-setup' && <OnboardingPage onComplete={()=>{setOnboardingNeeded(false);navigateToPage('dashboard');}} />}
        {page === 'media' && <MediaLibraryPage />}
        {page === 'dashboard' && <DashboardPage accountFilter={accountFilter}
          onAccountChange={account => setDashboardSelection({owner: session.user.id, account})}
          onOpenGuide={openGuide} onCapture={openCapture} openWeekly={()=>navigateToPage('weekly-reviews')}/>}
        {page === 'trades' && <TradesPage />}
        {page === 'calendar' && <CalendarPage />}
        {page === 'analytics' && <AnalyticsPage />}
        {page === 'journal' && <JournalPage />}
        {page === 'ai' && <AIInsightsPage />}
        {page === 'trading-plan' && <TradingPlanPage />}
        {page === 'goals' && <GoalsPage />}
        {page === 'risk-management' && <RiskManagementPage />}
        {page === 'market-sessions' && <MarketSessionsPage />}
        {page === 'setups' && <SetupsPage />}
        {page === 'strategy-testing' && <StrategyTestingPage />}
        {page === 'strategies' && <StrategyLibraryPage />}
        {page === 'resources' && <ResourcesPage />}
        {page === 'notes' && <NotesPage />}
        {page === 'study-material' && <StudyMaterialPage />}
        {page === 'brokers-charting' && <BrokersChartingPage />}
        {page === 'weekly-reviews' && <WeeklyReviewsPage />}
        {page === 'mt5' && <Mt5Connections />}
        {page === 'copy-studio' && <CopyStudioPage />}
        {page === 'account-settings' && <AccountSettingsPage />}
        {page === 'admin-operations' && (profile?.role === 'admin' && profile.account_status === 'active' ? <AdminOperationsPage /> : <p role="alert" className="card p-4">This area is reserved for the workspace administrator.</p>)}
      </PageExperience>
      {sample && <SampleReplay onClose={()=>setSample(false)}/>}
      {quickCapture && <QuickCaptureModal open initialMode={quickCapture.mode} initialAccountId={quickCapture.accountId} onClose={() => setQuickCapture(null)} />}
      <PlatformGuide onSample={()=>setSample(true)} open={guideOpen} userId={session.user.id} currentPage={page}
        onNavigate={navigateToPage}
        onDismiss={(completed, visited) => {
          writeGuideState(session.user.id, completed ? 'completed' : 'dismissed', visited, visited[visited.length - 1]);
          setGuideOpen(false);
        }} />
    </Layout>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppErrorBoundary>
          <AppContent />
          <ActionFeedbackHost />
        </AppErrorBoundary>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

function LegacyLabLink() {
  useEffect(() => { window.location.replace('/home-lab/?concept=04'); }, []);
  return <a href="/home-lab/?concept=04">YM-FX Classic</a>;
}
