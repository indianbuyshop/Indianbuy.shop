import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  RefreshCw,
  Link2,
  Copy,
  Check,
  AlertTriangle,
  Activity,
  Database,
  LogOut,
  ExternalLink,
  Sliders,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  generateCuelinksAffiliateLink,
  getSavedSubId,
  setSavedSubId,
} from '../services/cuelinksService';
import { updatePageSeo } from '../utils/seo';
import { readJsonSafe } from '../utils/http';

interface AuthStatus {
  envConfigured: boolean;
  hasClaimedAdmin: boolean;
  needsSetup: boolean;
}

interface FailedLog {
  timestamp: string;
  endpoint: string;
  status: number;
  message: string;
}

interface AdminOverview {
  apiConfigured: boolean;
  lastSyncAt: string | null;
  cacheEntries: number;
  totalRequests: number;
  cacheHits: number;
  failedLogs: FailedLog[];
  categoriesCount: number;
  calculatorsCount: number;
  blogPostsCount: number;
  config: {
    featuredNote: string;
    heroTagline: string;
  };
}

const AdminDashboard: React.FC = () => {
  // Keep admin token exclusively in React memory (never persisted to localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [syncing, setSyncing] = useState(false);

  // Site Config
  const [featuredNote, setFeaturedNote] = useState('');
  const [heroTagline, setHeroTagline] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);

  // Link Builder
  const [destUrl, setDestUrl] = useState('');
  const [subId, setSubId] = useState(getSavedSubId());
  const [shorten, setShorten] = useState(true);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    updatePageSeo({
      title: 'Admin Console | IndianBuy',
      description: 'Protected operations console for IndianBuy API sync, monitoring, and link utilities.',
      canonicalPath: '/admin',
      noIndex: true,
    });
    window.scrollTo(0, 0);
  }, []);

  const fetchAuthStatus = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth-status');
      if (res.ok) {
        const { data } = await readJsonSafe<AuthStatus>(res);
        if (data) setAuthStatus(data);
      }
    } catch {
      toast.error('Could not check admin authentication status.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAuthStatus();
  }, [fetchAuthStatus]);

  const loadOverview = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setOverview(null);
        toast.error('Admin session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const { data } = await readJsonSafe<AdminOverview>(res);
      if (!data) {
        throw new Error('Admin API returned an invalid response.');
      }
      setOverview(data);
      setFeaturedNote(data.config?.featuredNote || '');
      setHeroTagline(data.config?.heroTagline || '');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load admin overview.');
    }
  }, []);

  useEffect(() => {
    if (adminToken) {
      loadOverview(adminToken);
    }
  }, [adminToken, loadOverview]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim().length < 6) {
      toast.error('Choose a passcode with at least 6 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      toast.error('Passcodes do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const { data } = await readJsonSafe<{ token?: string; error?: string }>(res);
      if (!res.ok || !data?.token) {
        throw new Error(data?.error || 'Could not initialize admin access.');
      }
      setAdminToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
      toast.success('Admin passcode configured & signed in.');
      fetchAuthStatus();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bootstrap failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      toast.error('Enter your admin passcode.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const { data } = await readJsonSafe<{ token?: string; error?: string }>(res);
      if (!res.ok || !data?.token) {
        throw new Error(data?.error || 'Invalid passcode.');
      }
      setAdminToken(data.token);
      setPasscode('');
      toast.success('Signed in to IndianBuy Admin Console.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleManualSync = async () => {
    if (!adminToken) return;
    setSyncing(true);
    try {
      const res = await fetch('/api/admin/sync', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const { data } = await readJsonSafe<{
        campaignsFetched?: number;
        offersFetched?: number;
        error?: string;
      }>(res);
      if (!res.ok || !data) throw new Error(data?.error || 'Sync failed.');
      toast.success(
        `Catalog refreshed (${data.campaignsFetched ?? 0} brands, ${data.offersFetched ?? 0} deals)`
      );
      await loadOverview(adminToken);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Manual sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSavingConfig(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ featuredNote, heroTagline }),
      });
      const { data } = await readJsonSafe<{ error?: string }>(res);
      if (!res.ok) throw new Error(data?.error || 'Could not update configuration.');
      toast.success('Site configuration saved.');
      await loadOverview(adminToken);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleGenerateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setGeneratingLink(true);
    setGeneratedLink('');
    try {
      setSavedSubId(subId);
      const data = await generateCuelinksAffiliateLink(destUrl, {
        subId,
        shorten,
        adminToken,
      });
      const resultUrl = data.shorten_url || data.affiliate_url || '';
      if (!resultUrl) throw new Error('No affiliate link returned for this URL.');
      setGeneratedLink(resultUrl);
      toast.success('Tracking link generated securely via server proxy.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Link generation failed.');
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleCopyGenerated = async () => {
    if (!generatedLink) return;
    try {
      await navigator.clipboard.writeText(generatedLink);
      setCopiedLink(true);
      toast.success('Copied link to clipboard!');
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      toast.error('Could not copy automatically.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900 pb-20">
      <section className="bg-[#090D1A] text-white py-7 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-300 mb-1">
              <ShieldCheck size={14} /> Protected Operations Console
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              IndianBuy Admin Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Monitor server-side API sync, cache telemetry, site notes, and authenticated link generation.
            </p>
          </div>
          {adminToken && (
            <button
              type="button"
              onClick={() => {
                setAdminToken(null);
                setOverview(null);
                toast.info('Signed out of Admin Console.');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-rose-600/80 text-white text-xs font-bold border border-white/15 self-start sm:self-auto transition-colors"
            >
              <LogOut size={14} /> Sign Out
            </button>
          )}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {!adminToken ? (
          <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-emerald-500 text-white flex items-center justify-center mb-4">
              <Lock size={22} />
            </div>

            {authLoading ? (
              <p className="text-sm text-slate-500">Checking admin session configuration...</p>
            ) : authStatus?.needsSetup ? (
              <form onSubmit={handleBootstrap} className="space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-950">Claim First-Run Admin Access</h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    No <code>ADMIN_PASSCODE</code> environment variable was detected yet. Set an initial operator passcode (minimum 6 characters) to lock this console.
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    New Admin Passcode
                  </label>
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    minLength={6}
                    required
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-violet-500 focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Confirm Passcode
                  </label>
                  <input
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    minLength={6}
                    required
                    placeholder="Re-enter passcode"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-violet-500 focus:outline-none text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-sm shadow-sm disabled:opacity-60"
                >
                  {authBusy ? 'Initializing...' : 'Set Passcode & Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-950">Admin Sign In</h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Enter your IndianBuy operator passcode. API secrets remain server-side only.
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Admin Passcode
                  </label>
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    required
                    placeholder="Enter passcode"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-violet-500 focus:outline-none text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-sm shadow-sm disabled:opacity-60"
                >
                  {authBusy ? 'Verifying...' : 'Unlock Admin Console'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                  <span>API Connection</span>
                  <Activity size={16} className="text-emerald-600" />
                </div>
                <p className="text-lg font-extrabold text-slate-950">
                  {overview?.apiConfigured ? 'Connected (Server Env)' : 'Missing Server Key'}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {overview?.apiConfigured
                    ? 'CUELINKS_API_KEY active on Express server'
                    : 'Add CUELINKS_API_KEY in server environment'}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                  <span>Last Successful Sync</span>
                  <RefreshCw size={16} className="text-violet-600" />
                </div>
                <p className="text-sm font-extrabold text-slate-950">
                  {overview?.lastSyncAt
                    ? new Date(overview.lastSyncAt).toLocaleString('en-IN')
                    : 'Not synced yet'}
                </p>
                <button
                  type="button"
                  onClick={handleManualSync}
                  disabled={syncing}
                  className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold disabled:opacity-60"
                >
                  <RefreshCw size={12} className={syncing ? 'animate-spin' : ''} />
                  {syncing ? 'Refreshing...' : 'Refresh Catalog & Cache'}
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                  <span>Proxy Cache</span>
                  <Database size={16} className="text-indigo-600" />
                </div>
                <p className="text-lg font-extrabold text-slate-950">
                  {overview?.cacheEntries ?? 0} cached entries
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {overview?.cacheHits ?? 0} cache hits / {overview?.totalRequests ?? 0} upstream calls
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                  <span>Indexed Catalog</span>
                  <ShieldCheck size={16} className="text-emerald-600" />
                </div>
                <p className="text-lg font-extrabold text-slate-950">
                  {overview?.categoriesCount ?? 0} Categories
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {overview?.calculatorsCount ?? 0} Calculators · {overview?.blogPostsCount ?? 0} Guides
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Authenticated Affiliate Link Builder */}
              <section className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <Link2 size={20} className="text-violet-600" />
                  <h2 className="text-lg font-extrabold text-slate-950">
                    Protected Partner Link Generator
                  </h2>
                </div>
                <p className="text-xs text-slate-600">
                  Generates a tracked affiliate link server-side via <code>/api/admin/generate-link</code> with SSRF validation.
                </p>

                <form onSubmit={handleGenerateLink} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Destination Merchant Product URL
                    </label>
                    <input
                      type="url"
                      required
                      value={destUrl}
                      onChange={(e) => setDestUrl(e.target.value)}
                      placeholder="https://www.flipkart.com/..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-violet-500 focus:outline-none text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Tracking SubID (Optional)
                      </label>
                      <input
                        type="text"
                        value={subId}
                        onChange={(e) => setSubId(e.target.value)}
                        placeholder="indianbuy_app"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:border-violet-500 focus:outline-none text-sm"
                      />
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={shorten}
                          onChange={(e) => setShorten(e.target.checked)}
                          className="rounded border-slate-300 text-violet-600"
                        />
                        Shorten generated URL
                      </label>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={generatingLink}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 hover:from-violet-500 hover:to-emerald-400 text-white font-bold text-sm shadow-sm disabled:opacity-60"
                  >
                    {generatingLink ? 'Generating...' : 'Generate Affiliate Link'}
                  </button>
                </form>

                {generatedLink && (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-emerald-950 truncate">
                      {generatedLink}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyGenerated}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1"
                      >
                        {copiedLink ? <Check size={13} /> : <Copy size={13} />}
                        {copiedLink ? 'Copied' : 'Copy'}
                      </button>
                      <a
                        href={generatedLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800"
                        aria-label="Open generated link"
                      >
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                )}
              </section>

              {/* Site Notes & Tagline Settings */}
              <section className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <Sliders size={20} className="text-emerald-600" />
                  <h2 className="text-lg font-extrabold text-slate-950">
                    Site Announcement &amp; Tagline
                  </h2>
                </div>
                <form onSubmit={handleSaveConfig} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Hero Tagline Override (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={heroTagline}
                      onChange={(e) => setHeroTagline(e.target.value)}
                      placeholder="Explore trusted brands, exclusive offers, financial products and smart tools in one place."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-violet-500 focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Featured Announcement Note (Optional)
                    </label>
                    <textarea
                      rows={3}
                      maxLength={180}
                      value={featuredNote}
                      onChange={(e) => setFeaturedNote(e.target.value)}
                      placeholder="Short announcement shown via /api/site-config..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-violet-500 focus:outline-none text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingConfig}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-violet-600 text-white font-bold text-sm transition-colors disabled:opacity-60"
                  >
                    {savingConfig ? 'Saving...' : 'Save Site Config'}
                  </button>
                </form>
              </section>
            </div>

            {/* Recent Failed Upstream Requests */}
            <section className="bg-white rounded-3xl border border-slate-200/80 p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-950 flex items-center gap-2">
                  <AlertTriangle size={18} className="text-amber-600" /> Upstream API Error Log (Last 25)
                </h2>
                <Link to="/sitemap" className="text-xs font-bold text-violet-700 hover:underline">
                  View Directory &rarr;
                </Link>
              </div>
              {overview?.failedLogs && overview.failedLogs.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 uppercase">
                        <th className="py-2 pr-4">Timestamp</th>
                        <th className="py-2 pr-4">Endpoint</th>
                        <th className="py-2 pr-4">Status</th>
                        <th className="py-2">Message</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.failedLogs.map((log, idx) => (
                        <tr key={idx} className="border-b border-slate-100">
                          <td className="py-2 pr-4 text-slate-500 whitespace-nowrap">
                            {new Date(log.timestamp).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2 pr-4 font-bold text-slate-800">{log.endpoint}</td>
                          <td className="py-2 pr-4 text-rose-600 font-bold">{log.status}</td>
                          <td className="py-2 text-slate-600">{log.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No upstream API failures recorded in this runtime.</p>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
