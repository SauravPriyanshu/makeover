'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Camera,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  Inbox,
  KeyRound,
  LogOut,
  MessageCircle,
  MessageSquareQuote,
  Phone,
  Plus,
  Settings,
  Tag,
  Trash2,
} from 'lucide-react';
import { buildWhatsAppUrl } from '@makeover/shared';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  FormField,
  MediaFrame,
  Modal,
  Skeleton,
  useToast,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  AdminClientError,
  adminFetch,
  type AdminCourse,
  type AdminEnquiry,
  type AdminLook,
  type AdminPackage,
  type AdminService,
  type AdminSettings,
  type AdminTestimonial,
} from './adminApi';
import { clearAdminHint, setAdminHint } from './adminAuth';

type AdminTab = 'enquiries' | 'photos' | 'prices' | 'classes' | 'reviews' | 'settings';

const TAB_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
  { id: 'enquiries', label: 'Enquiries', icon: <Inbox className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'photos', label: 'Photos', icon: <Camera className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'prices', label: 'Services & prices', icon: <Tag className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'classes', label: 'Classes', icon: <GraduationCap className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'reviews', label: 'Reviews', icon: <MessageSquareQuote className="h-4 w-4" strokeWidth={1.5} /> },
  { id: 'settings', label: 'Studio info', icon: <Settings className="h-4 w-4" strokeWidth={1.5} /> },
];

const TAB_IDS = new Set<AdminTab>(['enquiries', 'photos', 'prices', 'classes', 'reviews', 'settings']);

function parseTabParam(raw: string | null): AdminTab {
  if (raw && TAB_IDS.has(raw as AdminTab)) return raw as AdminTab;
  return 'enquiries';
}

