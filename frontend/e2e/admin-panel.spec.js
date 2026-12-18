import { expect, test } from '@playwright/test';

const ADMIN_EMAIL = 'e2e-admin@ashishgehlot.dev';
const ADMIN_PASSWORD = 'E2eTestPass@2026';
const ADMIN_BASE_PATH = '/ashish-control-panel';
const ADMIN_LOGIN_PATH = `${ADMIN_BASE_PATH}/login`;

const TINY_PNG_BUFFER = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);
const SAMPLE_PDF_BUFFER = Buffer.from('%PDF-1.4\n%PlaywrightE2ECV\n%%EOF', 'utf8');

const attachErrorListeners = (page, { allow401 = false } = {}) => {
  const consoleErrors = [];
  const pageErrors = [];
  const serverErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (allow401 && text.includes('401')) return;
      consoleErrors.push(text);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (res) => {
    if (res.status() >= 500) {
      serverErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  return {
    assertClean() {
      expect(pageErrors, `Uncaught page errors: ${pageErrors.join(' | ')}`).toEqual([]);
      expect(serverErrors, `Server 5xx errors: ${serverErrors.join(' | ')}`).toEqual([]);
      expect(consoleErrors, `Browser console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
    },
  };
};

const loginAsAdmin = async (page) => {
  await page.goto(ADMIN_LOGIN_PATH);
  await page.locator('#admin-email').fill(ADMIN_EMAIL);
  await page.locator('#admin-password').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Sign In to Dashboard' }).click();
  await expect(page).toHaveURL(/\/ashish-control-panel$/);
  await expect(page.getByText(`Signed in as ${ADMIN_EMAIL}`)).toBeVisible();
};

test.describe.serial('Portfolio Admin Panel Deep E2E Verification', () => {
  test('1. Unauthorized access redirects to login and invalid login shows error', async ({ page }) => {
    const tracker = attachErrorListeners(page, { allow401: true });

    // Direct /admin and /admin/login probes must silently redirect to public home
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/$/);
    await page.goto('/admin/login');
    await expect(page).toHaveURL(/\/$/);

    // Unauthenticated stealth admin path redirects to stealth login
    await page.goto(ADMIN_BASE_PATH);
    await expect(page).toHaveURL(/\/ashish-control-panel\/login$/);

    await page.locator('#admin-email').fill(ADMIN_EMAIL);
    await page.locator('#admin-password').fill('WrongPassword!999');
    await page.getByRole('button', { name: 'Sign In to Dashboard' }).click();
    await expect(page.getByText('Invalid credentials')).toBeVisible();

    tracker.assertClean();
  });

  test('2. Admin login, dashboard database stats, sidebar navigation, refresh persistence, and mobile responsiveness', async ({
    page,
  }) => {
    const tracker = attachErrorListeners(page);

    await loginAsAdmin(page);

    // Wait for real database statistics on Overview
    await expect(page.getByText('Total Projects')).toBeVisible();
    await expect(page.getByText('Total Skills')).toBeVisible();
    await expect(page.getByText('Total Messages')).toBeVisible();
    await expect(page.getByText('15', { exact: true }).first()).toBeVisible();

    // Refresh persistence check
    await page.reload();
    await expect(page).toHaveURL(/\/ashish-control-panel$/);
    await expect(page.getByText(`Signed in as ${ADMIN_EMAIL}`)).toBeVisible();

    // All sidebar navigation
    const tabs = [
      { button: 'Projects', heading: 'Project Management' },
      { button: 'Skills', heading: 'Skills Management' },
      { button: 'Experience', heading: 'Experience Management' },
      { button: 'Education', heading: 'Education Management' },
      { button: 'Messages', heading: 'Contact Messages' },
      { button: 'Activity', heading: 'Admin Activity & Audit Logs' },
      { button: 'Settings', heading: 'Profile & Contact Settings' },
      { button: 'Overview', heading: 'Recent Messages' },
    ];

    for (const tab of tabs) {
      await page.getByRole('button', { name: tab.button, exact: true }).click();
      await expect(page.getByRole('heading', { name: tab.heading })).toBeVisible();
    }

    // Mobile responsiveness check (375x812)
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole('button', { name: 'Projects', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Project Management' })).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(hasOverflow).toBe(false);

    // Public portfolio Hero + mobile responsiveness check
    await page.goto('/');
    await expect(page.getByText('Open to Opportunities')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Explore My Work' })).toBeVisible();
    const heroImgOk = await page.evaluate(() => {
      const img = document.querySelector('img[src="/images/hero-dev.jpg"]');
      return Boolean(img && img.complete && img.naturalWidth > 0);
    });
    expect(heroImgOk).toBe(true);
    const publicOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(publicOverflow).toBe(false);

    tracker.assertClean();
  });

  test('3. Projects CRUD with image upload, View modal, search/filter, and public portfolio sync', async ({
    page,
  }) => {
    const tracker = attachErrorListeners(page);
    await loginAsAdmin(page);

    await page.getByRole('button', { name: 'Projects', exact: true }).click();
    await page.getByRole('button', { name: 'Add Project' }).click();

    await page.getByPlaceholder('Project Title').fill('E2E Test Project');
    await page.getByPlaceholder('Category (e.g. Smart Agriculture Platform)').fill('E2E QA Suite');
    await page.getByPlaceholder('Project Description').fill('Automated Playwright E2E verified project.');
    await page
      .getByPlaceholder('Technologies (comma-separated: React.js, Node.js, MongoDB)')
      .fill('React.js, Playwright');
    await page.getByPlaceholder('Features (comma-separated)').fill('Live Sync, Image Upload');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'e2e-shot.png',
      mimeType: 'image/png',
      buffer: TINY_PNG_BUFFER,
    });
    await expect(page.getByAltText('Project preview')).toBeVisible();
    await page.getByLabel('Featured on Home').check();
    await page.getByRole('button', { name: 'Create Project' }).click();

    await expect(page.getByText('Project created successfully')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'E2E Test Project' })).toBeVisible();

    // Search & View modal
    await page.getByPlaceholder('Search projects or tech...').fill('E2E Test Project');
    await page.getByRole('button', { name: 'View', exact: true }).first().click();
    await expect(page.getByRole('dialog')).toContainText('Live Sync');
    await page.getByRole('button', { name: 'Close project details' }).click();

    // Edit project
    await page.getByRole('button', { name: 'Edit', exact: true }).first().click();
    await page.getByPlaceholder('Project Title').fill('E2E Project Updated');
    await page.getByRole('button', { name: 'Update Project' }).click();
    await expect(page.getByText('Project updated successfully')).toBeVisible();
    await page.getByPlaceholder('Search projects or tech...').fill('E2E Project Updated');
    await expect(page.getByRole('heading', { name: 'E2E Project Updated' })).toBeVisible();

    // Verify public portfolio sync
    await page.goto('/');
    const viewAllBtn = page.getByRole('button', { name: /View All .* Projects/i });
    if (await viewAllBtn.isVisible()) {
      await viewAllBtn.click();
    }
    await expect(page.getByRole('heading', { name: 'E2E Project Updated' })).toBeVisible();

    // Return to admin Projects tab: verify reorder and then delete test project
    await page.goto(ADMIN_BASE_PATH);
    await page.getByRole('button', { name: 'Projects', exact: true }).click();
    await page.getByRole('button', { name: 'Move down' }).first().click();
    await expect(page.getByText('Projects order updated')).toBeVisible();
    await page.getByRole('button', { name: 'Move up' }).nth(1).click();
    await expect(page.getByText('Projects order updated')).toBeVisible();

    await page.getByPlaceholder('Search projects or tech...').fill('E2E Project Updated');
    await page.getByRole('button', { name: 'Delete', exact: true }).first().click();
    await page.getByRole('button', { name: 'Delete Project' }).click();
    await expect(page.getByText('Project deleted')).toBeVisible();

    tracker.assertClean();
  });

  test('4. Skills, Experience, and Education CRUD with public portfolio sync', async ({ page }) => {
    const tracker = attachErrorListeners(page);
    await loginAsAdmin(page);

    // Skills CRUD
    await page.getByRole('button', { name: 'Skills', exact: true }).click();
    await page.getByRole('button', { name: 'Add Skill' }).click();
    await page.getByPlaceholder('Technology Name').fill('PlaywrightE2E');
    await page.locator('form select').selectOption('Tools');
    await page.locator('form').getByRole('button', { name: 'Add Skill' }).click();
    await expect(page.getByText('Skill added')).toBeVisible();

    await page.getByPlaceholder('Search skills...').fill('PlaywrightE2E');
    await page.getByRole('button', { name: 'Edit PlaywrightE2E' }).click();
    await page.getByPlaceholder('Technology Name').fill('PlaywrightUpdated');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Skill updated')).toBeVisible();

    // Experience CRUD
    await page.getByRole('button', { name: 'Experience', exact: true }).click();
    await page.getByRole('button', { name: 'Add Experience' }).click();
    await page.getByPlaceholder('Company Name').fill('E2E Automation Labs');
    await page.getByPlaceholder('Position / Designation').fill('QA Engineer');
    await page.getByPlaceholder('Duration (e.g. June 2025 – October 2025)').fill('Jan 2026 – Mar 2026');
    await page.getByRole('button', { name: 'Save Experience' }).click();
    await expect(page.getByText('Experience added')).toBeVisible();
    await expect(page.getByText('E2E Automation Labs')).toBeVisible();

    // Education CRUD
    await page.getByRole('button', { name: 'Education', exact: true }).click();
    await page.getByRole('button', { name: 'Add Education' }).click();
    await page.getByPlaceholder('Degree (e.g. B.Tech – Computer Science)').fill('M.Tech E2E Testing');
    await page.getByPlaceholder('College / Institution Name').fill('E2E Institute');
    await page.getByRole('button', { name: 'Save Education' }).click();
    await expect(page.getByText('Education added')).toBeVisible();
    await expect(page.getByText('M.Tech E2E Testing')).toBeVisible();

    // Verify public portfolio displays all newly added entities
    await page.goto('/');
    await expect(page.getByText('PlaywrightUpdated').first()).toBeVisible();
    await expect(page.getByText('E2E Automation Labs').first()).toBeVisible();
    await expect(page.getByText('M.Tech E2E Testing').first()).toBeVisible();

    // Cleanup Skill, Experience, Education
    await page.goto(ADMIN_BASE_PATH);
    await page.getByRole('button', { name: 'Skills', exact: true }).click();
    await page.getByPlaceholder('Search skills...').fill('PlaywrightUpdated');
    await page.getByRole('button', { name: 'Delete PlaywrightUpdated' }).click();
    await page.getByRole('button', { name: 'Remove Skill' }).click();
    await expect(page.getByText('Skill removed')).toBeVisible();

    await page.getByRole('button', { name: 'Experience', exact: true }).click();
    const expCard = page.locator('div.bg-white', { hasText: 'E2E Automation Labs' }).first();
    await expCard.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('button', { name: 'Delete Experience' }).click();
    await expect(page.getByText('Experience deleted')).toBeVisible();

    await page.getByRole('button', { name: 'Education', exact: true }).click();
    const eduCard = page.locator('div.bg-white', { hasText: 'M.Tech E2E Testing' }).first();
    await eduCard.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('button', { name: 'Delete Education' }).click();
    await expect(page.getByText('Education deleted')).toBeVisible();

    tracker.assertClean();
  });

  test('5. Contact message submission, admin read/unread/filter/delete, profile & CV upload/download, and logout', async ({
    page,
    request,
  }) => {
    const tracker = attachErrorListeners(page);

    // Submit message on public portfolio
    await page.goto('/');
    await page.locator('#fullName').fill('E2E Recruiter');
    await page.locator('#email').fill('recruiter@e2e.dev');
    await page.locator('#subject').fill('E2E Interview');
    await page.locator('#message').fill('Verifying live message delivery to Admin CMS.');
    await page.getByRole('button', { name: 'Send Message' }).click();
    await expect(page.getByRole('alert')).toContainText('Thank you');

    // Login to admin and manage message
    await loginAsAdmin(page);
    await page.getByRole('button', { name: /^Messages/ }).click();
    await expect(page.getByRole('heading', { name: 'E2E Interview' })).toBeVisible();

    await page.getByRole('button', { name: 'Mark as Read' }).first().click();
    await expect(page.getByText('Marked as read')).toBeVisible();
    await page.getByRole('button', { name: 'Mark Unread' }).first().click();
    await expect(page.getByText('Marked as unread')).toBeVisible();

    await page.getByRole('button', { name: 'Delete', exact: true }).first().click();
    await page.getByRole('button', { name: 'Delete Message' }).click();
    await expect(page.getByText('Message deleted')).toBeVisible();

    // Settings update + CV upload & download + public sync
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByPlaceholder('Indore, Madhya Pradesh, India').fill('Bhopal, MP, India');
    await page.getByPlaceholder('e.g. 3+').fill('4+');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'e2e-custom-cv.pdf',
      mimeType: 'application/pdf',
      buffer: SAMPLE_PDF_BUFFER,
    });
    await page.getByRole('button', { name: 'Save Settings' }).click();
    await expect(page.getByText('Portfolio settings saved')).toBeVisible();
    await expect(page.getByText('Active CV: Custom uploaded PDF')).toBeVisible();

    const customCvResp = await request.get('/api/config/cv');
    expect(customCvResp.status()).toBe(200);
    expect(await customCvResp.text()).toContain('%PlaywrightE2ECV');

    // Public portfolio reflects updated profile settings + lazy FarmWise teaser video
    await page.goto('/');
    await expect(page.getByText('Bhopal, MP, India').first()).toBeVisible();
    await expect(page.getByText('CGPA: 7.0')).toBeVisible();
    await expect(page.getByText('Verified Certifications')).toBeVisible();
    await expect(page.getByText('Frontend Developer (React) Certification - HackerRank')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy email address' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy contact email' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Quick Call' })).toHaveAttribute('href', /^tel:/);
    await expect(page.getByRole('link', { name: 'Quick Email' })).toHaveAttribute('href', /^mailto:/);
    await expect(page.locator('video')).toHaveCount(0);

    const farmwiseCard = page.locator('article').filter({ hasText: 'FARMWISE' }).first();
    await expect(farmwiseCard.getByRole('link', { name: 'Live Demo' })).toBeVisible();
    await expect(farmwiseCard.getByRole('button', { name: 'Play FARMWISE teaser video' })).toBeVisible();
    await farmwiseCard.getByRole('button', { name: 'Watch Teaser' }).click();

    const teaserVideo = page.getByRole('dialog').locator('video');
    await expect(teaserVideo).toBeVisible();
    await expect(teaserVideo).toHaveAttribute('src', '/videos/farmwise-teaser.mp4');

    // Step through FarmWise -> VyaparDesk -> ShoeKart teasers inside the modal
    await page.getByRole('dialog').getByRole('button', { name: 'Next project' }).click();
    await expect(page.getByRole('dialog').locator('video')).toHaveAttribute(
      'src',
      '/videos/vyapardesk-teaser.mp4'
    );
    await page.getByRole('dialog').getByRole('button', { name: 'Next project' }).click();
    await expect(page.getByRole('dialog').locator('video')).toHaveAttribute(
      'src',
      '/videos/shoekart-teaser.mp4'
    );

    await page.getByRole('dialog').getByRole('button', { name: 'Screenshot' }).click();
    await expect(page.getByRole('dialog').locator('img')).toBeVisible();
    await page.getByRole('button', { name: 'Close project details' }).click();

    // Verify thumbnail Play badge also launches teaser directly
    await page
      .locator('article')
      .filter({ hasText: 'VYAPARDESK' })
      .first()
      .getByRole('button', { name: 'Play VYAPARDESK teaser video' })
      .click();
    await expect(page.getByRole('dialog').locator('video')).toHaveAttribute(
      'src',
      '/videos/vyapardesk-teaser.mp4'
    );
    await page.getByRole('button', { name: 'Close project details' }).click();

    // Preview generated ATS CV inline + restore auto-generated CV and logout
    await page.goto(ADMIN_BASE_PATH);
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('button', { name: 'Preview Generated ATS CV' }).click();
    await expect(page.locator('iframe[title="Resume PDF Preview"]')).toBeVisible();
    await page.getByRole('button', { name: 'Close Preview' }).click();

    await page.getByRole('button', { name: 'Remove Custom CV' }).click();
    await page.getByRole('button', { name: 'Save Settings' }).click();
    await expect(page.getByText('Active CV: Auto-generated dynamic resume PDF')).toBeVisible();

    // Verify Activity tab shows recorded admin audit events
    await page.getByRole('button', { name: 'Activity', exact: true }).click();
    await expect(page.getByText(/Updated portfolio settings/i).first()).toBeVisible();

    await page.getByRole('button', { name: 'Logout' }).click();
    await expect(page).toHaveURL(/\/ashish-control-panel\/login$/);

    // Protected route check after logout
    await page.goto(ADMIN_BASE_PATH);
    await expect(page).toHaveURL(/\/ashish-control-panel\/login$/);

    tracker.assertClean();
  });
});
