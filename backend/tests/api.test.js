import { spawn } from 'child_process';
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_DIR = path.resolve(__dirname, '..');
const TEST_PORT = 5055;
const ORIGIN = `http://127.0.0.1:${TEST_PORT}`;
const BASE = `${ORIGIN}/api`;

const waitForServer = async () => {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`${BASE}/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('Backend test server failed to start in time');
};

const run = async () => {
  const proc = spawn('node', ['src/server.js'], {
    cwd: BACKEND_DIR,
    env: { ...process.env, PORT: String(TEST_PORT) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderr = '';
  proc.stderr.on('data', (d) => (stderr += d.toString()));

  try {
    await waitForServer();

    const [health, origConfig, projects, skills, exp, edu] = await Promise.all([
      fetch(`${BASE}/health`).then((r) => r.json()),
      fetch(`${BASE}/config`).then((r) => r.json()),
      fetch(`${BASE}/projects`).then((r) => r.json()),
      fetch(`${BASE}/skills`).then((r) => r.json()),
      fetch(`${BASE}/experience`).then((r) => r.json()),
      fetch(`${BASE}/education`).then((r) => r.json()),
    ]);

    const corsRes = await fetch(`${BASE}/config`, {
      headers: { Origin: 'https://portfolio-frontend-zeta-jet.vercel.app' },
    });
    assert.strictEqual(
      corsRes.headers.get('access-control-allow-origin'),
      'https://portfolio-frontend-zeta-jet.vercel.app'
    );
    console.log('✓ Production frontend CORS origin verified');

    assert.strictEqual(health.status, 'OK');
    assert.ok(projects.data.length >= 3);
    assert.ok(skills.data.length >= 15);
    assert.ok(exp.data.length >= 1);
    assert.ok(edu.data.length >= 1);
    console.log('✓ Public endpoints verified');

    const cvRes = await fetch(`${BASE}/config/cv`);
    assert.strictEqual(cvRes.status, 200);
    const cvBuf = Buffer.from(await cvRes.arrayBuffer());
    assert.ok(cvBuf.toString('utf8', 0, 5) === '%PDF-');
    console.log(`✓ CV PDF stream verified (${cvBuf.length} bytes)`);

    assert.strictEqual((await fetch(`${BASE}/dashboard/stats`)).status, 401);
    assert.strictEqual((await fetch(`${BASE}/projects/not-a-valid-id`)).status, 400);
    console.log('✓ Auth guard (401) & CastError handling (400) verified');

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@ashishgehlot.dev';
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe@2026';

    const loginRes = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: adminPassword }),
    }).then((r) => r.json());
    assert.ok(loginRes.success && loginRes.token);
    const token = loginRes.token;
    const jsonHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
    console.log('✓ Admin JWT login verified');

    // Verify password change + restore cycle
    const pwdChange = await fetch(`${BASE}/auth/password`, {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify({ currentPassword: adminPassword, newPassword: 'TempNewPass@99' }),
    }).then((r) => r.json());
    assert.strictEqual(pwdChange.success, true);

    const newLogin = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: 'TempNewPass@99' }),
    }).then((r) => r.json());
    assert.ok(newLogin.success && newLogin.token);

    await fetch(`${BASE}/auth/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${newLogin.token}` },
      body: JSON.stringify({ currentPassword: 'TempNewPass@99', newPassword: adminPassword }),
    });
    console.log('✓ Admin password update & restore verified');

    // Verify project multipart upload, static serve, featured toggle, and automatic file cleanup on delete
    const fd = new FormData();
    fd.append('title', 'Smoke Test Project');
    fd.append('category', 'Testing');
    fd.append('description', 'Temporary verification project with uploaded image.');
    fd.append('technologies', 'React.js, Node.js');
    fd.append('features', 'Feature A, Feature B');
    fd.append('videoUrl', '/videos/farmwise-teaser.mp4');
    fd.append('featured', 'false');
    const pngBytes = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
      'hex'
    );
    fd.append('image', new Blob([pngBytes], { type: 'image/png' }), 'smoke-shot.png');

    const createdProj = await fetch(`${BASE}/projects`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    }).then((r) => r.json());
    assert.strictEqual(createdProj.success, true);
    assert.strictEqual(createdProj.data.videoUrl, '/videos/farmwise-teaser.mp4');
    assert.ok(createdProj.data.imageUrl.startsWith('/uploads/'));

    const badVideoRes = await fetch(`${BASE}/projects/${createdProj.data._id}`, {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify({ videoUrl: '/videos/../secret.mp4' }),
    });
    assert.strictEqual(badVideoRes.status, 400);

    const uploadedDiskPath = path.join(BACKEND_DIR, createdProj.data.imageUrl);
    assert.ok(fs.existsSync(uploadedDiskPath), 'Uploaded file should exist on disk');
    assert.strictEqual((await fetch(`${ORIGIN}${createdProj.data.imageUrl}`)).status, 200);

    const toggledProj = await fetch(`${BASE}/projects/${createdProj.data._id}/featured`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => r.json());
    assert.strictEqual(toggledProj.data.featured, true);

    await fetch(`${BASE}/projects/${createdProj.data._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await new Promise((r) => setTimeout(r, 150));
    assert.ok(!fs.existsSync(uploadedDiskPath), 'Deleting project should clean up managed upload');
    console.log('✓ Project upload, featured toggle, and auto file cleanup verified');

    // Experience CRUD
    const createdExp = await fetch(`${BASE}/experience`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({
        company: 'Smoke Corp',
        position: 'Intern',
        duration: '2026',
        responsibilities: ['Testing'],
      }),
    }).then((r) => r.json());
    assert.strictEqual(createdExp.success, true);
    await fetch(`${BASE}/experience/${createdExp.data._id}`, {
      method: 'DELETE',
      headers: jsonHeaders,
    });

    // Education CRUD
    const createdEdu = await fetch(`${BASE}/education`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ degree: 'Smoke Diploma', passingYear: '2025' }),
    }).then((r) => r.json());
    assert.strictEqual(createdEdu.success, true);
    await fetch(`${BASE}/education/${createdEdu.data._id}`, {
      method: 'DELETE',
      headers: jsonHeaders,
    });

    // Skill CRUD
    const createdSkill = await fetch(`${BASE}/skills`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ name: 'SmokeSkill', category: 'Tools' }),
    }).then((r) => r.json());
    assert.strictEqual(createdSkill.success, true);
    await fetch(`${BASE}/skills/${createdSkill.data._id}`, {
      method: 'DELETE',
      headers: jsonHeaders,
    });

    // SiteConfig update, CV upload/clear, & restore
    const updCfg = await fetch(`${BASE}/config`, {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify({ yearsOfLearning: '3+' }),
    }).then((r) => r.json());
    assert.strictEqual(updCfg.data.yearsOfLearning, '3+');

    const badUrlRes = await fetch(`${BASE}/config`, {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify({ githubUrl: 'javascript:alert(1)' }),
    });
    assert.strictEqual(badUrlRes.status, 400);

    const badImgFd = new FormData();
    badImgFd.append('title', 'Bad File');
    badImgFd.append('category', 'Test');
    badImgFd.append('description', 'Should fail');
    badImgFd.append('technologies', 'Node.js');
    badImgFd.append('image', new Blob(['not an image'], { type: 'text/plain' }), 'bad.txt');
    const badImgRes = await fetch(`${BASE}/projects`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: badImgFd,
    });
    assert.strictEqual(badImgRes.status, 400);

    const cvFd = new FormData();
    cvFd.append('location', origConfig.data.location || 'Indore, Madhya Pradesh, India');
    cvFd.append('cv', new Blob(['%PDF-1.4\n%SmokeTestCV\n%%EOF'], { type: 'application/pdf' }), 'smoke-cv.pdf');
    const cvUploadRes = await fetch(`${BASE}/config`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: cvFd,
    }).then((r) => r.json());
    assert.strictEqual(cvUploadRes.success, true);
    assert.strictEqual(cvUploadRes.data.hasCustomCv, true);

    const customCvDl = await fetch(`${BASE}/config/cv`);
    assert.strictEqual(customCvDl.status, 200);
    const customCvText = await customCvDl.text();
    assert.ok(customCvText.includes('%SmokeTestCV'));

    await fetch(`${BASE}/config`, {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify({
        yearsOfLearning: origConfig.data.yearsOfLearning || '',
        ...(!origConfig.data.cvUrl ? { clearCv: true } : {}),
      }),
    });
    console.log('✓ URL validation, upload file-type rejection, and CV upload/clear verified');

    // Contact submission + cleanup
    const contactRes = await fetch(`${BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Verification Bot',
        email: 'verify@example.com',
        subject: 'Smoke Check',
        message: 'Verifying full stack contact submission and MongoDB persistence.',
      }),
    }).then((r) => r.json());
    assert.strictEqual(contactRes.success, true);
    await fetch(`${BASE}/contact/${contactRes.data.id}`, {
      method: 'DELETE',
      headers: jsonHeaders,
    });
    console.log('✓ Experience, Education, Skill, SiteConfig, and Contact CRUD verified');

    // Reorder endpoints: auth guard (401), validation (400), and persist + restore (200)
    assert.strictEqual(
      (
        await fetch(`${BASE}/projects/reorder`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderedIds: [] }),
        })
      ).status,
      401
    );
    assert.strictEqual(
      (
        await fetch(`${BASE}/projects/reorder`, {
          method: 'PATCH',
          headers: jsonHeaders,
          body: JSON.stringify({ orderedIds: ['not-valid-id'] }),
        })
      ).status,
      400
    );

    const origProjectIds = projects.data.map((p) => p._id);
    if (origProjectIds.length >= 2) {
      const reversed = [...origProjectIds].reverse();
      const reorderRes = await fetch(`${BASE}/projects/reorder`, {
        method: 'PATCH',
        headers: jsonHeaders,
        body: JSON.stringify({ orderedIds: reversed }),
      });
      assert.strictEqual(reorderRes.status, 200);
      await fetch(`${BASE}/projects/reorder`, {
        method: 'PATCH',
        headers: jsonHeaders,
        body: JSON.stringify({ orderedIds: origProjectIds }),
      });
    }

    // Inline generated ATS CV preview
    const inlineCvRes = await fetch(`${BASE}/config/cv?inline=1&source=generated`);
    assert.strictEqual(inlineCvRes.status, 200);
    assert.ok(inlineCvRes.headers.get('content-disposition')?.includes('inline'));
    const inlineCvBuf = Buffer.from(await inlineCvRes.arrayBuffer());
    assert.ok(inlineCvBuf.toString('utf8', 0, 5) === '%PDF-');

    // Audit logs endpoint: auth guard (401) + list recorded events
    assert.strictEqual((await fetch(`${BASE}/audit`)).status, 401);
    const auditRes = await fetch(`${BASE}/audit?limit=10`, { headers: jsonHeaders }).then((r) =>
      r.json()
    );
    assert.strictEqual(auditRes.success, true);
    assert.ok(Array.isArray(auditRes.data.logs) && auditRes.data.logs.length > 0);
    console.log('✓ Reorder APIs, inline ATS CV preview, and Audit Logs verified');
  } finally {
    proc.kill();
    if (stderr.trim()) {
      console.error('Server stderr:', stderr);
    }
  }
};

run().catch((err) => {
  console.error('TEST SUITE FAILED:', err);
  process.exit(1);
});
