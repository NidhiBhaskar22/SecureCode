const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create users
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@securecode.com',
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'Admin',
    },
  });

  const developerUser = await prisma.user.create({
    data: {
      email: 'developer@securecode.com',
      passwordHash: await bcrypt.hash('dev123', 10),
      role: 'Developer',
    },
  });

  const securityAnalyst = await prisma.user.create({
    data: {
      email: 'security@securecode.com',
      passwordHash: await bcrypt.hash('security123', 10),
      role: 'SecurityAnalyst',
    },
  });

  // Create installation
  const installation = await prisma.installation.create({
    data: {
      githubInstallationId: 'inst_123456789',
      org: 'SecureCodeOrg',
      settingsJSON: {
        autoScan: true,
        webhooksEnabled: true,
        notifications: {
          email: true,
          slack: false
        }
      },
    },
  });

  // Create repositories
  const repo1 = await prisma.repository.create({
    data: {
      installationId: installation.id,
      name: 'frontend-app',
      defaultBranch: 'main',
      visibility: 'public',
    },
  });

  const repo2 = await prisma.repository.create({
    data: {
      installationId: installation.id,
      name: 'backend-api',
      defaultBranch: 'main',
      visibility: 'private',
    },
  });

  // Create scans
  const scan1 = await prisma.scan.create({
    data: {
      repoId: repo1.id,
      commitSha: 'abc123def456',
      trigger: 'push',
      startedAt: new Date(),
      finishedAt: new Date(),
      status: 'completed',
      toolVersions: {
        eslint: '8.57.0',
        semgrep: '1.45.0',
        snyk: '1.1291.0'
      },
    },
  });

  const scan2 = await prisma.scan.create({
    data: {
      repoId: repo2.id,
      commitSha: 'def456ghi789',
      trigger: 'pull_request',
      startedAt: new Date(),
      finishedAt: new Date(),
      status: 'completed',
      toolVersions: {
        eslint: '8.57.0',
        semgrep: '1.45.0',
        bandit: '1.7.5'
      },
    },
  });

  // Create findings
  const finding1 = await prisma.finding.create({
    data: {
      scanId: scan1.id,
      filePath: 'src/components/LoginForm.jsx',
      ruleId: 'javascript.lang.security.audit.detect-non-literal-regexp',
      cwe: 'CWE-400',
      severity: 'High',
      lineStart: 45,
      lineEnd: 45,
      message: 'Non-literal regular expression detected. This could lead to ReDoS attacks.',
      fingerprint: 'fp_login_form_regex_001',
    },
  });

  const finding2 = await prisma.finding.create({
    data: {
      scanId: scan1.id,
      filePath: 'src/utils/api.js',
      ruleId: 'javascript.lang.security.audit.hardcoded-secret',
      cwe: 'CWE-798',
      severity: 'Critical',
      lineStart: 12,
      lineEnd: 12,
      message: 'Hardcoded secret detected in source code.',
      fingerprint: 'fp_api_hardcoded_secret_001',
    },
  });

  const finding3 = await prisma.finding.create({
    data: {
      scanId: scan2.id,
      filePath: 'routes/auth.js',
      ruleId: 'javascript.express.security.audit.express-check-csurf-middleware-usage',
      cwe: 'CWE-352',
      severity: 'Medium',
      lineStart: 28,
      lineEnd: 35,
      message: 'CSRF protection middleware not found. This could lead to CSRF attacks.',
      fingerprint: 'fp_auth_csrf_001',
    },
  });

  // Create suggestions
  await prisma.suggestion.create({
    data: {
      findingId: finding1.id,
      patchDiff: `--- a/src/components/LoginForm.jsx
+++ b/src/components/LoginForm.jsx
@@ -42,7 +42,8 @@
   
   const validateEmail = (email) => {
-    const regex = new RegExp(userInput);
+    // Use a safe, static regex pattern
+    const regex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
     return regex.test(email);
   };`,
      autofixAvailable: true,
      status: 'Pending',
    },
  });

  await prisma.suggestion.create({
    data: {
      findingId: finding2.id,
      patchDiff: `--- a/src/utils/api.js
+++ b/src/utils/api.js
@@ -9,7 +9,8 @@
   };
   
-  const API_KEY = 'sk-1234567890abcdef';
+  // Use environment variable for API key
+  const API_KEY = process.env.API_KEY;
   
   export const apiClient = axios.create({`,
      autofixAvailable: true,
      status: 'Pending',
    },
  });

  await prisma.suggestion.create({
    data: {
      findingId: finding3.id,
      patchDiff: `--- a/routes/auth.js
+++ b/routes/auth.js
@@ -1,5 +1,6 @@
 const express = require('express');
+const csrf = require('csurf');
 const router = express.Router();
+const csrfProtection = csrf({ cookie: true });
 
-router.post('/login', (req, res) => {
+router.post('/login', csrfProtection, (req, res) => {`,
      autofixAvailable: false,
      status: 'Pending',
    },
  });

  // Create policies
  await prisma.policy.create({
    data: {
      scopeType: 'organization',
      scopeId: installation.id,
      gatesJSON: {
        blockOnCritical: true,
        blockOnHigh: false,
        maxCriticalFindings: 0,
        maxHighFindings: 10
      },
      licensePolicyJSON: {
        allowedLicenses: ['MIT', 'Apache-2.0', 'BSD-3-Clause'],
        blockedLicenses: ['GPL-3.0', 'AGPL-3.0']
      }
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log(`👤 Created users: ${adminUser.email}, ${developerUser.email}, ${securityAnalyst.email}`);
  console.log(`🏢 Created organization: ${installation.org}`);
  console.log(`📁 Created repositories: ${repo1.name}, ${repo2.name}`);
  console.log(`🔍 Created ${await prisma.finding.count()} findings with suggestions`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
