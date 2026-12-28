'use client';

import React, { useId } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

interface BaseFieldProps {
  label: string;
  id?: string;
  hint?: string;
  error?: string;
  success?: string;
  required?: boolean;
  hideLabel?: boolean;
  containerClassName?: string;
}

export interface TextFieldProps
  extends BaseFieldProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  as?: 'input';
}

export interface TextAreaFieldProps
  extends BaseFieldProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  as: 'textarea';
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldProps
  extends BaseFieldProps,
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  as: 'select';
  options: SelectOption[];
  placeholder?: string;
}

export type FormFieldProps = TextFieldProps | TextAreaFieldProps | SelectFieldProps;

function getControlClasses(hasError: boolean, hasSuccess: boolean, disabled?: boolean) {
  return cn(
    'w-full rounded-[var(--radius-control)] border bg-white px-4 font-sans text-base text-espresso placeholder:text-espresso-muted/70 transition-[border-color,background-color,box-shadow] duration-[var(--duration-hover)] ease-[var(--ease-studio)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso',
    hasError
      ? 'border-error bg-error-bg/45 focus-visible:outline-error'
      : hasSuccess
        ? 'border-success bg-success-bg/45 focus-visible:outline-success'
        : 'border-field-border hover:border-espresso',
    disabled && 'cursor-not-allowed bg-sand/55 text-espresso/55 border-field-border/45',
  );
}

export function FormField(props: FormFieldProps) {
  const generatedId = useId();
  const fieldId = props.id ?? generatedId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const successId = `${fieldId}-success`;

  const hasError = Boolean(props.error);
  const hasSuccess = !hasError && Boolean(props.success);

  const describedBy =
    [props.hint ? hintId : null, hasError ? errorId : null, hasSuccess ? successId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-2', props.containerClassName)}>
      <label
        htmlFor={fieldId}
        className={cn(
          'font-sans text-sm font-medium text-espresso',
          props.hideLabel && 'sr-only',
        )}
      >
        {props.label}
        {props.required && (
          <span className="ml-1 text-bronze-deep" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {props.as === 'textarea' ? (
        <TextareaControl
          props={props}
          fieldId={fieldId}
          describedBy={describedBy}
          hasError={hasError}
          hasSuccess={hasSuccess}
        />
      ) : props.as === 'select' ? (
        <SelectControl
          props={props}
          fieldId={fieldId}
          describedBy={describedBy}
          hasError={hasError}
          hasSuccess={hasSuccess}
        />
      ) : (
        <InputControl
          props={props}
          fieldId={fieldId}
          describedBy={describedBy}
          hasError={hasError}
          hasSuccess={hasSuccess}
        />
      )}

      {props.hint && !hasError && !hasSuccess && (
        <p id={hintId} className="text-sm text-espresso-muted">
          {props.hint}
        </p>
      )}

      {hasError && (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 text-sm font-medium text-error">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{props.error}</span>
        </p>
      )}

      {hasSuccess && (
        <p id={successId} className="flex items-start gap-1.5 text-sm font-medium text-success">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{props.success}</span>
        </p>
      )}
    </div>
  );
}

function InputControl({
  props,
  fieldId,
  describedBy,
  hasError,
  hasSuccess,
}: {
  props: TextFieldProps;
  fieldId: string;
  describedBy?: string;
  hasError: boolean;
  hasSuccess: boolean;
}) {
  const {
    as: _as,
    label: _label,
    id: _id,
    hint: _hint,
    error: _error,
    success: _success,
    hideLabel: _hideLabel,
    containerClassName: _containerClassName,
    className,
    required,
    disabled,
    ...rest
  } = props;

  return (
    <input
      id={fieldId}
      required={required}
      disabled={disabled}
      aria-invalid={hasError || undefined}
      aria-describedby={describedBy}
      className={cn(getControlClasses(hasError, hasSuccess, disabled), 'h-12', className)}
      {...rest}
    />
  );
}

function TextareaControl({
  props,
  fieldId,
  describedBy,
  hasError,
  hasSuccess,
}: {
  props: TextAreaFieldProps;
  fieldId: string;
  describedBy?: string;
  hasError: boolean;
  hasSuccess: boolean;
}) {
  const {
    as: _as,
    label: _label,
    id: _id,
    hint: _hint,
    error: _error,
    success: _success,
    hideLabel: _hideLabel,
    containerClassName: _containerClassName,
    className,
    required,
    disabled,
    rows = 4,
    ...rest
  } = props;

  return (
    <textarea
      id={fieldId}
      rows={rows}
      required={required}
      disabled={disabled}
      aria-invalid={hasError || undefined}
      aria-describedby={describedBy}
      className={cn(
        getControlClasses(hasError, hasSuccess, disabled),
        'min-h-28 resize-y py-3',
        className,
      )}
      {...rest}
    />
  );
}

function SelectControl({
  props,
  fieldId,
  describedBy,
  hasError,
  hasSuccess,
}: {
  props: SelectFieldProps;
  fieldId: string;
  describedBy?: string;
  hasError: boolean;
  hasSuccess: boolean;
}) {
  const {
    as: _as,
    label: _label,
    id: _id,
    hint: _hint,
    error: _error,
    success: _success,
    hideLabel: _hideLabel,
    containerClassName: _containerClassName,
    className,
    required,
    disabled,
    options,
    placeholder,
    ...rest
  } = props;

  return (
    <div className="relative">
      <select
        id={fieldId}
        required={required}
        disabled={disabled}
        aria-invalid={hasError || undefined}
        aria-describedby={describedBy}
        className={cn(
          getControlClasses(hasError, hasSuccess, disabled),
          'h-12 appearance-none pr-11',
          className,
        )}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled={required}>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-muted"
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </div>
  );
}
