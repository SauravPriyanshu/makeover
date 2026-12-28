'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  MessageCircle,
  Phone,
  RotateCcw,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  enquiryFormSchema,
  getTodayInIndia,
  type CourseOption,
  type EnquiryFormValues,
  type EnquirySubmitResult,
  type EnquiryType,
  type LookItem,
  type PackageOption,
  type StudioSettings,
} from '@makeover/shared';
import { EnquirySubmitError, submitEnquiry } from '@/lib/data';
import { Button, Card, Chip, FormField } from '@/components/ui';
import { cn } from '@/lib/cn';

export interface EnquiryPrefill {
  type?: EnquiryType;
  occasion?: string;
  packageName?: string;
  courseSlug?: string;
  lookIds?: string[];
  style?: string;
  finish?: string;
  hair?: string;
  simulateError?: boolean;
}

export interface EnquiryWizardProps {
  settings: StudioSettings;
  looks: LookItem[];
  courses: CourseOption[];
  packages: PackageOption[];
  prefill: EnquiryPrefill;
}

const ENQUIRY_TYPES: Array<{ value: EnquiryType; label: string; hint: string }> = [
  { value: 'bridal', label: 'Bridal & wedding', hint: 'Muhurtham, reception, haldi, mehendi' },
  { value: 'party', label: 'Party & makeover', hint: 'Guests, hair, draping & groups' },
  { value: 'editorial', label: 'Editorial & shoot', hint: 'Fashion, brand, celebrity & stage' },
  { value: 'academy', label: 'Academy / classes', hint: 'Courses, batches & workshops' },
];

const OCCASION_OPTIONS = [
  { value: 'Bridal', label: 'Bridal' },
  { value: 'Muhurtham', label: 'Muhurtham' },
  { value: 'Engagement', label: 'Engagement' },
  { value: 'Reception', label: 'Reception' },
  { value: 'Haldi', label: 'Haldi' },
  { value: 'Mehendi', label: 'Mehendi' },
  { value: 'Sangeet', label: 'Sangeet' },
  { value: 'Pre-wedding', label: 'Pre-wedding shoot' },
  { value: 'Party', label: 'Party / makeover' },
  { value: 'Editorial', label: 'Editorial / fashion shoot' },
];

