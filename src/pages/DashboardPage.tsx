import { accountLedger, tradeCurrency } from '@/lib/tradeFinance';
import { dateKeyInTimeZone } from '@/lib/riskMetrics';
import { pnlTone, signedMoney } from '@/lib/tradingTone';
import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import '@/dashboard-studio.css';
import { Wallet, Target, TrendingUp, Flame, Activity, BarChart3, ChevronDown, Plus, ArrowUpRight, ArrowDownRight, Minus, Star, Clock, Eye, AlertCircle, Compass } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { useAllTestTrades, useBacktests, useForwardTrades, useTestSessions, useTrades, useTradingAccounts, useTradingAccountAdjustments } from '@/hooks/useData';
import { useAuth } from '@/context/AuthContext';
import { computeDashboardStats, equityCurveData, dailyPnlData, formatPercent, formatDateTime, groupByPair } from '@/lib/utils';
import { StatCard } from '@/components/ui/StatCard';
import { LoadingSpinner, EmptyState } from '@/components/ui/Feedback';
import { Modal } from '@/components/ui/Modal';
import { AccountMonitor } from '@/components/AccountMonitor';
import { TradeForm } from '@/components/TradeForm';
import { ThemedSelect } from '@/components/ThemedSelect';
import { TradeCalculator } from '@/components/TradeCalculator';
import { ActivityHeatmap } from '@/components/ActivityHeatmap';
import { Achievements } from '@/components/Achievements';
import { MoodTracker } from '@/components/MoodTracker';
import { StrategyEdgeScore } from '@/components/StrategyEdgeScore';
import { RiskGuardian } from '@/components/RiskGuardian';
import { RiskSettingsModal } from '@/components/RiskSettingsModal';
import { TradeAttachments } from '@/components/TradeAttachments';
import { RichLifecycleAnalytics } from '@/components/RichLifecycleAnalytics';
import { useMt5Lifecycles } from '@/hooks/useMt5Lifecycles';
import { useRiskSettings, useChecklist, useTradingPlans } from '@/hooks/useData';
import type { Trade, TradeInput, RiskSettingsInput } from '@/lib/types';
import { subDays, format } from 'date-fns';