export function AdminDashboard() {
  const router = useRouter();
  const { showToast } = useToast();
  const [authState, setAuthState] = useState<'checking' | 'signed-in'>('checking');
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [tab, setTabState] = useState<AdminTab>('enquiries');

  // Keep active admin tab in URL so reloading or pressing Back keeps the exact section.
  const setTab = useCallback((nextTab: AdminTab) => {
    setTabState(nextTab);
    try {
      const url = new URL(window.location.href);
      if (nextTab === 'enquiries') {
        url.searchParams.delete('tab');
      } else {
        url.searchParams.set('tab', nextTab);
      }
      window.history.replaceState(null, '', `${url.pathname}${url.search}`);
    } catch {
      // Ignore history errors.
    }
  }, []);

  useEffect(() => {
    function onPopState() {
      setTabState(parseTabParam(new URLSearchParams(window.location.search).get('tab')));
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Re-auth modal state (shown if session expires mid-edit so typed drafts are NEVER lost)
  const [sessionExpired, setSessionExpired] = useState(false);
  const [reauthPassword, setReauthPassword] = useState('');
  const [reauthShowPwd, setReauthShowPwd] = useState(false);
  const [reauthRemember, setReauthRemember] = useState(false);
  const [reauthError, setReauthError] = useState<string | null>(null);
  const [reauthBusy, setReauthBusy] = useState(false);

  // Loaded data
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [looks, setLooks] = useState<AdminLook[]>([]);
  const [services, setServices] = useState<AdminService[]>([]);
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [testimonials, setTestimonials] = useState<AdminTestimonial[]>([]);
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [enq, lks, srv, pkg, crs, tst, stg] = await Promise.all([
        adminFetch<{ items: AdminEnquiry[] }>('/api/admin/enquiries'),
        adminFetch<{ items: AdminLook[] }>('/api/admin/looks'),
        adminFetch<{ items: AdminService[] }>('/api/admin/services'),
        adminFetch<{ items: AdminPackage[] }>('/api/admin/packages'),
        adminFetch<{ items: AdminCourse[] }>('/api/admin/courses'),
        adminFetch<{ items: AdminTestimonial[] }>('/api/admin/testimonials'),
        adminFetch<AdminSettings>('/api/admin/settings'),
      ]);
      setEnquiries(enq.items);
      setLooks(lks.items);
      setServices(srv.items);
      setPackages(pkg.items);
      setCourses(crs.items);
      setTestimonials(tst.items);
      setSettings(stg);
    } catch (err) {
      if (err instanceof AdminClientError && err.status === 401) {
        setSessionExpired(true);
      } else {
        showToast({
          title: 'Could not load studio data',
          description: err instanceof Error ? err.message : 'Please try again.',
          tone: 'error',
        });
      }
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  // Initial mount: verify session & load all 7 datasets in ONE parallel roundtrip (cuts reload latency in half).
  useEffect(() => {
    let active = true;
    const savedTab = parseTabParam(new URLSearchParams(window.location.search).get('tab'));

    Promise.all([
      adminFetch<{ email: string }>('/api/admin/me'),
      adminFetch<{ items: AdminEnquiry[] }>('/api/admin/enquiries'),
      adminFetch<{ items: AdminLook[] }>('/api/admin/looks'),
      adminFetch<{ items: AdminService[] }>('/api/admin/services'),
      adminFetch<{ items: AdminPackage[] }>('/api/admin/packages'),
      adminFetch<{ items: AdminCourse[] }>('/api/admin/courses'),
      adminFetch<{ items: AdminTestimonial[] }>('/api/admin/testimonials'),
      adminFetch<AdminSettings>('/api/admin/settings'),
    ])
      .then(([me, enq, lks, srv, pkg, crs, tst, stg]) => {
        if (!active) return;
        setTabState(savedTab);
        setAdminEmail(me.email);
        setAdminHint();
        setEnquiries(enq.items);
        setLooks(lks.items);
        setServices(srv.items);
        setPackages(pkg.items);
        setCourses(crs.items);
        setTestimonials(tst.items);
        setSettings(stg);
        setAuthState('signed-in');
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof AdminClientError && err.status === 401) {
          clearAdminHint();
          const nextPath = `${window.location.pathname}${window.location.search}`;
          router.replace(`/admin/login?next=${encodeURIComponent(nextPath)}`);
        } else {
          setAuthState('signed-in');
          showToast({
            title: 'Could not load studio data',
            description: err instanceof Error ? err.message : 'Please try again.',
            tone: 'error',
          });
        }
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [router, showToast]);

  useEffect(() => {
    function onExpired() {
      setSessionExpired(true);
    }
    window.addEventListener('aanya-admin-expired', onExpired);
    return () => window.removeEventListener('aanya-admin-expired', onExpired);
  }, []);

  async function handleReauth(event: React.FormEvent) {
    event.preventDefault();
    setReauthBusy(true);
    setReauthError(null);
    try {
      const res = await adminFetch<{ email: string }>('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({
          email: adminEmail,
          password: reauthPassword,
          rememberMe: reauthRemember,
        }),
      });
      setAdminEmail(res.email);
      setReauthPassword('');
      setSessionExpired(false);
      setAdminHint();
      showToast({
        title: 'Signed back in',
        description: 'Everything you typed is still here.',
        tone: 'success',
      });
    } catch (err) {
      setReauthError(err instanceof Error ? err.message : 'Email or password is incorrect.');
    } finally {
      setReauthBusy(false);
    }
  }

  async function handleLogout() {
    await adminFetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    clearAdminHint();
    router.replace('/admin/login');
  }

  if (authState === 'checking') {
    return (
      <div className="container-studio max-w-md py-24 space-y-4">
        <Skeleton variant="heading" />
        <Skeleton variant="line" className="h-12" />
        <Skeleton variant="line" className="h-12" />
      </div>
    );
  }

  const newEnquiryCount = enquiries.filter((e) => e.status === 'new').length;

  return (
    <div className="pb-16">
      {/* Compact phone-friendly top header */}
      <header className="sticky top-0 z-30 border-b border-sand bg-ivory/95 backdrop-blur-md">
        <div className="container-studio flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="font-serif text-2xl leading-none text-espresso">Studio Admin</p>
            <p className="mt-0.5 truncate text-xs text-espresso-muted">{adminEmail}</p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/portfolio"
              target="_blank"
              className="inline-flex h-11 items-center gap-1.5 rounded-[var(--radius-control)] border border-field-border/65 bg-white px-3.5 text-xs font-medium text-espresso hover:border-espresso"
            >
              <span>View site</span>
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <button
              type="button"
              aria-label="Sign out"
              onClick={handleLogout}
              className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-medium text-espresso hover:bg-sand"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {/* Scrollable horizontal tabs on phone */}
        <nav
          aria-label="Admin sections"
          className="container-studio flex gap-2 overflow-x-auto pb-3"
        >
          {TAB_ITEMS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-espresso',
                  active
                    ? 'border-espresso bg-espresso text-ivory'
                    : 'border-field-border/55 bg-white text-espresso hover:border-espresso',
                )}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.id === 'enquiries' && newEnquiryCount > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs tabular-nums',
                      active ? 'bg-bronze text-espresso' : 'bg-bronze-deep text-white',
                    )}
                  >
                    {newEnquiryCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="container-studio py-8">
        {loadingData ? (
          <div className="space-y-4">
            <Skeleton variant="heading" />
            <Skeleton variant="block" className="aspect-[16/6]" />
          </div>
        ) : (
          <>
            {tab === 'enquiries' && (
              <EnquiriesTab
                enquiries={enquiries}
                whatsapp={settings?.whatsapp ?? '919876543210'}
                onRefresh={loadAll}
              />
            )}
            {tab === 'photos' && <PhotosTab looks={looks} onRefresh={loadAll} />}
            {tab === 'prices' && (
              <PricesTab services={services} packages={packages} onRefresh={loadAll} />
            )}
            {tab === 'classes' && <ClassesTab courses={courses} onRefresh={loadAll} />}
            {tab === 'reviews' && <ReviewsTab testimonials={testimonials} onRefresh={loadAll} />}
            {tab === 'settings' && settings && (
              <SettingsTab settings={settings} onRefresh={loadAll} />
            )}
          </>
        )}
      </main>

      {/* Mid-edit re-authentication modal — keeps every unsaved form value intact */}
      <Modal
        open={sessionExpired}
        onClose={() => {}}
        title="Sign in again to continue"
        description="Your session expired, but nothing you typed was lost."
        size="sm"
      >
        <form method="post" onSubmit={handleReauth} className="space-y-4">
          {reauthError && (
            <p
              role="alert"
              className="rounded-[var(--radius-control)] border border-error/40 bg-error-bg px-3.5 py-2.5 text-sm font-medium text-error"
            >
              {reauthError}
            </p>
          )}

          <FormField
            label="Email"
            name="username"
            type="email"
            autoComplete="username"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            required
          />

          <div className="space-y-2">
            <label htmlFor="reauth-password" className="block text-sm font-medium text-espresso">
              Password
            </label>
            <div className="relative">
              <input
                id="reauth-password"
                name="password"
                type={reauthShowPwd ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={reauthPassword}
                onChange={(e) => setReauthPassword(e.target.value)}
                className="h-12 w-full rounded-[var(--radius-control)] border border-field-border bg-white pr-12 pl-4 text-base text-espresso focus-visible:outline-2 focus-visible:outline-espresso"
              />
              <button
                type="button"
                onClick={() => setReauthShowPwd((prev) => !prev)}
                aria-label={reauthShowPwd ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-0.5 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[var(--radius-control)] text-espresso-muted hover:bg-sand hover:text-espresso"
              >
                {reauthShowPwd ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={reauthRemember}
              onChange={(e) => setReauthRemember(e.target.checked)}
              className="h-5 w-5 shrink-0 accent-espresso"
            />
            <span className="text-sm text-espresso">Keep me signed in on this device</span>
          </label>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button type="submit" variant="primary" loading={reauthBusy}>
              {reauthBusy ? 'Signing in...' : 'Sign back in'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => void handleLogout()}>
              Sign out
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ==========================================================================
 * 1. Enquiries tab
 * ========================================================================== */

function EnquiriesTab({
  enquiries,
  whatsapp,
  onRefresh,
}: {
  enquiries: AdminEnquiry[];
  whatsapp: string;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [filter, setFilter] = useState<'all' | 'new' | 'contacted' | 'closed'>('all');
  const [deleteTarget, setDeleteTarget] = useState<AdminEnquiry | null>(null);

  const visible = filter === 'all' ? enquiries : enquiries.filter((e) => e.status === filter);

  async function updateStatus(id: string, status: 'new' | 'contacted' | 'closed') {
    try {
      await adminFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast({ title: `Marked as ${status}`, tone: 'success' });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not update status',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/api/admin/enquiries/${deleteTarget._id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      showToast({ title: 'Enquiry deleted', tone: 'info' });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not delete enquiry',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-[2rem] text-espresso">Enquiries</h2>
        <div className="flex flex-wrap gap-2">
          {(['all', 'new', 'contacted', 'closed'] as const).map((status) => (
            <Chip
              key={status}
              selected={filter === status}
              onClick={() => setFilter(status)}
              count={
                status === 'all'
                  ? enquiries.length
                  : enquiries.filter((e) => e.status === status).length
              }
            >
              {status[0]?.toUpperCase()}
              {status.slice(1)}
            </Chip>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No enquiries here yet."
          description="When visitors send a bridal, party, editorial, or class request, it will appear right here."
        />
      ) : (
        <div className="space-y-4">
          {visible.map((enq) => {
            const phone = enq.details.phone ?? '';
            const waHref = buildWhatsAppUrl(
              phone.replace(/\D/g, '') || whatsapp,
              `Hello ${enq.details.name ?? ''}, thank you for contacting Amrita Gupta Makeover Studio!`,
            );
            return (
              <Card key={enq._id} tone="white" padding="md" className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-serif text-2xl text-espresso">
                        {enq.details.name || 'Unnamed visitor'}
                      </p>
                      <Chip interactive={false} tone="subtle">
                        {enq.type}
                      </Chip>
                    </div>
                    <p className="text-sm text-espresso-muted">
                      {[
                        enq.details.occasion,
                        enq.details.eventDate,
                        enq.details.packageName ? `${enq.details.packageName} package` : null,
                        enq.details.courseSlug ? `Course: ${enq.details.courseSlug}` : null,
                        enq.details.venue,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(['new', 'contacted', 'closed'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void updateStatus(enq._id, s)}
                        aria-pressed={enq.status === s}
                        className={cn(
                          'inline-flex min-h-10 items-center rounded-full border px-3.5 text-xs font-medium capitalize transition-colors',
                          enq.status === s
                            ? s === 'new'
                              ? 'border-bronze-deep bg-bronze-deep text-white'
                              : s === 'contacted'
                                ? 'border-espresso bg-espresso text-ivory'
                                : 'border-success bg-success text-white'
                            : 'border-field-border/45 bg-ivory text-espresso hover:border-espresso',
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {enq.details.notes && (
                  <p className="rounded-[var(--radius-control)] bg-ivory px-3.5 py-2.5 text-sm text-espresso-muted">
                    {enq.details.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand pt-3">
                  <div className="flex flex-wrap gap-2">
                    {phone && (
                      <a
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-control)] border border-espresso px-3.5 text-xs font-medium text-espresso hover:bg-sand/50"
                      >
                        <Phone className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        <span>{phone}</span>
                      </a>
                    )}
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-control)] bg-espresso px-3.5 text-xs font-medium text-ivory hover:bg-espresso-hover"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-bronze" strokeWidth={1.5} aria-hidden="true" />
                      <span>Reply on WhatsApp</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(enq)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-control)] px-3 text-xs font-medium text-error hover:bg-error-bg"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this enquiry?"
        description="This permanently removes the enquiry and any attached reference photo."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => void confirmDelete()}>
              Delete enquiry
            </Button>
          </>
        }
      >
        <p className="text-sm text-espresso-muted">
          Removing <strong>{deleteTarget?.details.name}</strong> cannot be undone.
        </p>
      </Modal>
    </div>
  );
}

/* ==========================================================================
 * 2. Photos / Looks tab
 * ========================================================================== */

function PhotosTab({
  looks,
  onRefresh,
}: {
  looks: AdminLook[];
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [deleteLookTarget, setDeleteLookTarget] = useState<AdminLook | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('bridal');
  const [occasion, setOccasion] = useState('Bridal');
  const [style, setStyle] = useState('Timeless classic');
  const [finish, setFinish] = useState('Luminous HD');
  const [hair, setHair] = useState('Classic low bun');
  const [note, setNote] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [published, setPublished] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError(null);
    try {
      const signed = await adminFetch<{
        cloudName: string;
        apiKey: string;
        folder: string;
        timestamp: number;
        signature: string;
      }>('/api/admin/uploads/sign', {
        method: 'POST',
        body: JSON.stringify({ contentType: file.type, fileSizeBytes: file.size }),
      });

      const form = new FormData();
      form.append('file', file);
      form.append('api_key', signed.apiKey);
      form.append('timestamp', String(signed.timestamp));
      form.append('signature', signed.signature);
      form.append('folder', signed.folder);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,
        { method: 'POST', body: form },
      );
      if (!uploadRes.ok) throw new Error('Image upload failed. Please try again.');
      const data = (await uploadRes.json()) as { secure_url?: string };
      if (data.secure_url) {
        setImageUrl(data.secure_url);
        showToast({ title: 'Photo uploaded', tone: 'success' });
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not upload photo. You can paste an image link below instead.',
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleCreateLook(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await adminFetch('/api/admin/looks', {
        method: 'POST',
        body: JSON.stringify({
          title,
          image: imageUrl.trim() || null,
          imageLabel: title,
          categories: [category],
          occasions: [occasion],
          style,
          finish,
          hair,
          note,
          consentConfirmed,
          published: consentConfirmed && published,
        }),
      });
      setTitle('');
      setNote('');
      setImageUrl('');
      setConsentConfirmed(false);
      setPublished(false);
      setShowAdd(false);
      showToast({
        title: published && consentConfirmed ? 'Photo added and live on site' : 'Saved as draft',
        tone: 'success',
      });
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save photo.');
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(look: AdminLook) {
    try {
      await adminFetch(`/api/admin/looks/${look._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          published: !look.published,
          consentConfirmed: look.consentConfirmed,
        }),
      });
      showToast({
        title: !look.published ? 'Now visible on site' : 'Moved to drafts',
        tone: 'success',
      });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Cannot publish yet',
        description: err instanceof Error ? err.message : 'Confirm client consent first.',
        tone: 'error',
      });
    }
  }

  async function confirmDeleteLook() {
    if (!deleteLookTarget) return;
    try {
      await adminFetch(`/api/admin/looks/${deleteLookTarget._id}`, { method: 'DELETE' });
      setDeleteLookTarget(null);
      showToast({ title: 'Photo removed', tone: 'info' });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not delete photo',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="font-serif text-[2rem] text-espresso">Photos &amp; portfolio</h2>
          <p className="text-sm text-espresso-muted">
            Add a look with client consent and it appears on the website right away.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" strokeWidth={1.75} />}
          onClick={() => setShowAdd((prev) => !prev)}
        >
          {showAdd ? 'Close form' : 'Add photo'}
        </Button>
      </div>

      {showAdd && (
        <Card tone="white" padding="lg" elevated className="space-y-6">
          <h3 className="font-serif text-2xl text-espresso">Add a new look</h3>
          {formError && (
            <p
              role="alert"
              className="rounded-[var(--radius-control)] border border-error/45 bg-error-bg px-4 py-3 text-sm font-medium text-error"
            >
              {formError}
            </p>
          )}

          <form onSubmit={handleCreateLook} className="grid gap-5 md:grid-cols-2">
            <FormField
              label="Look title"
              required
              placeholder="e.g. Temple silk bridal"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <FormField
              as="select"
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={[
                { value: 'bridal', label: 'Bridal' },
                { value: 'engagement', label: 'Engagement' },
                { value: 'reception', label: 'Reception' },
                { value: 'haldi', label: 'Haldi' },
                { value: 'mehendi', label: 'Mehendi' },
                { value: 'sangeet', label: 'Sangeet' },
                { value: 'party', label: 'Party' },
                { value: 'editorial', label: 'Editorial' },
              ]}
            />
            <FormField
              label="Occasion label"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
            />
            <FormField label="Style" value={style} onChange={(e) => setStyle(e.target.value)} />
            <FormField label="Finish" value={finish} onChange={(e) => setFinish(e.target.value)} />
            <FormField label="Hair" value={hair} onChange={(e) => setHair(e.target.value)} />

            <div className="space-y-2 md:col-span-2">
              <label
                htmlFor="admin-photo-file"
                className="block text-sm font-medium text-espresso"
              >
                Upload photo (optional, max 5 MB)
              </label>
              <input
                id="admin-photo-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => void handleFileSelect(e)}
                disabled={uploading}
                className="block w-full rounded-[var(--radius-control)] border border-field-border bg-white p-2.5 text-sm text-espresso"
              />
              {uploading && <p className="text-xs text-espresso-muted">Uploading photo...</p>}
            </div>

            <FormField
              label="Or paste photo URL (optional)"
              type="url"
              placeholder="https://res.cloudinary.com/..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              containerClassName="md:col-span-2"
            />

            <FormField
              as="textarea"
              label="Short artist note"
              required
              placeholder="A sentence about the finish, skin prep, or styling..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              containerClassName="md:col-span-2"
            />

            {/* Mandatory consent checkbox */}
            <div className="space-y-3 rounded-[var(--radius-control)] border border-sand bg-ivory/75 p-4 md:col-span-2">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={consentConfirmed}
                  onChange={(e) => {
                    setConsentConfirmed(e.target.checked);
                    if (!e.target.checked) setPublished(false);
                  }}
                  className="mt-1 h-5 w-5 shrink-0 accent-espresso"
                />
                <span className="text-sm font-medium text-espresso">
                  The client gave permission to show this photo on my website (required to publish)
                </span>
              </label>

              <label
                className={cn(
                  'flex items-start gap-3',
                  !consentConfirmed && 'opacity-50',
                )}
              >
                <input
                  type="checkbox"
                  checked={published}
                  disabled={!consentConfirmed}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-espresso"
                />
                <span className="text-sm text-espresso-muted">
                  Show on website right away (leave unchecked to keep as a private draft)
                </span>
              </label>
            </div>

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <Button type="submit" variant="primary" loading={saving}>
                {saving ? 'Saving...' : 'Save photo'}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowAdd(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {looks.map((look) => (
          <Card key={look._id} tone="white" padding="none" className="overflow-hidden">
            <MediaFrame
              src={look.image}
              alt={look.alt}
              label={look.imageLabel}
              aspect="editorial"
              className="rounded-none"
            />
            <div className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-serif text-2xl leading-snug text-espresso">{look.title}</p>
                  <p className="text-xs text-espresso-muted">
                    {look.occasions.join(', ')} · {look.finish}
                  </p>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-xs font-medium',
                    look.published ? 'bg-success-bg text-success' : 'bg-sand text-espresso',
                  )}
                >
                  {look.published ? 'Live' : 'Draft'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-sand pt-3">
                <button
                  type="button"
                  onClick={() => void togglePublish(look)}
                  className="inline-flex h-10 items-center rounded-[var(--radius-control)] border border-espresso px-3.5 text-xs font-medium text-espresso hover:bg-sand/50"
                >
                  {look.published ? 'Hide' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteLookTarget(look)}
                  aria-label={`Delete ${look.title}`}
                  className="inline-flex h-10 items-center gap-1 rounded-[var(--radius-control)] px-3 text-xs font-medium text-error hover:bg-error-bg"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(deleteLookTarget)}
        onClose={() => setDeleteLookTarget(null)}
        title="Delete this photo?"
        description="It will be removed from the studio portfolio right away."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteLookTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => void confirmDeleteLook()}>
              Delete photo
            </Button>
          </>
        }
      >
        <p className="text-sm text-espresso-muted">
          Removing <strong>{deleteLookTarget?.title}</strong> cannot be undone.
        </p>
      </Modal>
    </div>
  );
}

/* ==========================================================================
 * 3. Services & Package Prices tab
 * ========================================================================== */

function PricesTab({
  services,
  packages,
  onRefresh,
}: {
  services: AdminService[];
  packages: AdminPackage[];
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [pkgPrices, setPkgPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(packages.map((p) => [p._id, p.priceFrom ? String(p.priceFrom) : ''])),
  );

  async function savePackage(pkg: AdminPackage) {
    try {
      const raw = pkgPrices[pkg._id] ?? '';
      const numeric = raw.trim() ? Math.round(Number(raw)) : null;
      await adminFetch(`/api/admin/packages/${pkg._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ priceFrom: numeric, isDummyPrice: false }),
      });
      showToast({ title: `${pkg.name} price updated`, tone: 'success' });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not update price',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  }

  async function toggleServicePublished(srv: AdminService) {
    try {
      await adminFetch(`/api/admin/services/${srv._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !srv.published }),
      });
      showToast({ title: `${srv.name} updated`, tone: 'success' });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not update service',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  }

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <h2 className="font-serif text-[2rem] text-espresso">Bridal packages &amp; prices</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {packages.map((pkg) => (
            <Card key={pkg._id} tone="white" padding="md" className="space-y-4">
              <div>
                <h3 className="font-serif text-2xl text-espresso">{pkg.name}</h3>
                <p className="text-xs text-espresso-muted">{pkg.tagline}</p>
              </div>
              <FormField
                label="Starting price (₹)"
                type="number"
                value={pkgPrices[pkg._id] ?? ''}
                onChange={(e) =>
                  setPkgPrices((prev) => ({ ...prev, [pkg._id]: e.target.value }))
                }
              />
              <Button variant="primary" fullWidth onClick={() => void savePackage(pkg)}>
                Save price
              </Button>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-serif text-[2rem] text-espresso">Services</h2>
        <div className="divide-y divide-sand rounded-[var(--radius-card)] border border-sand bg-white">
          {services.map((srv) => (
            <div key={srv._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-medium text-espresso">{srv.name}</p>
                <p className="text-xs text-espresso-muted">{srv.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => void toggleServicePublished(srv)}
                className={cn(
                  'inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-medium',
                  srv.published
                    ? 'border-success bg-success-bg text-success'
                    : 'border-field-border/45 bg-sand text-espresso',
                )}
              >
                {srv.published && <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />}
                <span>{srv.published ? 'Visible' : 'Hidden'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
 * 4. Classes & Batches tab
 * ========================================================================== */

interface CourseFormState {
  title: string;
  level: string;
  duration: string;
  fee: string;
  summary: string;
  highlightsText: string;
  syllabusText: string;
  published: boolean;
}

const EMPTY_COURSE_FORM: CourseFormState = {
  title: '',
  level: '',
  duration: '',
  fee: '',
  summary: '',
  highlightsText: '',
  syllabusText: '',
  published: true,
};

function parseLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function ClassesTab({
  courses,
  onRefresh,
}: {
  courses: AdminCourse[];
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [fees, setFees] = useState<Record<string, string>>({});
  const [newBatchDate, setNewBatchDate] = useState<Record<string, string>>({});
  const [newBatchSeats, setNewBatchSeats] = useState<Record<string, string>>({});

  // Course add / edit modal
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<AdminCourse | null>(null);
  const [form, setForm] = useState<CourseFormState>(EMPTY_COURSE_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingCourse, setSavingCourse] = useState(false);

  // Course delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<AdminCourse | null>(null);
  const [deletingCourse, setDeletingCourse] = useState(false);

  function openAddCourse() {
    setEditingCourse(null);
    setForm(EMPTY_COURSE_FORM);
    setFormError(null);
    setCourseModalOpen(true);
  }

  function openEditCourse(course: AdminCourse) {
    setEditingCourse(course);
    setForm({
      title: course.title,
      level: course.level,
      duration: course.duration,
      fee: String(course.fee),
      summary: course.summary,
      highlightsText: (course.highlights ?? []).join('\n'),
      syllabusText: (course.syllabus ?? []).join('\n'),
      published: course.published ?? true,
    });
    setFormError(null);
    setCourseModalOpen(true);
  }

  async function submitCourse(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsedFee = Math.round(Number(form.fee));
    if (!Number.isFinite(parsedFee) || parsedFee < 0) {
      setFormError('Enter a valid non-negative course fee in rupees.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      level: form.level.trim(),
      duration: form.duration.trim(),
      fee: parsedFee,
      isDummyPrice: false,
      summary: form.summary.trim(),
      highlights: parseLines(form.highlightsText),
      syllabus: parseLines(form.syllabusText),
      published: form.published,
    };

    setSavingCourse(true);
    try {
      if (editingCourse) {
        await adminFetch(`/api/admin/courses/${editingCourse._id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setFees((prev) => ({ ...prev, [editingCourse._id]: String(parsedFee) }));
        showToast({ title: `${payload.title} updated`, tone: 'success' });
      } else {
        await adminFetch('/api/admin/courses', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast({ title: `${payload.title} added`, tone: 'success' });
      }
      setCourseModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save course.');
    } finally {
      setSavingCourse(false);
    }
  }

  async function confirmDeleteCourse() {
    if (!deleteTarget) return;
    setDeletingCourse(true);
    try {
      await adminFetch(`/api/admin/courses/${deleteTarget._id}`, { method: 'DELETE' });
      showToast({ title: `${deleteTarget.title} deleted`, tone: 'info' });
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not delete course',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setDeletingCourse(false);
    }
  }

  async function saveFee(course: AdminCourse) {
    try {
      const raw = fees[course._id] ?? String(course.fee);
      const fee = Math.max(0, Math.round(Number(raw || course.fee)));
      await adminFetch(`/api/admin/courses/${course._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ fee, isDummyPrice: false }),
      });
      setFees((prev) => ({ ...prev, [course._id]: String(fee) }));
      showToast({ title: `${course.title} fee updated`, tone: 'success' });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not update fee',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  }

  async function addBatch(course: AdminCourse) {
    const startDate = newBatchDate[course._id];
    const seats = Number(newBatchSeats[course._id] || 6);
    if (!startDate) return;
    try {
      const nextBatches = [
        ...course.batches,
        {
          id: `batch-${Date.now().toString(36)}`,
          startDate,
          seats,
          schedule: 'By schedule',
        },
      ];
      await adminFetch(`/api/admin/courses/${course._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ batches: nextBatches }),
      });
      setNewBatchDate((prev) => ({ ...prev, [course._id]: '' }));
      showToast({ title: 'Batch added', tone: 'success' });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not add batch',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  }

  async function removeBatch(course: AdminCourse, batchId: string) {
    try {
      await adminFetch(`/api/admin/courses/${course._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ batches: course.batches.filter((b) => b.id !== batchId) }),
      });
      showToast({ title: 'Batch removed', tone: 'info' });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not remove batch',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-serif text-[2rem] text-espresso">Academy courses &amp; batches</h2>
        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" strokeWidth={1.75} />}
          onClick={openAddCourse}
        >
          Add course
        </Button>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" strokeWidth={1.5} />}
          title="No courses added yet"
          description="Add your first workshop or pro course so students can browse it on the academy page."
          action={
            <Button variant="primary" onClick={openAddCourse}>
              Add course
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {courses.map((course) => {
            const isHidden = course.published === false;
            return (
              <Card key={course._id} tone="white" padding="lg" className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-2xl text-espresso">{course.title}</h3>
                      {isHidden && (
                        <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-medium text-espresso-muted">
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-espresso-muted">
                      {course.level} · {course.duration}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-end gap-2">
                    <FormField
                      label="Fee (₹)"
                      type="number"
                      value={fees[course._id] ?? String(course.fee)}
                      onChange={(e) =>
                        setFees((prev) => ({ ...prev, [course._id]: e.target.value }))
                      }
                      containerClassName="w-32 sm:w-36"
                    />
                    <Button variant="primary" onClick={() => void saveFee(course)}>
                      Save
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" onClick={() => openEditCourse(course)}>
                    Edit details
                  </Button>
                  <Button
                    variant="ghost"
                    leftIcon={<Trash2 className="h-4 w-4 text-error" strokeWidth={1.6} />}
                    className="text-error hover:text-error"
                    onClick={() => setDeleteTarget(course)}
                  >
                    Delete course
                  </Button>
                </div>

                <div className="space-y-3 border-t border-sand pt-4">
                  <p className="text-xs font-semibold tracking-[0.08em] uppercase text-espresso">
                    Upcoming batches
                  </p>
                  {course.batches.length === 0 ? (
                    <p className="text-sm text-espresso-muted">No upcoming batches scheduled.</p>
                  ) : (
                    <div className="space-y-2">
                      {course.batches.map((b) => (
                        <div
                          key={b.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] bg-ivory px-3.5 py-1.5 text-sm"
                        >
                          <span>
                            <strong>{b.startDate}</strong> · {b.seats} seats
                          </span>
                          <button
                            type="button"
                            onClick={() => void removeBatch(course, b.id)}
                            className="inline-flex min-h-11 items-center rounded-sm px-2 text-xs font-medium text-error hover:underline focus-visible:outline-2 focus-visible:outline-espresso"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap items-end gap-2 pt-2">
                    <FormField
                      label="New start date"
                      type="date"
                      value={newBatchDate[course._id] ?? ''}
                      onChange={(e) =>
                        setNewBatchDate((prev) => ({ ...prev, [course._id]: e.target.value }))
                      }
                    />
                    <FormField
                      label="Seats"
                      type="number"
                      value={newBatchSeats[course._id] ?? '6'}
                      onChange={(e) =>
                        setNewBatchSeats((prev) => ({ ...prev, [course._id]: e.target.value }))
                      }
                      containerClassName="w-24"
                    />
                    <Button variant="outline" onClick={() => void addBatch(course)}>
                      Add batch
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit course modal */}
      <Modal
        open={courseModalOpen}
        onClose={() => !savingCourse && setCourseModalOpen(false)}
        title={editingCourse ? 'Edit course' : 'Add course'}
        description={
          editingCourse
            ? 'Changes appear on the public Academy page right after saving.'
            : 'Create a new course card for the Academy page. You can add batch dates right after.'
        }
        size="lg"
      >
        <form onSubmit={submitCourse} className="space-y-4">
          {formError && (
            <p role="alert" className="text-sm font-medium text-error">
              {formError}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            <FormField
              label="Course title"
              required
              placeholder="e.g. Bridal hairstyling mastery"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              containerClassName="sm:col-span-3"
            />
            <FormField
              label="Level"
              required
              placeholder="e.g. Beginner"
              value={form.level}
              onChange={(e) => setForm((prev) => ({ ...prev, level: e.target.value }))}
            />
            <FormField
              label="Duration"
              required
              placeholder="e.g. 5 days · 4 hrs/day"
              value={form.duration}
              onChange={(e) => setForm((prev) => ({ ...prev, duration: e.target.value }))}
            />
            <FormField
              label="Fee (₹)"
              type="number"
              required
              min={0}
              value={form.fee}
              onChange={(e) => setForm((prev) => ({ ...prev, fee: e.target.value }))}
            />
            <FormField
              as="textarea"
              rows={2}
              label="Summary"
              required
              placeholder="Short description shown on the course card."
              value={form.summary}
              onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
              containerClassName="sm:col-span-3"
            />
            <FormField
              as="textarea"
              rows={2}
              label="Highlights (one per line)"
              placeholder={'Hands-on practice on real skin\nSmall batch of 6 students'}
              value={form.highlightsText}
              onChange={(e) => setForm((prev) => ({ ...prev, highlightsText: e.target.value }))}
              containerClassName="sm:col-span-3"
            />
            <FormField
              as="textarea"
              rows={2}
              label="Syllabus notes (one per line, optional)"
              placeholder={'Skin prep & undertone matching\nClassic bridal draping'}
              value={form.syllabusText}
              onChange={(e) => setForm((prev) => ({ ...prev, syllabusText: e.target.value }))}
              containerClassName="sm:col-span-3"
            />
          </div>

          <label className="flex min-h-11 items-center gap-2.5 text-sm text-espresso">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm((prev) => ({ ...prev, published: e.target.checked }))}
              className="h-5 w-5 accent-espresso"
            />
            <span>Show this course on the public Academy page</span>
          </label>

          <div className="flex flex-wrap justify-end gap-3 border-t border-sand pt-4">
            <Button
              variant="ghost"
              disabled={savingCourse}
              onClick={() => setCourseModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={savingCourse}>
              {editingCourse ? 'Save changes' : 'Create course'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deletingCourse && setDeleteTarget(null)}
        title="Delete this course?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” and its upcoming batches will be removed from the Academy page. Existing enquiries remain saved in Enquiries.`
            : undefined
        }
        size="sm"
      >
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" disabled={deletingCourse} onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            loading={deletingCourse}
            onClick={() => void confirmDeleteCourse()}
          >
            Delete course
          </Button>
        </div>
      </Modal>
    </div>
  );
}

/* ==========================================================================
 * 5. Reviews / Testimonials tab
 * ========================================================================== */

function ReviewsTab({
  testimonials,
  onRefresh,
}: {
  testimonials: AdminTestimonial[];
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [occasion, setOccasion] = useState('');
  const [quote, setQuote] = useState('');
  const [consent, setConsent] = useState(false);
  const [published, setPublished] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function addReview(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await adminFetch('/api/admin/testimonials', {
        method: 'POST',
        body: JSON.stringify({
          name,
          occasion,
          quote,
          consentConfirmed: consent,
          published: consent && published,
        }),
      });
      setName('');
      setOccasion('');
      setQuote('');
      setConsent(false);
      setPublished(false);
      showToast({ title: 'Review saved', tone: 'success' });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save review.');
    }
  }

  async function deleteReview(id: string) {
    try {
      await adminFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
      showToast({ title: 'Review removed', tone: 'info' });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not delete review',
        description: err instanceof Error ? err.message : 'Please try again.',
        tone: 'error',
      });
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-[2rem] text-espresso">Client reviews</h2>
      <Card tone="white" padding="lg" className="space-y-4">
        <h3 className="font-serif text-2xl text-espresso">Add a review</h3>
        {error && (
          <p role="alert" className="text-sm font-medium text-error">
            {error}
          </p>
        )}
        <form onSubmit={addReview} className="grid gap-4 md:grid-cols-2">
          <FormField
            label="Client name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <FormField
            label="Occasion"
            required
            placeholder="e.g. Bridal, Surat"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
          />
          <FormField
            as="textarea"
            label="Quote"
            required
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            containerClassName="md:col-span-2"
          />
          <div className="space-y-2 md:col-span-2">
            <label className="flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  if (!e.target.checked) setPublished(false);
                }}
                className="mt-1 h-5 w-5 accent-espresso"
              />
              <span>Client confirmed consent to publish this review</span>
            </label>
            <label className={cn('flex items-start gap-2.5 text-sm', !consent && 'opacity-50')}>
              <input
                type="checkbox"
                checked={published}
                disabled={!consent}
                onChange={(e) => setPublished(e.target.checked)}
                className="mt-1 h-5 w-5 accent-espresso"
              />
              <span>Publish on website</span>
            </label>
          </div>
          <div>
            <Button type="submit" variant="primary">
              Save review
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {testimonials.map((t) => (
          <Card key={t._id} tone="white" padding="md" className="space-y-3">
            <p className="text-sm text-espresso-muted">“{t.quote}”</p>
            <div className="flex items-center justify-between gap-2 border-t border-sand pt-3 text-sm">
              <div>
                <p className="font-semibold text-espresso">{t.name}</p>
                <p className="text-xs text-espresso-muted">
                  {t.occasion} · {t.published ? 'Live' : 'Draft / consent pending'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void deleteReview(t._id)}
                className="text-xs font-medium text-error hover:underline"
              >
                Delete
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
 * 6. Studio Info / Settings tab
 * ========================================================================== */

function SettingsTab({
  settings,
  onRefresh,
}: {
  settings: AdminSettings;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState(settings);
  const [areasText, setAreasText] = useState(settings.areas.join(', '));
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          brand: form.brand,
          tagline: form.tagline,
          phone: form.phone,
          whatsapp: form.whatsapp,
          instagramHandle: form.instagramHandle,
          instagramUrl: form.instagramUrl,
          email: form.email || undefined,
          city: form.city,
          areas: areasText
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean),
          hours: form.hours,
          isPlaceholder: false,
        }),
      });
      showToast({ title: 'Studio info updated', tone: 'success' });
      await onRefresh();
    } catch (err) {
      showToast({
        title: 'Could not save settings',
        description: err instanceof Error ? err.message : 'Check the fields and try again.',
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-[2rem] text-espresso">Studio info &amp; contact</h2>
      <Card tone="white" padding="lg">
        <form onSubmit={save} className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Studio name"
            required
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
          />
          <FormField
            label="Phone number"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <FormField
            label="WhatsApp number (digits only)"
            required
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
          />
          <FormField
            label="City"
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
          <FormField
            label="Instagram handle"
            required
            value={form.instagramHandle}
            onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
          />
          <FormField
            label="Instagram URL"
            type="url"
            required
            value={form.instagramUrl}
            onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
          />
          <FormField
            label="Working hours"
            required
            value={form.hours}
            onChange={(e) => setForm({ ...form, hours: e.target.value })}
            containerClassName="md:col-span-2"
          />
          <FormField
            label="Service areas (comma separated)"
            required
            value={areasText}
            onChange={(e) => setAreasText(e.target.value)}
            containerClassName="md:col-span-2"
          />
          <FormField
            as="textarea"
            label="Short tagline"
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            containerClassName="md:col-span-2"
          />
          <div className="md:col-span-2">
            <Button type="submit" variant="primary" loading={saving}>
              {saving ? 'Saving...' : 'Save studio info'}
            </Button>
          </div>
        </form>
      </Card>

      <ChangePasswordCard />
    </div>
  );
}

function ChangePasswordCard() {
  const { showToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleChangePassword(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError('Use at least 8 characters for the new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await adminFetch<{ ok: boolean; signedOutOtherDevices: number }>(
        '/api/admin/change-password',
        {
          method: 'POST',
          body: JSON.stringify({ currentPassword, newPassword }),
        },
      );
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast({
        title: 'Password updated',
        description:
          res.signedOutOtherDevices > 0
            ? `Signed out ${res.signedOutOtherDevices} other device(s).`
            : 'Other devices will be asked to sign in next time.',
        tone: 'success',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update password.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card tone="white" padding="lg" className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-bronze-deep">
          <KeyRound className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <h3 className="font-serif text-2xl text-espresso">Change password</h3>
          <p className="text-sm text-espresso-muted">
            Changing your password automatically signs out all other devices.
          </p>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-[var(--radius-control)] border border-error/40 bg-error-bg px-4 py-3 text-sm font-medium text-error"
        >
          {error}
        </p>
      )}

      <form onSubmit={handleChangePassword} className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2 md:max-w-md">
          <label htmlFor="change-current-password" className="block text-sm font-medium text-espresso">
            Current password
          </label>
          <div className="relative">
            <input
              id="change-current-password"
              type={showCurrent ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-12 w-full rounded-[var(--radius-control)] border border-field-border bg-white pr-12 pl-4 text-base text-espresso focus-visible:outline-2 focus-visible:outline-espresso"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((p) => !p)}
              aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
              className="absolute top-1/2 right-0.5 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[var(--radius-control)] text-espresso-muted hover:bg-sand"
            >
              {showCurrent ? <EyeOff className="h-4 w-4" strokeWidth={1.5} /> : <Eye className="h-4 w-4" strokeWidth={1.5} />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="change-new-password" className="block text-sm font-medium text-espresso">
            New password
          </label>
          <div className="relative">
            <input
              id="change-new-password"
              type={showNew ? 'text' : 'password'}
              autoComplete="new-password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-12 w-full rounded-[var(--radius-control)] border border-field-border bg-white pr-12 pl-4 text-base text-espresso focus-visible:outline-2 focus-visible:outline-espresso"
            />
            <button
              type="button"
              onClick={() => setShowNew((p) => !p)}
              aria-label={showNew ? 'Hide new password' : 'Show new password'}
              className="absolute top-1/2 right-0.5 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[var(--radius-control)] text-espresso-muted hover:bg-sand"
            >
              {showNew ? <EyeOff className="h-4 w-4" strokeWidth={1.5} /> : <Eye className="h-4 w-4" strokeWidth={1.5} />}
            </button>
          </div>
        </div>

        <FormField
          label="Confirm new password"
          type={showNew ? 'text' : 'password'}
          autoComplete="new-password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <div className="md:col-span-2">
          <Button type="submit" variant="primary" loading={saving}>
            {saving ? 'Updating...' : 'Update password'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