const EXPERIENCE_OPTIONS = [
  { value: 'beginner', label: 'Complete beginner' },
  { value: 'enthusiast', label: 'Self-taught enthusiast' },
  { value: 'working-artist', label: 'Working artist refreshing skills' },
];

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `enq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function EnquiryWizard({
  settings,
  looks,
  courses,
  packages,
  prefill,
}: EnquiryWizardProps) {
  const [step, setStep] = useState(0);
  const [submitState, setSubmitState] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<EnquirySubmitResult | null>(null);

  // Keeps idempotency key constant across double-clicks & retries for this enquiry session.
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => createIdempotencyKey());
  // Prevents concurrent requests on rapid double-click before React re-renders disabled state.
  const inFlightRef = useRef(false);
  // Deterministic failure flag triggered once if ?simulateError=1 (or sessionStorage test hook) is set.
  const [simulateErrorOnce, setSimulateErrorOnce] = useState(Boolean(prefill.simulateError));

  const todayIST = useMemo(() => getTodayInIndia(), []);

  const initialType: EnquiryType =
    prefill.type ?? (prefill.courseSlug ? 'academy' : 'bridal');

  const {
    register,
    control,
    handleSubmit,
    setValue,
    trigger,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      type: initialType,
      idempotencyKey,
      website: '',
      occasion: prefill.occasion || (initialType === 'party' ? 'Party' : initialType === 'editorial' ? 'Editorial' : 'Bridal'),
      eventDate: '',
      venue: '',
      packageName: prefill.packageName || '',
      peopleCount: '1',
      courseSlug: prefill.courseSlug || courses[0]?.slug || '',
      batchStartDate:
        courses.find((c) => c.slug === prefill.courseSlug)?.batches[0] ||
        courses[0]?.batches[0] ||
        '',
      experienceLevel: 'beginner',
      learningGoal: '',
      lookIds: prefill.lookIds ?? [],
      style: prefill.style || '',
      finish: prefill.finish || '',
      hair: prefill.hair || '',
      notes: '',
      name: '',
      phone: '',
      email: '',
      consent: false,
    },
  });

  const values = useWatch({ control });
  const isAcademy = values.type === 'academy';
  const selectedCourse = courses.find((c) => c.slug === values.courseSlug);
  const selectedLookIds = values.lookIds ?? [];
  const selectedLooks = looks.filter((l) => selectedLookIds.includes(l.id));

  const steps = isAcademy
    ? ['Course', 'Goals', 'You', 'Summary']
    : ['Event', 'Look', 'You', 'Summary'];

  function toggleLookId(id: string) {
    const next = selectedLookIds.includes(id)
      ? selectedLookIds.filter((item) => item !== id)
      : [...selectedLookIds, id];
    setValue('lookIds', next, { shouldDirty: true });
  }

  async function goNext() {
    let fieldsToValidate: (keyof EnquiryFormValues)[] = [];
    if (step === 0) {
      fieldsToValidate = isAcademy
        ? ['courseSlug', 'experienceLevel']
        : ['occasion', 'eventDate'];
    } else if (step === 2) {
      fieldsToValidate = ['name', 'phone', 'email', 'consent'];
    }

    if (fieldsToValidate.length > 0) {
      const ok = await trigger(fieldsToValidate);
      if (!ok) return;
    }

    setStep((prev) => Math.min(prev + 1, steps.length - 1));
  }

  function goBack() {
    setSubmitError(null);
    setSubmitState('idle');
    setStep((prev) => Math.max(prev - 1, 0));
  }

  async function onValidSubmit(data: EnquiryFormValues) {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setSubmitState('loading');
    setSubmitError(null);

    let shouldSimulateError = false;
    if (simulateErrorOnce) {
      shouldSimulateError = true;
      setSimulateErrorOnce(false);
    } else {
      try {
        if (window.sessionStorage.getItem('aanya_simulate_enquiry_error') === 'once') {
          shouldSimulateError = true;
          window.sessionStorage.removeItem('aanya_simulate_enquiry_error');
        }
      } catch {
        // Ignore storage errors.
      }
    }

    try {
      const response = await submitEnquiry(
        { ...data, idempotencyKey },
        { simulateError: shouldSimulateError, delayMs: 450 },
      );
      setResult(response);
      setSubmitState('success');
    } catch (err) {
      if (err instanceof EnquirySubmitError) {
        setSubmitError(err.message);
      } else {
        setSubmitError(
          'We could not save your enquiry right now. Your answers are preserved — please retry or message us on WhatsApp.',
        );
      }
      setSubmitState('error');
    } finally {
      inFlightRef.current = false;
    }
  }

  function handleStartOver() {
    const nextKey = createIdempotencyKey();
    setIdempotencyKey(nextKey);
    setResult(null);
    setSubmitError(null);
    setSubmitState('idle');
    setStep(0);
    reset({
      type: initialType,
      idempotencyKey: nextKey,
      website: '',
      occasion: 'Bridal',
      eventDate: '',
      venue: '',
      packageName: '',
      peopleCount: '1',
      courseSlug: courses[0]?.slug || '',
      batchStartDate: courses[0]?.batches[0] || '',
      experienceLevel: 'beginner',
      learningGoal: '',
      lookIds: [],
      style: '',
      finish: '',
      hair: '',
      notes: '',
      name: '',
      phone: '',
      email: '',
      consent: false,
    });
  }

  // Fallback WhatsApp URL if saving fails (preserves typed details)
  const fallbackWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand}, I tried submitting an enquiry on the website (${values.name || 'Visitor'}, ${values.phone || 'no phone'}). ${isAcademy ? `Course: ${selectedCourse?.title ?? ''}` : `Occasion: ${values.occasion ?? ''}, Date: ${values.eventDate ?? ''}`}`,
  );

  // Success state — real WhatsApp handoff link (never window.open after await!)
  if (submitState === 'success' && result) {
    const waHref = buildWhatsAppUrl(settings.whatsapp, result.whatsappMessage);
    return (
      <Card tone="white" padding="lg" className="space-y-6" data-testid="enquiry-success">
        <div className="flex items-start gap-4">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success-bg text-success">
            <CheckCircle2 className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.08em] uppercase text-success">
              Enquiry received · Reference {result.id}
            </p>
            <h2 className="font-serif text-[2rem] leading-tight text-espresso">
              Thank you — we will review your {isAcademy ? 'class request' : 'date'} soon.
            </h2>
            <p className="max-w-[54ch] text-base text-espresso-muted">
              This is an enquiry only and <strong>not a confirmed booking</strong>. A booking is
              confirmed only after we speak directly about availability and details.
            </p>
          </div>
        </div>

        {result.duplicate && (
          <p className="rounded-[var(--radius-control)] border border-sand bg-ivory px-4 py-3 text-sm text-espresso-muted">
            Your enquiry was already received earlier using the same request key — no duplicate was
            created.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t border-sand pt-5">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-espresso px-6 font-sans text-sm font-medium text-ivory transition-colors hover:bg-espresso-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-espresso"
          >
            <MessageCircle className="h-4 w-4 text-bronze" strokeWidth={1.6} aria-hidden="true" />
            <span>Continue on WhatsApp</span>
          </a>

          <Link
            href="/portfolio"
            className="inline-flex h-12 items-center justify-center rounded-[var(--radius-control)] border border-espresso px-6 font-sans text-sm font-medium text-espresso transition-colors hover:bg-sand/50 focus-visible:outline-2 focus-visible:outline-espresso"
          >
            Browse portfolio
          </Link>

          <Button
            variant="ghost"
            leftIcon={<RotateCcw className="h-4 w-4" strokeWidth={1.5} />}
            onClick={handleStartOver}
          >
            New enquiry
          </Button>
        </div>

        <p className="text-xs text-espresso-muted">
          Mock submit active until the Express API milestone — no data left this browser.
        </p>
      </Card>
    );
  }

  return (
    <Card tone="white" padding="lg" className="space-y-8">
      {/* Progress indicator */}
      <nav aria-label="Enquiry steps" className="space-y-3">
        <div className="flex items-center justify-between text-xs font-medium text-espresso-muted">
          <span>
            Step {step + 1} of {steps.length} · <strong className="text-espresso">{steps[step]}</strong>
          </span>
          <span className="tabular-nums">{Math.round(((step + 1) / steps.length) * 100)}%</span>
        </div>
        <ol className="grid grid-cols-4 gap-2">
          {steps.map((label, index) => {
            const done = index < step;
            const current = index === step;
            return (
              <li key={label} className="space-y-1.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    'block h-1.5 w-full rounded-full transition-colors duration-[var(--duration-hover)]',
                    done || current ? 'bg-espresso' : 'bg-sand',
                  )}
                />
                <span
                  aria-current={current ? 'step' : undefined}
                  className={cn(
                    'block text-xs font-medium',
                    current ? 'text-espresso' : done ? 'text-bronze-deep' : 'text-espresso-muted',
                  )}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Prefill banner */}
      {(selectedLooks.length > 0 || prefill.packageName || prefill.style || prefill.finish) && (
        <div className="rounded-[var(--radius-control)] border border-sand bg-ivory px-4 py-3 text-sm text-espresso-muted">
          <span className="font-semibold text-espresso">Prefilled from your selection:</span>{' '}
          {[
            prefill.packageName ? `${prefill.packageName} package` : null,
            selectedLooks.length > 0
              ? `${selectedLooks.length} saved ${selectedLooks.length === 1 ? 'look' : 'looks'}`
              : null,
            prefill.style ? `Style: ${prefill.style}` : null,
            prefill.finish ? `Finish: ${prefill.finish}` : null,
          ]
            .filter(Boolean)
            .join(' · ')}
        </div>
      )}

      {/* Save error banner — keeps EVERY typed answer intact */}
      {submitState === 'error' && submitError && (
        <div
          role="alert"
          data-testid="enquiry-error"
          className="space-y-4 rounded-[var(--radius-card)] border border-error/45 bg-error-bg p-5"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-error" strokeWidth={1.75} aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-espresso">Could not save enquiry</p>
              <p className="text-sm text-espresso-muted">{submitError}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                void handleSubmit(onValidSubmit)();
              }}
            >
              Retry saving
            </Button>
            <a
              href={fallbackWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-espresso bg-white px-5 text-sm font-medium text-espresso hover:bg-ivory"
            >
              <MessageCircle className="h-4 w-4 text-bronze-deep" strokeWidth={1.5} aria-hidden="true" />
              <span>Message on WhatsApp</span>
            </a>
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-field-border bg-white px-5 text-sm font-medium text-espresso hover:border-espresso"
            >
              <Phone className="h-4 w-4 text-bronze-deep" strokeWidth={1.5} aria-hidden="true" />
              <span>Call {settings.phone}</span>
            </a>
          </div>
        </div>
      )}

      <form
        onSubmit={(event) => {
          void handleSubmit(onValidSubmit)(event);
        }}
        noValidate
        className="space-y-8"
      >
        {/* Hidden honeypot field */}
        <div aria-hidden="true" className="hidden">
          <label htmlFor="enquiry-website">Leave blank</label>
          <input id="enquiry-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </div>

        {/* STEP 0: Event OR Course */}
        {step === 0 && (
          <div className="space-y-6">
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-espresso">What are you enquiring about?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {ENQUIRY_TYPES.map((item) => {
                  const active = values.type === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setValue('type', item.value, { shouldValidate: true });
                        if (item.value === 'party') setValue('occasion', 'Party');
                        if (item.value === 'editorial') setValue('occasion', 'Editorial');
                        if (item.value === 'bridal' && !values.occasion) setValue('occasion', 'Bridal');
                      }}
                      className={cn(
                        'flex min-h-16 flex-col items-start justify-center rounded-[var(--radius-control)] border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-espresso',
                        active
                          ? 'border-espresso bg-espresso text-ivory'
                          : 'border-field-border/65 bg-ivory/40 text-espresso hover:border-espresso',
                      )}
                    >
                      <span className="text-sm font-semibold">{item.label}</span>
                      <span
                        className={cn(
                          'mt-0.5 text-xs',
                          active ? 'text-ivory/85' : 'text-espresso-muted',
                        )}
                      >
                        {item.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {isAcademy ? (
              <div className="grid gap-6 md:grid-cols-2" data-testid="academy-step-fields">
                <FormField
                  as="select"
                  label="Which course interests you?"
                  required
                  error={errors.courseSlug?.message}
                  options={courses.map((c) => ({
                    value: c.slug,
                    label: `${c.title} (${c.duration})`,
                  }))}
                  {...register('courseSlug', {
                    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
                      const nextCourse = courses.find((c) => c.slug === e.target.value);
                      if (nextCourse?.batches[0]) {
                        setValue('batchStartDate', nextCourse.batches[0]);
                      }
                    },
                  })}
                />

                <FormField
                  as="select"
                  label="Preferred batch date"
                  options={(selectedCourse?.batches ?? []).map((date) => ({
                    value: date,
                    label: date,
                  }))}
                  hint="Upcoming small-batch starts (YYYY-MM-DD)."
                  {...register('batchStartDate')}
                />

                <FormField
                  as="select"
                  label="Current experience level"
                  required
                  error={errors.experienceLevel?.message}
                  options={EXPERIENCE_OPTIONS}
                  containerClassName="md:col-span-2"
                  {...register('experienceLevel')}
                />
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2" data-testid="event-step-fields">
                <FormField
                  as="select"
                  label="Occasion / service"
                  required
                  error={errors.occasion?.message}
                  options={OCCASION_OPTIONS}
                  {...register('occasion')}
                />

                <FormField
                  type="date"
                  label="Event date"
                  required
                  min={todayIST}
                  error={errors.eventDate?.message}
                  hint={`Today or later in India time (${todayIST}).`}
                  {...register('eventDate')}
                />

                <FormField
                  label="Venue or area"
                  placeholder="e.g. Vesu, Surat or destination"
                  {...register('venue')}
                />

                <FormField
                  label="Number of people"
                  placeholder="e.g. 1 (bride only) or 4"
                  {...register('peopleCount')}
                />

                <fieldset className="space-y-3 md:col-span-2">
                  <legend className="text-sm font-medium text-espresso">
                    Package interest (optional)
                  </legend>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {packages.map((pkg) => {
                      const active = values.packageName === pkg.name;
                      return (
                        <button
                          key={pkg.name}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setValue('packageName', active ? '' : pkg.name)}
                          className={cn(
                            'rounded-[var(--radius-control)] border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-espresso',
                            active
                              ? 'border-espresso bg-sand text-espresso'
                              : 'border-field-border/55 bg-white text-espresso hover:border-espresso',
                          )}
                        >
                          <span className="flex items-center justify-between text-sm font-semibold">
                            {pkg.name}
                            {active && <Check className="h-4 w-4 text-espresso" strokeWidth={2} aria-hidden="true" />}
                          </span>
                          <span className="mt-1 block text-xs text-espresso-muted">
                            {pkg.summary}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            )}
          </div>
        )}

        {/* STEP 1: Look preferences OR Academy Goals */}
        {step === 1 && (
          <div className="space-y-6">
            {isAcademy ? (
              <>
                <FormField
                  as="textarea"
                  label="What would you love to learn or improve?"
                  placeholder="e.g. Skin prep for Indian undertones, bridal eye blending, building a client kit..."
                  {...register('learningGoal')}
                />
                <FormField
                  as="textarea"
                  label="Anything else we should know? (optional)"
                  placeholder="Preferred timing, questions about practice models, or kit details..."
                  {...register('notes')}
                />
              </>
            ) : (
              <>
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-espresso">
                    Inspiration looks (optional — tap to include)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {looks.map((look) => (
                      <Chip
                        key={look.id}
                        selected={selectedLookIds.includes(look.id)}
                        onClick={() => toggleLookId(look.id)}
                      >
                        {look.title}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                  <FormField
                    label="Style mood"
                    placeholder="e.g. Soft glam, classic"
                    {...register('style')}
                  />
                  <FormField
                    label="Preferred finish"
                    placeholder="e.g. Luminous HD, airbrush"
                    {...register('finish')}
                  />
                  <FormField
                    label="Hair direction"
                    placeholder="e.g. Low bun, waves"
                    {...register('hair')}
                  />
                </div>

                <FormField
                  as="textarea"
                  label="Outfit, jewellery or timing notes (optional)"
                  placeholder="Share saree/lehenga colours, outdoor vs indoor lighting, or morning call time..."
                  {...register('notes')}
                />
              </>
            )}
          </div>
        )}

        {/* STEP 2: You (contact + consent) */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <FormField
                label="Your name"
                required
                placeholder="e.g. Meera Nair"
                autoComplete="name"
                error={errors.name?.message}
                {...register('name')}
              />

              <FormField
                type="tel"
                label="Mobile number"
                required
                placeholder="+91 98765 43210"
                autoComplete="tel"
                hint="Indian mobile number, with or without +91."
                error={errors.phone?.message}
                {...register('phone')}
              />

              <FormField
                type="email"
                label="Email (optional)"
                placeholder="you@example.com"
                autoComplete="email"
                error={errors.email?.message}
                containerClassName="md:col-span-2"
                {...register('email')}
              />
            </div>

            <div className="space-y-2 rounded-[var(--radius-control)] border border-sand bg-ivory/65 p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 h-5 w-5 shrink-0 rounded border-field-border accent-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                  {...register('consent')}
                />
                <span className="text-sm leading-relaxed text-espresso">
                  I agree to share these details so {settings.brand} can reply about availability.
                  Read our{' '}
                  <Link
                    href="/privacy"
                    className="font-medium text-bronze-deep underline underline-offset-4 hover:text-espresso"
                  >
                    privacy policy
                  </Link>
                  .
                </span>
              </label>
              {errors.consent?.message && (
                <p role="alert" className="text-sm font-medium text-error">
                  {errors.consent.message}
                </p>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: Summary */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-4 rounded-[var(--radius-card)] border border-sand bg-ivory/75 p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-sand pb-3">
                <h2 className="font-serif text-2xl text-espresso">Enquiry summary</h2>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="text-sm font-medium text-bronze-deep underline underline-offset-4 hover:text-espresso"
                >
                  Edit details
                </button>
              </div>

              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <SummaryItem label="Type" value={isAcademy ? 'Academy / classes' : values.type ?? ''} />
                {isAcademy ? (
                  <>
                    <SummaryItem label="Course" value={selectedCourse?.title ?? values.courseSlug ?? ''} />
                    <SummaryItem label="Preferred batch" value={values.batchStartDate || 'Flexible'} />
                    <SummaryItem label="Experience" value={values.experienceLevel || '—'} />
                    <SummaryItem label="Goal" value={values.learningGoal || '—'} />
                  </>
                ) : (
                  <>
                    <SummaryItem label="Occasion" value={values.occasion || '—'} />
                    <SummaryItem label="Event date" value={values.eventDate || '—'} />
                    <SummaryItem label="Package" value={values.packageName || 'Not specified'} />
                    <SummaryItem label="Venue / area" value={values.venue || '—'} />
                    <SummaryItem label="People" value={values.peopleCount || '—'} />
                    <SummaryItem
                      label="Look preferences"
                      value={
                        [values.style, values.finish, values.hair].filter(Boolean).join(' · ') ||
                        'Open to suggestions'
                      }
                    />
                    <SummaryItem
                      label="Saved looks"
                      value={selectedLooks.map((l) => l.title).join(', ') || 'None attached'}
                    />
                  </>
                )}
                <SummaryItem label="Name" value={values.name || '—'} />
                <SummaryItem label="Mobile" value={values.phone || '—'} />
                {values.email && <SummaryItem label="Email" value={values.email} />}
                {values.notes && <SummaryItem label="Notes" value={values.notes} />}
              </dl>
            </div>

            <p className="text-sm text-espresso-muted">
              Submitting this form checks availability — it does <strong>not</strong> confirm a
              booking. After saving, you will get a ready-to-send WhatsApp link.
            </p>
          </div>
        )}

        {/* Navigation footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand pt-6">
          <Button
            type="button"
            variant="ghost"
            onClick={goBack}
            disabled={step === 0 || submitState === 'loading'}
            leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.5} />}
          >
            Back
          </Button>

          {step < steps.length - 1 ? (
            <Button
              key="wizard-continue"
              type="button"
              variant="primary"
              onClick={goNext}
              rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
            >
              Continue
            </Button>
          ) : (
            <Button
              key="wizard-submit"
              type="submit"
              variant="primary"
              loading={submitState === 'loading'}
              disabled={submitState === 'loading'}
            >
              {submitState === 'loading' ? 'Sending enquiry...' : 'Submit enquiry'}
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs font-medium tracking-[0.06em] uppercase text-bronze-deep">{label}</dt>
      <dd className="text-espresso break-words">{value}</dd>
    </div>
  );
}