import { DecisionDesk, PerformancePin, type FastCapture } from '@/components/DecisionDesk';
import { AdaptiveTradingDesk, modeDestination, modeFromSection, type DeskMode } from '@/components/AdaptiveTradingDesk';
import { PersonalTradingPatterns } from '@/components/PersonalTradingPatterns';
import { readPreference, savePreference } from '@/lib/browserPreferences';
import { useDecisionReviews } from '@/hooks/useDecisionReviews';
import { replayTargets, referenceFor, entryFacts, type ReplayTarget } from '@/lib/decisionReplay';
import { TradeReplay } from '@/components/DecisionReplay';
import { announceAction } from '@/lib/actionFeedback';
import { recommendDeskFocus } from '@/lib/adaptiveIntelligence';
import { useImprovementExperiments } from '@/hooks/useImprovementExperiments';
interface DashboardProps {
  accountFilter: string;
  onAccountChange: (account: string) => void;
  onOpenGuide?: () => void;
  onCapture: (mode: FastCapture) => void;
  openWeekly: () => void;
}
export function DashboardPage({ accountFilter, onAccountChange, onOpenGuide, onCapture, openWeekly }: DashboardProps) {
  const { user } = useAuth();
  const { trades: liveTrades, loading, loadError, asOf, addTrade } = useTrades(user?.id);
  const { positions: lifecyclePositions, loading: lifecyclesLoading } = useMt5Lifecycles(user?.id);
  const { rows: decisionReviews, error: decisionError, loading: reviewsLoading } = useDecisionReviews(user?.id);
  const { studies: improvementStudies } = useImprovementExperiments(user?.id);
  const { accounts } = useTradingAccounts(user?.id);
  const { adjustments } = useTradingAccountAdjustments(user?.id);
  const { backtests } = useBacktests(user?.id);
  const { forwardTrades } = useForwardTrades(user?.id);
  const { sessions } = useTestSessions(user?.id);
  const { trades: loggedTestTrades } = useAllTestTrades(user?.id);
  const { settings, saveSettings } = useRiskSettings(user?.id);
  const { plans } = useTradingPlans(user?.id);
  const { checklist, addChecklistItem, deleteChecklistItem } = useChecklist(user?.id);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [linkedReplay, setLinkedReplay] = useState<ReplayTarget | null>(null);
  const [showRiskSettings, setShowRiskSettings] = useState(false);
  const [showRecentOutcomes, setShowRecentOutcomes] = useState(false);
  const [tradeOrigin, setTradeOrigin] = useState('all');
  const [source, setSource] = useState<'live' | 'backtest' | 'forward'>('live');
  const pinKey='ymfx:opening-performance:'+user?.id;
  const deskKey='ymfx:desk-opening:'+user?.id;
  const [pinned,setPinned]=useState(()=>readPreference(pinKey)==='1');
  const [preferredDesk,setPreferredDesk]=useState<DeskMode|null>(()=>{
    const stored=readPreference(deskKey);
    return stored==='prepare'||stored==='capture'||stored==='review'||stored==='analyze' ? stored : null;
  });
  const [selectedSection, setSelectedSection] = useState(preferredDesk?modeDestination[preferredDesk]:pinned?'performance':'overview');
  const activeSection = source !== 'live' && selectedSection === 'risk' ? 'overview' : selectedSection;
  useEffect(() => {
    if(!user?.id || loading || lifecyclesLoading) return;
    const handoffKey='ymfx:replay-open:v1:'+user.id;
    let reference='';
    try { reference=sessionStorage.getItem(handoffKey)||''; }
    catch { return; }
    if(!reference) return;
    try { sessionStorage.removeItem(handoffKey); } catch { /* optional browser state */ }
    const target=replayTargets(liveTrades,lifecyclePositions)
      .find(item=>referenceFor(item)===reference);
    if(!target) {
      announceAction('warning','The original trade or position is not available in this journal. Its experiment link is retained.');
      return;
    }
    const originAccount=entryFacts(target).account;
    if(originAccount && accountFilter!=='all' && accountFilter!==originAccount)
      onAccountChange(originAccount);
    setSource('live');
    setSelectedSection('recent');
    setLinkedReplay(target);
  },[user?.id,loading,lifecyclesLoading,liveTrades,lifecyclePositions,accountFilter,onAccountChange]);
  const sections = [
    { id: 'overview', label: 'Overview', description: 'Your account snapshot and the figures that matter today.' },
    ...(source === 'live' ? [{ id: 'risk', label: 'Risk & rules', description: 'Protect your capital. Review limits and the plan before your next trade.' }] : []),
    { id: 'performance', label: 'Performance', description: 'Read your results over time and understand the shape of your progress.' },
    { id: 'recent', label: 'Recent trades', description: 'Review your latest decisions, one trade at a time.' },
    { id: 'deep-dive', label: 'Deep dive', description: 'Explore consistency, behavior, milestones and tools for your next review.' },
  ];
  const selectAdjacentSection = (event: KeyboardEvent<HTMLElement>) => {
    const index = sections.findIndex(section => section.id === activeSection);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? sections.length - 1
      : event.key === 'ArrowRight' ? (index + 1) % sections.length
        : event.key === 'ArrowLeft' ? (index - 1 + sections.length) % sections.length : null;
    if (next == null) return;
    event.preventDefault();
    setSelectedSection(sections[next].id);
    document.getElementById(`dashboard-tab-${sections[next].id}`)?.focus();
  };

  const account = accounts.find(a => a.id === accountFilter) || null;
  const filteredLifecyclePositions = useMemo(() =>
    source === 'live' && tradeOrigin !== 'manual' ?
      lifecyclePositions.filter(row => accountFilter === 'all' || row.account_id === accountFilter) : [],
    [lifecyclePositions,accountFilter,source,tradeOrigin]);
  const accountPlan = plans.find(plan => plan.id === account?.default_plan_id) || null;
  const sessionSourceTrades = useMemo(() => loggedTestTrades.flatMap(test => {
    const session = sessions.find(s => s.id === test.session_id);
    if (!session || (source === 'backtest' ? session.test_type !== 'backtest' : session.test_type !== 'forward_test')) return [];
    return [toDashboardTrade({
      id: `test-${test.id}`, account_id: test.account_id || session.account_id || null,
      pair: session.instrument || 'Test instrument', direction: test.direction,
      entry_price: test.entry_price, exit_price: test.exit_price,
      pnl: test.pnl, pips: 0, outcome: test.outcome,
      entry_time: test.entry_time || test.created_at, exit_time: test.exit_time,
    })];
  }), [loggedTestTrades, sessions, source]);
  const sourceTrades = useMemo(() => {
    if (source === 'live') return liveTrades;
    if (source === 'forward') return [
      ...sessionSourceTrades,
      ...forwardTrades.map(t => toDashboardTrade({
        id: `forward-${t.id}`, account_id: t.account_id || null, pair: t.instrument,
        direction: t.direction, entry_price: t.entry_price, exit_price: t.exit_price,
        pnl: t.pnl || 0, pips: t.pips || 0,
        outcome: t.pnl == null ? null : t.pnl > 0 ? 'win' : t.pnl < 0 ? 'loss' : 'breakeven',
        entry_time: t.entry_time || t.created_at, exit_time: t.exit_time,
        status: t.status === 'closed' ? 'closed' : 'open',
      })),
    ];
    const summaryTrades = backtests.flatMap(test => (test.trades || []).map((t, index) => toDashboardTrade({
      id: `backtest-${test.id}-${index}`, account_id: test.account_id || null, pair: test.instrument,
      direction: t.direction, entry_price: t.entry_price, exit_price: t.exit_price,
      pnl: t.pnl, pips: t.pips, outcome: t.outcome, entry_time: t.entry_time, exit_time: t.exit_time,
    })));
    return [...sessionSourceTrades, ...summaryTrades];
  }, [source, liveTrades, sessionSourceTrades, forwardTrades, backtests]);
  const trades = useMemo(() => sourceTrades.filter(t =>
    (accountFilter === 'all' || t.account_id === accountFilter)
    && (source !== 'live' || tradeOrigin === 'all' || (t.trade_source || 'manual') === tradeOrigin)
  ), [sourceTrades, accountFilter, source, tradeOrigin]);

  type Summary = {account_id:string|null;currency:string;origin:string;profit:string;trades:number};
  const [summaries,setSummaries]=useState<{at:number;rows:Summary[]}|null>(null);
  useEffect(()=>{
    if(!asOf) return;
    const cancel=new AbortController();
    fetch('/api/account-summaries',{signal:cancel.signal}).then(async reply=>{
      if(!reply.ok) return;
      const result=await reply.json();
      if(!cancel.signal.aborted && Array.isArray(result.rows)) setSummaries({at:asOf,rows:result.rows});
    }).catch(()=>{ /* The already-loaded journal provides the fallback below. */ });
    return ()=>cancel.abort();
  },[asOf]);
  const currencyTotals = useMemo(() => {
    const totals = new Map<string, number>();
    if(source==='live' && summaries && summaries.at===asOf){
      for(const row of summaries.rows) if((accountFilter==='all'||row.account_id===accountFilter) && (tradeOrigin==='all'||row.origin===tradeOrigin)) totals.set(row.currency,(totals.get(row.currency) || 0)+Number(row.profit));
      return [...totals.entries()];
    }
    trades.filter(t => t.status === 'closed').forEach(t => {
      const currency = tradeCurrency(t, accounts);
      totals.set(currency, (totals.get(currency) || 0) + t.pnl);
    });
    return [...totals.entries()];
  }, [trades, accounts, source, summaries, asOf, accountFilter,tradeOrigin]);
  const mixedCurrencyView = currencyTotals.length > 1;
  const currency = currencyTotals[0]?.[0] || account?.base_currency || 'USD';
  const formatAccountMoney = (value: number, currency: string) => /^[A-Z]{3}$/.test(currency) ? new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value) : value.toFixed(2) + ' (currency needs review)';
  const formatCurrency = (value: number) => formatAccountMoney(value, currency);
  const ledger = account ? accountLedger(account, liveTrades, adjustments) : null;
  const currentBalance = ledger?.balance ?? null;
  const accountPnl = ledger?.profit ?? 0;
  const challengeProgress = account?.challenge_target_pct && account.balance > 0 ? Math.max(0, Math.min(100, accountPnl / (account.balance * account.challenge_target_pct / 100) * 100)) : 0;
  const accountTodayPnl = account ? liveTrades.filter(t => t.account_id === account.id && t.status === 'closed' && t.exit_time && dateKeyInTimeZone(t.exit_time, account.challenge_reset_timezone || 'UTC') === dateKeyInTimeZone(new Date(), account.challenge_reset_timezone || 'UTC')).reduce((sum, t) => sum + t.pnl, 0) : 0;
  const balancesByCurrency = useMemo(() => accounts.filter(a => a.is_active).reduce((groups, a) => {
    const balance = accountLedger(a, liveTrades, adjustments).balance;
    groups.set(a.base_currency, (groups.get(a.base_currency) || 0) + balance);
    return groups;
  }, new Map<string, number>()), [accounts, liveTrades, adjustments]);

  const stats = useMemo(() => computeDashboardStats(trades), [trades]);
  const equity = useMemo(() => equityCurveData(trades), [trades]);

  const last7Days = useMemo(() => {
    const end = new Date();
    const start = subDays(end, 6);
    const days: Date[] = [];
    for (let d = start; d <= end; d = new Date(d.getTime() + 86400000)) days.push(d);
    return dailyPnlData(trades, days);
  }, [trades]);

  const topPairs = useMemo(() => groupByPair(trades).slice(0, 5), [trades]);
  const recentTrades = useMemo(() => [...trades].sort((a,b) =>
    Date.parse(b.entry_time) - Date.parse(a.entry_time)).slice(0, 6), [trades]);
  const openInView = trades.filter(t=>t.status==='open').length;
  const pendingReviewCount = useMemo(()=>{
    const seen = new Set(decisionReviews.map(row=>row.reference));
    return replayTargets(trades,filteredLifecyclePositions).filter(target=>!seen.has(referenceFor(target))).length;
  },[decisionReviews,trades,filteredLifecyclePositions]);
  const selectedMode = modeFromSection(activeSection);
  const deskRecommendation = useMemo(() => {
    const matchedReviews=decisionReviews.filter(row=>accountFilter==='all'||row.account_id===accountFilter);
    const recent=matchedReviews.filter(row=>{
      const when=Date.parse(row.entry_time);
      return Number.isFinite(when) && when<=Date.now() && when>=Date.now()-30*86400000;
    });
    const assessed=recent.filter(row=>['followed','changed'].includes(row.pre_reveal_at && row.pre_reveal_verdict || row.verdict || ''));
    return recommendDeskFocus({
      hasAccounts: accountFilter==='all' ? accounts.length>0 : Boolean(account),
      hasPlan: account ? Boolean(account.default_plan_id || plans.length) : plans.length>0,
      hasRiskSettings: Boolean(settings),
      pendingReviews:pendingReviewCount,
      reviewed:matchedReviews.length,
      sealedReviews:matchedReviews.filter(row=>row.pre_reveal_at && row.pre_reveal_verdict).length,
      recentAssessed:assessed.length,
      recentChanged:assessed.filter(row=>(row.pre_reveal_at && row.pre_reveal_verdict || row.verdict)==='changed').length,
      activeExperiments:improvementStudies.filter(study=>study.status==='active'
        && (accountFilter==='all'||!study.account_id||study.account_id===accountFilter)).length,
      evidenceAvailable:!decisionError && !reviewsLoading,
    });
  },[accounts,account,accountFilter,plans,settings,pendingReviewCount,decisionReviews,improvementStudies,decisionError,reviewsLoading]);
  const chooseDesk = (mode: DeskMode) => setSelectedSection(modeDestination[mode]);
  const startDeskTask = (mode: DeskMode) => {
    chooseDesk(mode);
    window.requestAnimationFrame(() => {
      const section = document.getElementById(mode === 'review' ? 'ym-recent' : 'ym-personal-patterns');
      if (!section) return;
      section.focus({ preventScroll: true });
      section.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    });
  };
  const pinDesk = (mode: DeskMode|null) => {
    setPreferredDesk(mode);
    savePreference(deskKey,mode||'');
    if(mode) {setPinned(false);savePreference(pinKey,'0');}
  };
  const openLaboratory = () => {
    if(user?.id) {
      try {sessionStorage.setItem('ymfx:lab-view:v1:'+user.id,'1');}
      catch { /* Navigation remains available without browser storage. */ }
    }
    window.location.hash='strategy-testing';
  };

  const handleSubmit = async (data: TradeInput) => {
    await addTrade(data);
    setShowAdd(false);
  };

  const handleSaveRiskSettings = async (input: RiskSettingsInput) => {
    await saveSettings(input);
  };

  if (loading) return <LoadingSpinner label="Loading your dashboard..." />;

  if (loadError && !asOf) return <p role="alert">Trade history unavailable. Risk figures will appear after the next successful refresh.</p>;
  return (
    <div className="ym-dashboard">
      {loadError && <p role="alert" className="ym-dash-history-alert">Trade history unavailable. Showing figures last refreshed {new Date(asOf!).toLocaleString()}.</p>}

      <div className="ym-dash-heading ym-dash-heading--illustrated" id="ym-overview">
        <img className="ym-dash-heading-art" src="/assets/page-art/dashboard.svg" alt="" aria-hidden="true" loading="eager" decoding="async" width="960" height="540" />
        <div className="min-w-0 ym-dash-heading-copy">
          <p className="ym-dash-eyebrow">Trading desk</p>
          <h1>Trading overview</h1>
          <p>Review your results. Plan your next decision.</p>
        </div>
        <div className="ym-dash-heading-actions">
          <button type="button" onClick={onOpenGuide} className="ym-dash-guide-launch" aria-label="Explore platform features">
            <Compass size={17} /> Explore features <span className="ym-dash-guide-live">22 stops</span>
          </button>
          <button type="button" onClick={() => setShowAdd(true)} className="btn-primary ym-dash-new-trade">
            <Plus size={18} /> Add trade
          </button>
        </div>
      </div>



      <div className="ym-dash-controls card" role="group" aria-label="Performance filters">
        <div className="ym-dash-filter">
          <span>Trading account</span>
          <ThemedSelect label="Trading account" value={accountFilter} onChange={onAccountChange}
            options={[{value:'all',label:'All accounts',description:'Review every journal account'},
              ...accounts.map(item=>({value:item.id,label:`${item.name} · ${item.base_currency}`,description:'Journal account'}))]} />
        </div>
        <div className="ym-dash-filter">
          <span>Performance view</span>
          <ThemedSelect label="Performance view" value={source}
            onChange={value=>{
              setSource(value as 'live'|'backtest'|'forward');
              if (value !== 'live' && selectedSection === 'risk') setSelectedSection('overview');
            }}
            options={[{value:'live',label:'Recorded trades',description:'Broker imports and manual entries'},
              {value:'backtest',label:'Backtest results',description:'Historical strategy experiments'},
              {value:'forward',label:'Forward test results',description:'Practice and simulated trades'}]} />
        </div>
        {source === 'live' ? <div className="ym-dash-filter">
          <span>Trade origin</span>
          <ThemedSelect label="Trade origin" value={tradeOrigin} onChange={setTradeOrigin}
            options={[{value:'all',label:'All sources',description:'Manual entries and MT5 imports'},
              {value:'manual',label:'Manual entries',description:'Trades recorded in the journal'},
              {value:'mt5',label:'MT5 imports',description:'Trades captured from the connector'}]} />
        </div> : <div className="ym-dash-filter-note">Practice results are separate from recorded account balances.</div>}
      </div>

      {<section className="ym-dash-pulse" aria-label="Filtered performance at a glance">
        {source==='live' && <button type="button" className="ym-precision-balance-pulse" data-tone="neutral" onClick={()=>setSelectedSection('overview')} aria-label="Open calculated journal balance">
          <span className="ym-pulse-label"><Wallet size={14}/> JOURNAL BALANCE</span>
          <strong className="ym-pulse-number">{account ? formatAccountMoney(currentBalance??0,account.base_currency) : balancesByCurrency.size===1 ? formatAccountMoney([...balancesByCurrency.values()][0],[...balancesByCurrency.keys()][0]) : balancesByCurrency.size>1?'By currency':'No accounts'}</strong>
          <span className="ym-pulse-foot">Calculated ledger · not live equity</span>
        </button>}

        <button type="button" data-tone={mixedCurrencyView?'neutral':pnlTone(stats.totalPnl)}
          onClick={()=>setSelectedSection('performance')} aria-label="Open net realized performance">
          <span className="ym-pulse-label"><Wallet size={14} /> NET CLOSED RESULT</span>
          <strong className="ym-pulse-number">{mixedCurrencyView?'By currency':signedMoney(stats.totalPnl,formatCurrency(stats.totalPnl))}</strong>
          <span className="ym-pulse-foot">{mixedCurrencyView?'Select an account to see one currency':'Realized trades · selected filters'}</span>
        </button>
        <button type="button" data-tone="positive" onClick={()=>setSelectedSection('recent')} aria-label="Review winning trades">
          <span className="ym-pulse-label"><ArrowUpRight size={14} /> WINS</span>
          <strong className="ym-pulse-number">{stats.wins}</strong>
          <span className="ym-pulse-foot">Closed with profit</span>
        </button>
        <button type="button" data-tone="negative" onClick={()=>setSelectedSection('recent')} aria-label="Review losing trades">
          <span className="ym-pulse-label"><ArrowDownRight size={14} /> LOSSES</span>
          <strong className="ym-pulse-number">{stats.losses}</strong>
          <span className="ym-pulse-foot">Closed with loss</span>
        </button>
        <button type="button" data-tone="pending" onClick={()=>setSelectedSection('recent')} aria-label="Review recent trades">
          <span className="ym-pulse-label"><Clock size={14} /> OPEN TRADES</span>
          <strong className="ym-pulse-number">{openInView}</strong>
          <span className="ym-pulse-foot">No realized outcome yet</span>
        </button>
      </section>}

      {(trades.some(t=>t.status==='closed' && (!t.exit_time || tradeCurrency(t,accounts)==='Unknown' || t.realized_r == null)) || (account?.broker_balance != null && (!account.broker_balance_at || Date.now()-Date.parse(account.broker_balance_at)>120000))) && <aside className="ym-dash-data-quality" aria-label="Dashboard data quality" role="status">
        {trades.some(t=>t.status==='closed' && (!t.exit_time || tradeCurrency(t,accounts)==='Unknown' || t.realized_r == null)) && <details className="ym-dash-quality-notice"><summary><AlertCircle size={16} aria-hidden="true" /><span><strong>Some trade data needs review</strong><small>Daily risk and R figures may be incomplete.</small></span><ChevronDown size={15} aria-hidden="true" /></summary><p>Some closed trades need review for close time, currency or initial risk. Daily risk and R statistics may be incomplete.</p></details>}
        {account?.broker_balance != null && (!account.broker_balance_at || Date.now()-Date.parse(account.broker_balance_at)>120000) && <details className="ym-dash-quality-notice"><summary><Clock size={16} aria-hidden="true" /><span><strong>Broker balance is a last-known snapshot</strong><small>Check the latest sync before making trading decisions.</small></span><ChevronDown size={15} aria-hidden="true" /></summary><p>Broker balance is a last-known snapshot, not a live quote. Check MT5 Connections for its latest sync before making trading decisions.</p></details>}
      </aside>}

      {source === 'live' && <AdaptiveTradingDesk
        mode={selectedMode}
        preferred={preferredDesk}
        suggested={deskRecommendation.mode}
        suggestionReason={deskRecommendation.reason}
        suggestionBasis={deskRecommendation.basis}
        onSelect={chooseDesk}
        onStart={startDeskTask}
        onPin={pinDesk}
        onCapture={onCapture}
        onOpenGuide={() => onOpenGuide?.()}
        onOpenWeekly={openWeekly}
        onOpenRisk={() => {chooseDesk('prepare');setShowRiskSettings(true);}}
        onOpenLab={openLaboratory}
        activeExperiments={improvementStudies.filter(study=>study.status==='active'
          && (accountFilter==='all'||!study.account_id||study.account_id===accountFilter)).length}
        pendingReviews={pendingReviewCount}
        accountName={account?.name || 'All accounts'}
        tradesRecorded={trades.length}
      />}

      <nav className="ym-dash-jump" role="tablist" aria-label="Dashboard sections" onKeyDown={selectAdjacentSection}>
        {sections.map((section, index) => (
          <button type="button" key={section.id} id={`dashboard-tab-${section.id}`} role="tab"
            aria-selected={activeSection === section.id} aria-controls={`dashboard-panel-${section.id}`}
            tabIndex={activeSection === section.id ? 0 : -1} onClick={() => setSelectedSection(section.id)}>
            <span aria-hidden="true" className="ym-dash-tab-number">0{index + 1}</span>{section.label}
          </button>
        ))}
      </nav>
      <div key={activeSection} className="ym-dash-focus-panel" role="tabpanel" tabIndex={0}
        id={`dashboard-panel-${activeSection}`} aria-labelledby={`dashboard-tab-${activeSection}`}>
        <p className="ym-dash-focus-description">{sections.find(section => section.id === activeSection)?.description}</p>
      {source==='live' && <PerformancePin pinned={pinned} onChange={()=>{savePreference(pinKey,pinned?'0':'1');setPinned(!pinned);if(!pinned){setPreferredDesk(null);savePreference(deskKey,'');}}}/>}
      {activeSection === 'overview' && <>
      {source==='live' && <DecisionDesk trades={trades} positions={filteredLifecyclePositions} account={account} accounts={accounts} onCapture={onCapture} openWeekly={openWeekly}/>}
      <section className="ym-dash-balance" aria-label="Account and trading result">
        <div className="ym-dash-balance-main">
          <p className="ym-dash-kicker">{source === 'live' ? 'ACCOUNT SNAPSHOT' : 'PRACTICE PERFORMANCE'}</p>
          <h2>{account?.name || (source === 'live' ? 'All trading accounts' : source === 'backtest' ? 'Backtest workspace' : 'Forward testing')}</h2>
          {source === 'live' ? (
            account ? (
              <>
                <p className="ym-dash-measure-label">Calculated account balance</p>
                <p className="ym-dash-balance-number">{formatAccountMoney(currentBalance ?? 0, account.base_currency)}</p>
                <p className="ym-dash-balance-hint">Opening balance + all realized trades and cash adjustments. Not a live broker quote.</p>
              </>
            ) : balancesByCurrency.size ? (
              <>
                <p className="ym-dash-measure-label">Account balances · by currency</p>
                <div className="ym-dash-balances">
                  {Array.from(balancesByCurrency).map(([code, amount]) => <strong key={code}>{formatAccountMoney(amount, code)}</strong>)}
                </div>
                <p className="ym-dash-balance-hint">Balances stay separate across currencies and accounts.</p>
              </>
            ) : (
              <>
                <p className="ym-dash-balance-number">No accounts yet</p>
                <p className="ym-dash-balance-hint">Create a journal account to see its balance. You can still add a trade.</p>
              </>
            )
          ) : (
            <>
              <p className="ym-dash-measure-label">Net result · closed test trades</p>
              <p className="ym-dash-balance-number">{mixedCurrencyView ? 'By currency' : formatCurrency(stats.totalPnl)}</p>
              <p className="ym-dash-balance-hint">Simulation results are separate from recorded account balances.</p>
            </>
          )}
          <div className="ym-dash-balance-foot">
            <span>{account ? 'ACCOUNT SELECTED' : 'ALL ACCOUNTS'}</span>
            <span>{source === 'live' ? 'JOURNAL VIEW' : source === 'backtest' ? 'BACKTEST VIEW' : 'FORWARD TEST VIEW'}</span>
          </div>
        </div>
        <div className="ym-dash-result">
          <div className="ym-dash-result-heading">
            <span>Realized trading result</span>
            <span className="ym-dash-result-period">Current filters</span>
          </div>
          <p className={stats.totalPnl < 0 && !mixedCurrencyView ? 'ym-dash-result-value is-negative' : 'ym-dash-result-value'}
            data-neutral={mixedCurrencyView || stats.totalPnl===0}>
            {mixedCurrencyView ? 'By currency' : signedMoney(stats.totalPnl,formatCurrency(stats.totalPnl))}
          </p>
          {mixedCurrencyView ? (
            <div className="ym-dash-currency-results">
              {currencyTotals.map(([code, amount]) => (
                <div key={code}><span>{code}</span><strong className={amount < 0 ? 'is-negative' : ''} data-neutral={amount===0}>{signedMoney(amount,formatAccountMoney(amount, code))}</strong></div>
              ))}
            </div>
          ) : (
            <p className="ym-dash-result-description">Closed trades only. Results use the selected account and trade source.</p>
          )}
          <div className="ym-dash-result-stats">
            <div><span>Win rate</span><strong>{formatPercent(stats.winRate)}</strong></div>
            <div><span>Closed trades</span><strong>{stats.totalTrades}</strong></div>
          </div>
        </div>
      </section>

      {source === 'live' && account && (account.broker_balance != null || account.broker_equity != null) &&
        <section className="card p-4 sm:p-5 mb-6" aria-label="Broker reported snapshots">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
            <div><p className="ym-dash-kicker">BROKER SNAPSHOT / CAPTURE HEALTH</p><h2 className="text-sm font-semibold mt-1">Last MT5 account snapshot</h2></div>
            <span className="badge badge-neutral">{account.broker_balance_at && Date.now()-Date.parse(account.broker_balance_at)<120000 ? 'Recent observation' : 'Stale or unknown freshness'}</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-lg bg-secondary p-3">
              <p className="text-xs text-muted">Broker-reported balance</p>
              <p className="font-mono text-lg font-bold mt-2">{account.broker_balance == null ? 'Unavailable' : formatAccountMoney(account.broker_balance, account.base_currency)}</p>
              <p className="text-xs text-muted mt-1">As of {account.broker_balance_at ? new Date(account.broker_balance_at).toLocaleString() : 'unknown'}</p>
            </div>
            <div className="rounded-lg bg-secondary p-3">
              <p className="text-xs text-muted">Broker-reported equity</p>
              <p className="font-mono text-lg font-bold mt-2">{account.broker_equity == null ? 'Unavailable' : formatAccountMoney(account.broker_equity, account.base_currency)}</p>
              <p className="text-xs text-muted mt-1">As of {account.broker_equity_at ? new Date(account.broker_equity_at).toLocaleString() : 'unknown'}</p>
            </div>
          </div>
          <p className="text-xs text-muted mt-3">Last reported broker values are snapshots, not live streaming quotes. Review MT5 Connections for sync health and unfinished history.</p>
        </section>}
      {source === 'live' && activeSection === 'overview' && <AccountMonitor accountId={accountFilter}/>}
      {filteredLifecyclePositions.length > 0 && <div className="mb-6">
        <RichLifecycleAnalytics positions={filteredLifecyclePositions} compact />
      </div>}


      </>}

      {activeSection === 'risk' && source === 'live' && <section id="ym-risk" className="ym-dash-section">
        <div className="ym-dash-section-title">
          <div><p className="ym-dash-kicker">CAPITAL PRESERVATION</p><h2>Risk &amp; trading rules</h2></div>
          <span>Review limits before the next trade</span>
        </div>
        <div className="ym-dash-risk-area">
          <RiskGuardian trades={liveTrades} settings={settings} account={account} plan={accountPlan} onConfigure={() => setShowRiskSettings(true)} />
        </div>
      {source === 'live' && account?.account_type === 'propfirm' && <div className="card p-4 mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">Challenge progress</h3><span className="text-xs text-muted">Resets daily at midnight {account.challenge_reset_timezone || 'UTC'}</span></div>
        {account.challenge_target_pct != null ? <><div className="flex items-center justify-between text-xs"><span className="text-secondary">Profit target · {account.challenge_target_pct}%</span><strong>{challengeProgress.toFixed(0)}% complete</strong></div><div className="h-2 rounded-full bg-secondary overflow-hidden"><div className="h-full rounded-full bg-orange-500 transition-[width]" style={{ width: `${challengeProgress}%` }} /></div></> : <p className="text-xs text-muted">Set a profit target in account settings to track challenge progress.</p>}
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs"><span>Today: <strong className={`ym-market-${pnlTone(accountTodayPnl)}`}>{formatAccountMoney(accountTodayPnl, account.base_currency)}</strong>{account.daily_loss_limit_pct != null && <> · Daily loss limit {formatAccountMoney(account.balance * account.daily_loss_limit_pct / 100, account.base_currency)}</>}</span><span>Current balance: <strong>{formatAccountMoney(currentBalance || 0, account.base_currency)}</strong>{account.max_loss_limit_pct != null && <> · Max loss limit {formatAccountMoney(account.balance * account.max_loss_limit_pct / 100, account.base_currency)}</>}</span></div>
        {(account.daily_loss_limit_pct != null && accountTodayPnl <= -(account.balance * account.daily_loss_limit_pct / 100) || account.max_loss_limit_pct != null && accountPnl <= -(account.balance * account.max_loss_limit_pct / 100)) && <p role="alert" className="text-xs font-semibold text-error-500">One of this account’s configured loss limits has been reached or exceeded.</p>}
      </div>}

      {source === 'live' && account && accountPlan && <div className="card p-4 mb-6 space-y-1">
        <p className="text-sm font-semibold">Plan guardrails · {accountPlan.title}</p>
        <p className="text-xs text-secondary">
          Default plan limits: {accountPlan.max_risk_per_trade_pct ?? 'not set'}% risk / trade · {accountPlan.max_daily_loss_pct ?? 'not set'}% daily loss · {accountPlan.max_drawdown_pct ?? 'not set'}% max drawdown. Account and prop-firm limits are separate.
        </p>
        {accountPlan.max_daily_loss_pct != null && accountTodayPnl <= -(account.balance * accountPlan.max_daily_loss_pct / 100) && <p role="alert" className="text-xs font-semibold text-error-500">The default plan’s daily loss limit has been reached or exceeded.</p>}
      </div>}


      </section>}

      {activeSection === 'performance' && <section className="ym-dash-section" id="ym-performance">
      <div className="ym-dash-section-title">
        <div><p className="ym-dash-kicker">AT A GLANCE</p><h2>Key performance</h2></div>
        <span>Closed trades · selected view</span>
      </div>
      <div className="ym-dash-metric-grid">
        <StatCard label="Net P&L" value={mixedCurrencyView ? 'By currency' : signedMoney(stats.totalPnl,formatCurrency(stats.totalPnl))}
          icon={<Wallet size={19} />} trend={mixedCurrencyView ? 'neutral' : stats.totalPnl >= 0 ? 'up' : 'down'}
          trendValue={mixedCurrencyView ? 'See the currency breakdown above' : String(stats.totalTrades) + ' closed trades'} accent="blue" />
        <StatCard label="Win rate" value={formatPercent(stats.winRate)} icon={<Target size={19} />}
          sublabel={stats.wins + ' wins · ' + stats.losses + ' losses · ' + stats.breakevens + ' break-even'} accent="amber" />
        <StatCard label="Closed trades" value={String(stats.totalTrades)} icon={<Activity size={19} />}
          sublabel={String(trades.filter(item => item.status === 'open').length) + ' open trades in this view'} accent="emerald" />
        <StatCard label="Profit factor"
          value={mixedCurrencyView ? 'Choose account' : stats.profitFactor === Infinity ? '∞' : stats.profitFactor.toFixed(2)}
          icon={<TrendingUp size={19} />}
          sublabel={mixedCurrencyView ? 'Not combined across currencies' : stats.totalTrades === 0 ? 'No closed trades yet' : 'Expectancy: ' + formatCurrency(stats.expectancy)}
          accent="blue" />
      </div>

        <div className="ym-dash-section-title">
          <div><p className="ym-dash-kicker">PERFORMANCE REVIEW</p><h2>Performance trends</h2></div>
          <span>Results from closed trades</span>
        </div>
      <div className="ym-dash-charts grid grid-cols-1 xl:grid-cols-5 gap-4 mb-6">
        <div className="ym-dash-chart-card card p-4 sm:p-5 xl:col-span-3">
          <h3 className="text-sm font-semibold mb-1">Cumulative closed P&amp;L</h3><p className="ym-dash-chart-caption">Running total of closed-trade results—not account equity or live balance.</p>
          {mixedCurrencyView ? <p className="py-20 text-center text-sm text-muted">Select one account to view cumulative closed P&L. Results in different currencies cannot be combined.</p> : equity.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={equity} margin={{ left: -10, right: 10, top: 5, bottom: 0 }}>
                <defs>
                  <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={stats.totalPnl<0?'var(--ym-loss)':'var(--ym-gain)'} stopOpacity={0.23} />
                    <stop offset="100%" stopColor={stats.totalPnl<0?'var(--ym-loss)':'var(--ym-gain)'} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} width={50} tickFormatter={value => Number(value).toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 1 })} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, fontSize: 12 }}
                  formatter={(v) => [formatCurrency(Number(v)), 'Cumulative P&L']}
                />
                <Area type="monotone" dataKey="equity" stroke={stats.totalPnl<0?'var(--ym-loss)':'var(--ym-gain)'} strokeWidth={2.5} fill="url(#equityGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon={<TrendingUp size={40} />} title="No equity data yet" message="Add your first trade to see your equity curve grow over time." />
          )}
        </div>

        <div className="ym-dash-chart-card card p-4 sm:p-5 xl:col-span-2">
          <h3 className="text-sm font-semibold mb-1">Last 7 days</h3><p className="ym-dash-chart-caption">Realized daily P&amp;L for current filters.</p>
          {mixedCurrencyView ? <p className="py-20 text-center text-sm text-muted">Choose one account to compare daily P&amp;L in a single currency.</p> : last7Days.some(d => d.trades > 0) ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={last7Days} margin={{ left: -10, right: 10, top: 5, bottom: 0 }}>
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} width={50} tickFormatter={value => Number(value).toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 1 })} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, fontSize: 12 }}
                  formatter={(v, _name, p) => [formatCurrency(Number(v)), `P&L (${p.payload.trades} trades)`]}
                />
                <Bar dataKey="pnl" radius={[6, 6, 0, 0]}>
                  {last7Days.map((d, i) => (
                    <Cell key={i} fill={d.pnl > 0 ? 'var(--ym-gain)' : d.pnl<0?'var(--ym-loss)':'var(--text-muted)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon={<Activity size={40} />} title="No recent activity" message="Your daily P&L will appear here once you start logging trades." />
          )}
        </div>
      </div>

      </section>

      }

      {activeSection === 'recent' && <section className="ym-dash-section" id="ym-recent" tabIndex={-1}>
      {source==='live' && <DecisionDesk trades={trades} positions={filteredLifecyclePositions}
        account={account} accounts={accounts} onCapture={onCapture} openWeekly={openWeekly}/>}
        <div className="ym-dash-section-title">
          <div><p className="ym-dash-kicker">THE LEDGER</p><h2>Recent trades</h2></div>
          <div className="ym-dash-recent-controls">
            {source==='live' && <button type="button" className="btn-secondary ym-dash-outcome-toggle"
              aria-pressed={showRecentOutcomes} onClick={() => setShowRecentOutcomes(v => !v)}>
              <Eye size={15} /> {showRecentOutcomes ? 'Hide financial outcomes' : 'Reveal financial outcomes'}
            </button>}
            <span>{source==='live' && !showRecentOutcomes ? 'Financial outcomes hidden for a more impartial review' : 'Open a trade to review its details'}</span>
          </div>
        </div>
      <div className="ym-dash-recent-card card p-4 sm:p-5">
        {recentTrades.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-muted uppercase tracking-wide border-b border-themed">
                  <th className="text-left py-2 px-2 font-medium">Date</th>
                  <th className="text-left py-2 px-2 font-medium">Pair</th>
                  <th className="text-left py-2 px-2 font-medium">Dir</th>
                  <th className="text-left py-2 px-2 font-medium">Outcome</th>
                  <th className="text-right py-2 px-2 font-medium">P&L</th>
                  <th className="text-right py-2 px-2 font-medium">Pips</th>
                  <th className="text-right py-2 px-2 font-medium">View</th>
                </tr>
              </thead>
              <tbody>
                {recentTrades.map(t => (
                  <tr key={t.id} className="border-b border-themed/50 hover:bg-secondary transition-colors" data-result={source==='live' && !showRecentOutcomes && t.status!=='open'?'concealed':t.status==='open'?'open':t.pnl>0?'win':t.pnl<0?'loss':'neutral'}>
                    <td className="py-2.5 px-2 text-xs text-muted">{formatDateTime(t.entry_time)}</td>
                    <td className="py-2.5 px-2 font-mono font-semibold">{t.pair}</td>
                    <td className="py-2.5 px-2">
                      <span className="ym-direction-tag" data-side={t.direction}>
                        {t.direction === 'long' ? 'Long' : 'Short'}
                      </span>
                    </td>
                    <td className="py-2.5 px-2">
                      {t.status === 'open' ? (
                        <span className="ym-market-chip" data-tone="pending">
                          <Clock size={12} /> Open
                        </span>
                      ) : source==='live' && !showRecentOutcomes ? (
                        <span className="ym-market-chip" data-tone="neutral">Concealed</span>
                      ) : (
                        <span className="ym-market-chip" data-tone={pnlTone(t.pnl)}>
                          {t.pnl>0 ? <ArrowUpRight size={12} /> : t.pnl<0 ? <ArrowDownRight size={12} /> : <Minus size={12} />}
                          {t.pnl>0?'Win':t.pnl<0?'Loss':'Break-even'}
                        </span>
                      )}
                    </td>
                    <td className={`py-2.5 px-2 text-right font-semibold ym-market-value ym-market-${source==='live' && !showRecentOutcomes?'neutral':pnlTone(t.pnl,t.status==='open')}`}>
                      {t.status === 'open' ? 'Pending' : source==='live' && !showRecentOutcomes ? 'Hidden' : signedMoney(t.pnl,mixedCurrencyView ? formatAccountMoney(t.pnl, tradeCurrency(t, accounts)) : account ? formatAccountMoney(t.pnl, account.base_currency) : formatCurrency(t.pnl))}
                    </td>
                    <td className={`py-2.5 px-2 text-right ym-market-value text-xs ym-market-${source==='live' && !showRecentOutcomes?'neutral':pnlTone(t.pips,t.status==='open')}`}>{t.status==='open'?'—':source==='live' && !showRecentOutcomes?'Hidden':(t.pips>0?'+':'')+(t.pips?.toFixed(1)||'0.0')}</td>
                    <td className="py-2.5 px-2 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedTrade(t)}
                        className="btn-ghost p-1.5"
                        aria-label={`View ${t.pair} trade details`}
                        title={source==='live' && !showRecentOutcomes?'View trade details, including financial outcome':'View trade details'}
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<Plus size={36} />} title="No trades yet" message="Click 'Add Trade' to log your first trade and start building your journal." />
        )}
      </div>

      </section>

      }

      {activeSection === 'deep-dive' && <details className="ym-dash-details" id="ym-deep-dive" open>
        <summary className="ym-dash-details-trigger">
          <span className="ym-dash-detail-icon"><BarChart3 size={19} /></span>
          <span className="ym-dash-detail-copy"><strong>Deep-dive analytics &amp; tools</strong><small>Streaks, best days, trade calculator, heatmap and coaching insights</small></span>
          <span className="ym-dash-expand-label">Explore insights</span>
          <ChevronDown className="ym-dash-detail-chevron" size={20} aria-hidden="true" />
        </summary>
        <div className="ym-dash-details-body">
          {source==='live' && <PersonalTradingPatterns owner={user?.id} trades={trades}
            accountId={accountFilter} accountName={account?.name}
            onReview={() => chooseDesk('review')} onOpenLab={openLaboratory}/>}
          <div className="ym-dash-section-title"><div><p className="ym-dash-kicker">DEEPER METRICS</p><h2>Consistency &amp; edge</h2></div></div>
          <div className="ym-dash-average-win">
            <StatCard label="Average winning trade" value={mixedCurrencyView ? 'By currency' : formatCurrency(stats.avgWin)}
              icon={<TrendingUp size={19} />}
              sublabel={mixedCurrencyView ? 'Select a single currency for averages' : 'Average loss: ' + formatCurrency(stats.avgLoss)}
              accent="emerald" />
          </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard
          label="Current Streak"
          value={stats.currentStreak.type === 'none' ? '—' : `${stats.currentStreak.count} ${stats.currentStreak.type === 'win' ? 'Wins' : 'Losses'}`}
          icon={<Flame size={20} className={stats.currentStreak.type === 'win' ? 'text-success-500' : stats.currentStreak.type === 'loss' ? 'text-error-500' : 'text-muted'} />}
          accent={stats.currentStreak.type === 'loss' ? 'rose' : 'amber'}
        />
        <StatCard
          label="Max Consecutive Wins"
          value={String(stats.maxConsecutiveWins)}
          icon={<ArrowUpRight size={20} className="text-success-500" />}
          accent="emerald"
        />
        <StatCard
          label="Max Consecutive Losses"
          value={String(stats.maxConsecutiveLosses)}
          icon={<ArrowDownRight size={20} className="text-error-500" />}
          accent="rose"
        />
        <StatCard
          label="Avg Risk : Reward"
          value={stats.avgRiskReward > 0 ? `1:${stats.avgRiskReward.toFixed(2)}` : '—'}
          icon={<Star size={20} className="text-amber-500" />}
          accent="amber"
        />
      </div>

          <div className="ym-dash-section-title"><div><p className="ym-dash-kicker">PRACTICAL TOOLS</p><h2>Trade calculator</h2></div></div>
      {/* Trade Calculator */}
      <div className="mb-6">
        <TradeCalculator trades={liveTrades} adjustments={adjustments} />
      </div>

          <div className="ym-dash-section-title"><div><p className="ym-dash-kicker">THE DETAILS</p><h2>Patterns &amp; behavior</h2></div></div>
      {/* Best/Worst day + Top pairs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {mixedCurrencyView ? <div className="card p-5"><h3 className="text-sm font-semibold mb-4">Currency Breakdown</h3><div className="space-y-2">{currencyTotals.length ? currencyTotals.map(([currency, pnl]) => <div key={currency} className="flex items-center justify-between rounded-lg bg-secondary px-3 py-2"><span className="text-sm font-medium">{currency}</span><span className={`ym-market-value text-sm font-semibold ym-market-${pnlTone(pnl)}`}>{pnl > 0 ? '+' : ''}{pnl.toFixed(2)}</span></div>) : <p className="text-sm text-muted">No closed trades in this view.</p>}</div></div> : <div className="card p-5">
          <h3 className="text-sm font-semibold mb-4">Best & Worst Days</h3>
          <div className="space-y-3">
            {stats.bestDay ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-success-500/5 border border-success-500/15">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-success-500/10">
                    <ArrowUpRight size={18} className="text-success-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Best Day</p>
                    <p className="text-xs text-muted">{format(new Date(stats.bestDay.date), 'EEE, MMM d yyyy')}</p>
                  </div>
                </div>
                <span className="text-lg font-bold font-mono text-success-500">{formatCurrency(stats.bestDay.pnl)}</span>
              </div>
            ) : <p className="text-sm text-muted">No data yet.</p>}
            {stats.worstDay ? (
              <div className="flex items-center justify-between p-3 rounded-xl bg-error-500/5 border border-error-500/15">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-error-500/10">
                    <ArrowDownRight size={18} className="text-error-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Worst Day</p>
                    <p className="text-xs text-muted">{format(new Date(stats.worstDay.date), 'EEE, MMM d yyyy')}</p>
                  </div>
                </div>
                <span className="text-lg font-bold font-mono text-error-500">{formatCurrency(stats.worstDay.pnl)}</span>
              </div>
            ) : null}
          </div>
        </div>}

        <div className="card p-5">
          <h3 className="text-sm font-semibold mb-4">Top Currency Pairs</h3>
          {topPairs.length > 0 ? (
            <div className="space-y-2">
              {topPairs.map(p => (
                <div key={p.pair} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-secondary transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono font-semibold">{p.pair}</span>
                    <span className="text-xs text-muted">{p.trades} trades</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted">{formatPercent(p.winRate)} WR</span>
                    <span className={`text-sm font-mono font-semibold ${p.pnl >= 0 ? 'text-success-500' : 'text-error-500'}`}>
                      {formatCurrency(p.pnl)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Wallet size={36} />} title="No pairs tracked yet" message="Your most-traded pairs will show up here." />
          )}
        </div>
      </div>

      {/* Activity Heatmap */}
      <div className="mb-6">
        <ActivityHeatmap trades={trades} />
      </div>

      {/* Achievements + Mood Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Achievements trades={trades} />
        <MoodTracker trades={trades} />
      </div>

      {/* Strategy Edge Scores */}
      <div className="mb-6">
        <StrategyEdgeScore trades={trades} />
      </div>

        </div>
      </details>}
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add New Trade" size="lg">
        <TradeForm preferredAccountId={accountFilter === 'all' ? undefined : accountFilter} onSubmit={handleSubmit} onCancel={() => setShowAdd(false)} />
      </Modal>

      <Modal
        open={!!selectedTrade}
        onClose={() => setSelectedTrade(null)}
        title={selectedTrade ? `${selectedTrade.pair} · Trade details` : 'Trade details'}
        size="lg"
      >
        {selectedTrade && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <TradeDetail label="Entered" value={formatDateTime(selectedTrade.entry_time)} />
              <TradeDetail label="Direction" value={selectedTrade.direction === 'long' ? 'Long' : 'Short'} />
              <TradeDetail label="Status" value={selectedTrade.status === 'open' ? 'Open' : selectedTrade.outcome || 'Closed'} />
              <TradeDetail label="Entry" value={selectedTrade.entry_price?.toString() || '—'} />
              <TradeDetail label="Exit" value={selectedTrade.exit_price?.toString() || '—'} />
              <TradeDetail
                label="P&L"
                value={selectedTrade.status === 'open'
                  ? 'Pending'
                  : formatAccountMoney(selectedTrade.pnl, tradeCurrency(selectedTrade, accounts))}
              />
              <TradeDetail label="Account" value={accounts.find(item => item.id === selectedTrade.account_id)?.name || 'Unassigned'} />
              <TradeDetail label="Strategy" value={selectedTrade.strategy || '—'} />
              <TradeDetail label="Broker" value={selectedTrade.broker || '—'} />
            </div>
            {selectedTrade.notes && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Notes</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm">{selectedTrade.notes}</p>
              </div>
            )}
            {selectedTrade.lessons && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Lesson</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm">{selectedTrade.lessons}</p>
              </div>
            )}
            <TradeAttachments trade={selectedTrade} />
          </div>
        )}
      </Modal>

      {linkedReplay && <TradeReplay target={linkedReplay} onClose={() => setLinkedReplay(null)} />}
      <RiskSettingsModal
        open={showRiskSettings}
        onClose={() => setShowRiskSettings(false)}
        settings={settings}
        checklist={checklist}
        onSaveSettings={handleSaveRiskSettings}
        onAddChecklistItem={addChecklistItem}
        onDeleteChecklistItem={deleteChecklistItem}
      />
    </div>
  );
}

function TradeDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-secondary p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 break-words text-sm font-medium">{value}</p>
    </div>
  );
}

function toDashboardTrade(value: {
  id: string; account_id: string | null; pair: string; direction: Trade['direction'];
  entry_price: number | null; exit_price: number | null; pnl: number; pips: number;
  outcome: Trade['outcome']; entry_time: string; exit_time: string | null; status?: Trade['status'];
}): Trade {
  const now = value.entry_time || new Date().toISOString();
  return {
    id: value.id, user_id: null, pair: value.pair, direction: value.direction,
    entry_price: value.entry_price, exit_price: value.exit_price, lot_size: null,
    take_profit: null, outcome: value.outcome,
    status: value.status || (value.exit_price == null ? 'open' : 'closed'),
    pnl: value.pnl, pips: value.pips, strategy: null, session: null, broker: null,
    account_type: null, entry_time: now, exit_time: value.exit_time, risk_percent: null,
    risk_reward_ratio: null, emotional_state: null, setup_quality: null, mistakes: [],
    lessons: null, notes: null, screenshot_url: null, voice_note_url: null,
    entry_screenshot_url: null, entry_voice_note_url: null, closure_screenshot_url: null,
    closure_voice_note_url: null, what_went_wrong: null, observations: null,
    strategy_id: null, setup_id: null, account_id: value.account_id,
    checklist_items: null, checklist_override_reason: null, checklist_completed: false,
    created_at: now, updated_at: now,
  };
}

