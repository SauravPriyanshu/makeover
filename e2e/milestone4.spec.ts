import { expect, test } from '@playwright/test';

function formatDateInIndia(offsetDays: number): string {
  const target = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(target);
}

test.describe('Milestone 4: Find Your Look & Enquiry Wizard', () => {
  test('rejects a past event date in India time and accepts today or future', async ({ page }) => {
    const yesterday = formatDateInIndia(-1);
    const tomorrow = formatDateInIndia(1);

    await page.goto('/contact');
    const dateInput = page.getByLabel(/Event date/i);
    await dateInput.fill(yesterday);
    await dateInput.blur();

    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('form [role="alert"]')).toContainText(/today or a future date/i);
    await expect(page.getByText(/Step 1 of 4/i)).toBeVisible();

    await dateInput.fill(tomorrow);
    await dateInput.blur();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText(/Step 2 of 4/i)).toBeVisible();
  });

  test('rejects invalid Indian mobile numbers on blur and blocks step advance', async ({ page }) => {
    const tomorrow = formatDateInIndia(2);

    await page.goto('/contact');
    await page.getByLabel(/Event date/i).fill(tomorrow);
    await page.getByRole('button', { name: 'Continue' }).click(); // -> Step 2 (Look)
    await page.getByRole('button', { name: 'Continue' }).click(); // -> Step 3 (You)

    await page.getByLabel(/Your name/i).fill('Meera Nair');
    const phoneInput = page.getByLabel(/Mobile number/i);
    await phoneInput.fill('12345');
    await phoneInput.blur();

    await expect(page.locator('form [role="alert"]')).toContainText(/valid 10-digit Indian mobile/i);

    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText(/Step 3 of 4/i)).toBeVisible();

    // Valid +91 mobile passes
    await phoneInput.fill('+91 98765 43210');
    await phoneInput.blur();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText(/Step 4 of 4/i)).toBeVisible();
  });

  test('Back keeps all typed answers and selections across steps', async ({ page }) => {
    const futureDate = formatDateInIndia(30);

    await page.goto('/contact');
    await page.getByLabel(/Event date/i).fill(futureDate);
    await page.getByLabel(/Venue or area/i).fill('Indiranagar Club');
    await page.getByLabel(/Number of people/i).fill('3');
    await page.getByRole('button', { name: /Signature/i }).click();
    await page.getByRole('button', { name: 'Continue' }).click(); // -> Look

    await page.getByRole('button', { name: 'Soft rose Kanjeevaram' }).click();
    await page.getByLabel(/Style mood/i).fill('Timeless classic');
    await page.getByLabel(/Preferred finish/i).fill('Luminous HD');
    await page.getByRole('button', { name: 'Continue' }).click(); // -> You

    await page.getByLabel(/Your name/i).fill('Ananya Iyer');
    await page.getByLabel(/Mobile number/i).fill('9876543210');
    await page.getByRole('checkbox').check();

    // Go back twice and confirm everything persisted
    await page.getByRole('button', { name: 'Back' }).click(); // -> Look
    await expect(page.getByLabel(/Style mood/i)).toHaveValue('Timeless classic');
    await expect(page.getByLabel(/Preferred finish/i)).toHaveValue('Luminous HD');
    await expect(page.getByRole('button', { name: 'Soft rose Kanjeevaram' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await page.getByRole('button', { name: 'Back' }).click(); // -> Event
    await expect(page.getByLabel(/Event date/i)).toHaveValue(futureDate);
    await expect(page.getByLabel(/Venue or area/i)).toHaveValue('Indiranagar Club');
    await expect(page.getByLabel(/Number of people/i)).toHaveValue('3');
    await expect(page.getByRole('button', { name: /Signature/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('double submit creates only one enquiry and shows WhatsApp handoff link', async ({
    page,
  }) => {
    const futureDate = formatDateInIndia(14);

    await page.goto('/contact');
    await page.getByLabel(/Event date/i).fill(futureDate);
    await page.getByRole('button', { name: 'Continue' }).click(); // -> Look
    await page.getByRole('button', { name: 'Continue' }).click(); // -> You
    await page.getByLabel(/Your name/i).fill('Kavya Rao');
    await page.getByLabel(/Mobile number/i).fill('+919876543210');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Continue' }).click(); // -> Summary

    const submitBtn = page.getByRole('button', { name: 'Submit enquiry' });
    await expect(submitBtn).toBeVisible();
    // Fire two synchronous clicks before disabled state commits to verify in-flight & idempotency guards.
    await submitBtn.evaluate((el) => {
      (el as HTMLButtonElement).click();
      (el as HTMLButtonElement).click();
    });

    await expect(page.getByTestId('enquiry-success')).toBeVisible();
    await expect(page.getByTestId('enquiry-success')).toContainText(/not a confirmed booking/i);

    const waLink = page.getByRole('link', { name: /Continue on WhatsApp/i });
    await expect(waLink).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+\?text=/);

    const savedCount = await page.evaluate(() => {
      const raw = window.sessionStorage.getItem('aanya_mock_enquiries');
      return raw ? Object.keys(JSON.parse(raw)).length : 0;
    });
    expect(savedCount).toBe(1);
  });

  test('failed save preserves all typed answers and offers Retry, WhatsApp and Phone', async ({
    page,
  }) => {
    const futureDate = formatDateInIndia(21);

    await page.goto('/contact?simulateError=1');
    await page.getByLabel(/Event date/i).fill(futureDate);
    await page.getByLabel(/Venue or area/i).fill('Koramangala');
    await page.getByRole('button', { name: 'Continue' }).click(); // -> Look
    await page.getByLabel(/Preferred finish/i).fill('Airbrush');
    await page.getByRole('button', { name: 'Continue' }).click(); // -> You
    await page.getByLabel(/Your name/i).fill('Diya Menon');
    await page.getByLabel(/Mobile number/i).fill('9876501234');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Continue' }).click(); // -> Summary

    await page.getByRole('button', { name: 'Submit enquiry' }).click();

    const errorAlert = page.getByTestId('enquiry-error');
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert.getByRole('link', { name: /WhatsApp/i })).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\//,
    );
    await expect(errorAlert.getByRole('link', { name: /Call/i })).toHaveAttribute('href', /^tel:/);

    // Confirm typed summary values were NOT wiped
    await expect(page.getByText('Diya Menon', { exact: true })).toBeVisible();
    await expect(page.getByText('Koramangala', { exact: true })).toBeVisible();

    // Retry succeeds cleanly
    await errorAlert.getByRole('button', { name: /Retry saving/i }).click();
    await expect(page.getByTestId('enquiry-success')).toBeVisible();
  });

  test('class path shows course questions instead of wedding fields', async ({ page }) => {
    await page.goto('/contact?type=academy');
    await expect(page.getByTestId('academy-step-fields')).toBeVisible();
    await expect(page.getByTestId('event-step-fields')).toHaveCount(0);
    await expect(page.getByLabel(/Which course interests you/i)).toBeVisible();
    await expect(page.getByLabel(/Event date/i)).toHaveCount(0);
  });

  test('Find Your Look filters and prefills the enquiry wizard', async ({ page }) => {
    await page.goto('/find-your-look');
    await page.getByRole('button', { name: 'Bridal', exact: true }).click();
    await page.getByRole('button', { name: 'Luminous HD', exact: true }).click();

    await expect(page.getByText(/1 matching look/i)).toBeVisible();
    await page.getByRole('link', { name: /Enquire with these preferences/i }).click();

    await expect(page).toHaveURL(/\/contact\?/);
    await expect(page.getByText(/Prefilled from your selection/i)).toBeVisible();
  });
});
