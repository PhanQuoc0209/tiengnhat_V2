/**
 * ============================================================================
 * Sensei Nihongo - Dedicated Master Teacher Initializer
 * File: backend/prisma/init-teacher.ts
 *
 * SAFETY & COMPLIANCE RULES:
 * 1. STRICT TARGET VERIFICATION:
 *    - Asserts DATABASE_URL and DIRECT_URL target ONLY 'tiengnhat_dev'.
 *    - Explicitly blocks and aborts if either points to primary DB 'tiengnhat'.
 *    - Executes a runtime database identity check ('SELECT current_database()').
 * 2. CREDENTIAL HYGIENE:
 *    - Strictly requires INITIAL_TEACHER_EMAIL and INITIAL_TEACHER_PASSWORD.
 *    - Zero hardcoded fallback credentials.
 *    - Explicitly rejects known demo emails and demo passwords.
 *    - Enforces minimum password strength (>= 8 characters).
 *    - Never logs passwords, raw credentials, or hashes to stdout/stderr.
 * 3. STRICT SINGLE-TEACHER RECORD ENFORCEMENT:
 *    - Idempotent: checks if a User with role TEACHER already exists.
 *    - If an account exists, logs safe information and gracefully exits.
 *    - Respects and relies on PostgreSQL constraint 'idx_single_teacher'.
 * 4. PURE INITIALIZATION (ZERO POLLUTION):
 *    - ONLY creates 1 record in the 'users' table.
 *    - Does NOT create students, courses, lessons, vocabularies, kanjis,
 *      quizzes, enrollments, or any demo fixtures.
 * 5. DATABASE TRANSACTION:
 *    - Wraps validation and creation in an atomic Prisma transaction.
 * ============================================================================
 */

import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

// Known demo credentials that MUST be rejected
const FORBIDDEN_EMAILS = new Set([
  'admin.sensei@nihongo.edu.vn',
  'hocvien.demo@nihongo.edu.vn',
  'admin@nihongo.edu.vn',
  'teacher@nihongo.edu.vn',
  'student@nihongo.edu.vn',
  'demo@nihongo.edu.vn',
  'test@example.com',
  'test@test.com',
]);

const FORBIDDEN_PASSWORDS = new Set([
  'Sensei@2026!Master',
  'Student@123',
  'Admin@123',
  'Admin@12345',
  'Teacher@123',
  'Password123!',
  'Password@123',
  'password',
  '12345678',
  '123456',
  'admin',
  'root',
]);

/**
 * Loads .env variables if not already present in process.env
 */
function loadEnvIfPresent(): void {
  const envPath = path.resolve(__dirname, '../.env');
  if (typeof (process as any).loadEnvFile === 'function') {
    try {
      (process as any).loadEnvFile(envPath);
      return;
    } catch {
      // Fall through to manual parser
    }
  }

  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const lines = content.split('\n');
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

/**
 * Extracts database name from connection URL safely
 */
function extractDatabaseName(urlStr: string | undefined): string {
  if (!urlStr) return '';
  try {
    const parsed = new URL(urlStr);
    return parsed.pathname.replace(/^\//, '').split('?')[0].trim();
  } catch {
    const match = urlStr.match(/\/([^/?#]+)(\?.*)?$/);
    return match ? match[1].trim() : '';
  }
}

/**
 * Validates connection strings against strict safety rules
 */
function assertSafeDatabaseTargets(): void {
  const dbUrl = process.env.DATABASE_URL;
  const directUrl = process.env.DIRECT_URL;

  if (!dbUrl) {
    throw new Error('FATAL SAFETY ERROR: DATABASE_URL is not set in environment or .env!');
  }

  const dbNameFromDbUrl = extractDatabaseName(dbUrl);
  if (dbNameFromDbUrl === 'tiengnhat') {
    throw new Error(
      "FATAL SECURITY VIOLATION: DATABASE_URL targets primary database 'tiengnhat'! Execution strictly blocked."
    );
  }
  if (dbNameFromDbUrl !== 'tiengnhat_dev') {
    throw new Error(
      `FATAL SAFETY ERROR: DATABASE_URL must target 'tiengnhat_dev', but found '${dbNameFromDbUrl}'!`
    );
  }

  if (directUrl) {
    const dbNameFromDirectUrl = extractDatabaseName(directUrl);
    if (dbNameFromDirectUrl === 'tiengnhat') {
      throw new Error(
        "FATAL SECURITY VIOLATION: DIRECT_URL targets primary database 'tiengnhat'! Execution strictly blocked."
      );
    }
    if (dbNameFromDirectUrl !== 'tiengnhat_dev') {
      throw new Error(
        `FATAL SAFETY ERROR: DIRECT_URL must target 'tiengnhat_dev', but found '${dbNameFromDirectUrl}'!`
      );
    }
  }
}

/**
 * Validates teacher credentials according to strict hygiene rules
 */
function validateCredentials(): {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
} {
  const rawEmail = process.env.INITIAL_TEACHER_EMAIL?.trim();
  const rawPassword = process.env.INITIAL_TEACHER_PASSWORD;

  if (!rawEmail) {
    throw new Error(
      'FATAL: INITIAL_TEACHER_EMAIL environment variable is missing or empty! Please set it in your local environment.'
    );
  }

  if (!rawPassword) {
    throw new Error(
      'FATAL: INITIAL_TEACHER_PASSWORD environment variable is missing or empty! Please set it in your local environment.'
    );
  }

  const email = rawEmail.toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error(`FATAL: INITIAL_TEACHER_EMAIL '${email}' is not a valid email address!`);
  }

  if (FORBIDDEN_EMAILS.has(email)) {
    throw new Error(
      `FATAL SECURITY ERROR: Known demo email '${email}' is strictly prohibited for teacher initialization!`
    );
  }

  if (FORBIDDEN_PASSWORDS.has(rawPassword)) {
    throw new Error(
      'FATAL SECURITY ERROR: The provided password matches a known demo/default password! Please use a strong, unique password.'
    );
  }

  if (rawPassword.length < 8) {
    throw new Error(
      'FATAL SECURITY ERROR: INITIAL_TEACHER_PASSWORD must be at least 8 characters long!'
    );
  }

  const fullName = (process.env.INITIAL_TEACHER_FULLNAME || 'Thầy Hậu Huỳnh (Sensei)').trim();
  const phone = process.env.INITIAL_TEACHER_PHONE?.trim() || undefined;
  const avatarUrl =
    process.env.INITIAL_TEACHER_AVATAR?.trim() ||
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150';

  return { email, password: rawPassword, fullName, phone, avatarUrl };
}

async function main(): Promise<void> {
  console.log('🔒 Sensei Nihongo - Dedicated Master Teacher Initializer');
  console.log('   Mode: Pure Teacher Account Initialization (No Demo Records)');

  // 1. Load environment and verify targets
  loadEnvIfPresent();
  assertSafeDatabaseTargets();

  // 2. Validate credentials (ensures no default demo credentials)
  const creds = validateCredentials();

  // 3. Initialize Prisma Client
  const prisma = new PrismaClient();

  try {
    // 4. Assert connected database identity at runtime
    const dbIdentity = await prisma.$queryRawUnsafe<Array<{ current_database: string }>>(
      'SELECT current_database();'
    );
    const activeDb = dbIdentity[0]?.current_database;
    if (activeDb !== 'tiengnhat_dev') {
      throw new Error(
        `FATAL SAFETY VIOLATION: Active database connection is '${activeDb}', strictly expected 'tiengnhat_dev'!`
      );
    }
    console.log(`   Connected target verified: ${activeDb}`);

    // 5. Hash password with bcrypt cost factor 10
    const passwordHash = await bcrypt.hash(creds.password, 10);

    // 6. Execute atomic check & create inside database transaction
    await prisma.$transaction(async (tx) => {
      // Check existing Teacher (idx_single_teacher constraint safeguard)
      const existingTeacher = await tx.user.findFirst({
        where: { role: Role.TEACHER },
      });

      if (existingTeacher) {
        if (existingTeacher.email === creds.email) {
          console.log(
            `ℹ️ Master Teacher account already exists with email: ${existingTeacher.email} (ID: ${existingTeacher.id}). No changes made.`
          );
        } else {
          console.log(
            `⚠️ A Master Teacher already exists with email: ${existingTeacher.email}. The single-teacher constraint (idx_single_teacher) prohibits creating another teacher account. No changes made.`
          );
        }
        return;
      }

      // Check if email is already taken by another role
      const existingUser = await tx.user.findUnique({
        where: { email: creds.email },
      });

      if (existingUser) {
        throw new Error(
          `CONFLICT: An account with email '${creds.email}' already exists with role '${existingUser.role}'! Cannot overwrite.`
        );
      }

      // Create the single Master Teacher record
      const newTeacher = await tx.user.create({
        data: {
          email: creds.email,
          fullName: creds.fullName,
          phone: creds.phone,
          passwordHash,
          role: Role.TEACHER,
          isActive: true,
          avatarUrl: creds.avatarUrl,
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });

      console.log('✅ Master Teacher account successfully initialized:');
      console.log(`   - ID: ${newTeacher.id}`);
      console.log(`   - Email: ${newTeacher.email}`);
      console.log(`   - Full Name: ${newTeacher.fullName}`);
      console.log(`   - Phone: ${newTeacher.phone || 'N/A'}`);
      console.log(`   - Role: ${newTeacher.role}`);
      console.log(`   - Active: ${newTeacher.isActive}`);
      console.log(`   - Created At: ${newTeacher.createdAt.toISOString()}`);
    });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      console.log(
        'ℹ️ Handled P2002 (Unique constraint violation): Teacher or Email already exists. No duplicate records created.'
      );
    } else {
      console.error('❌ Teacher initialization failed:', error.message || error);
      process.exitCode = 1;
    }
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Unhandled error:', err.message || err);
    process.exit(1);
  });
}

export { main as initTeacher };
