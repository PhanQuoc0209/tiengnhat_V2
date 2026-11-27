/**
 * ============================================================================
 * Sensei Nihongo - Dedicated Master Admin Bootstrap Script
 * File: backend/prisma/bootstrap-admin.ts
 *
 * SPECIFICATION & SECURITY REQUIREMENTS:
 * 1. TARGET AUDIT:
 *    - Targets ONLY the 'users' table.
 *    - Strictly creates 1 record with role 'Role.TEACHER' (Master Admin).
 *    - Absolutely zero fixtures: 0 courses, 0 lessons, 0 vocabularies, 0 JLPT levels.
 * 2. CREDENTIAL & IDENTITY INTEGRITY:
 *    - Admin email is read from process.env.INITIAL_TEACHER_EMAIL.
 *    - Password is read strictly from process.env.INITIAL_TEACHER_PASSWORD.
 *    - Full name is read from process.env.INITIAL_TEACHER_FULLNAME (default fallback provided).
 *    - Password hashed with bcryptjs (salt rounds = 10).
 *    - NEVER logs passwords or password hashes to terminal/stdout.
 * 3. STRICT ATOMIC IDEMPOTENCY:
 *    - Executes inside a database transaction (prisma.$transaction).
 *    - Checks if any user with role 'TEACHER' already exists: if yes, gracefully exits.
 *    - Checks if email is already taken by a different role (e.g. STUDENT): if yes, aborts with error.
 *    - Enforces and respects the PostgreSQL unique constraint 'idx_single_teacher'.
 * ============================================================================
 */

import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Loads .env file if present in the environment (for local or staging runs)
 */
function loadEnvIfPresent(): void {
  const envPath = path.resolve(__dirname, '../.env');
  if (typeof (process as any).loadEnvFile === 'function') {
    try {
      (process as any).loadEnvFile(envPath);
      return;
    } catch {
      // Fall through to manual parser or system environment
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
 * Validates admin credentials from environment variables
 */
function validateAdminCredentials(): {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
} {
  const rawEmail = process.env.INITIAL_TEACHER_EMAIL?.trim().toLowerCase();
  const rawPassword = process.env.INITIAL_TEACHER_PASSWORD;

  if (!rawEmail) {
    throw new Error(
      'FATAL CONFIG ERROR: INITIAL_TEACHER_EMAIL is required in environment variables before running admin bootstrap!'
    );
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(rawEmail)) {
    throw new Error(
      `FATAL CONFIG ERROR: INITIAL_TEACHER_EMAIL '${rawEmail}' is not a valid email address!`
    );
  }

  if (!rawPassword) {
    throw new Error(
      'FATAL CONFIG ERROR: INITIAL_TEACHER_PASSWORD is required in environment variables!'
    );
  }

  if (rawPassword.length < 8) {
    throw new Error(
      'FATAL SECURITY VIOLATION: INITIAL_TEACHER_PASSWORD must be at least 8 characters long!'
    );
  }

  const fullName = (process.env.INITIAL_TEACHER_FULLNAME || 'Thầy Hậu Huỳnh (Sensei)').trim();
  const phone = process.env.INITIAL_TEACHER_PHONE?.trim() || null;
  const avatarUrl =
    process.env.INITIAL_TEACHER_AVATAR?.trim() ||
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150';

  return {
    email: rawEmail,
    password: rawPassword,
    fullName,
    phone: phone || undefined,
    avatarUrl,
  };
}

/**
 * Main bootstrap function
 */
export async function bootstrapAdmin(): Promise<void> {
  console.log('🛡️ Sensei Nihongo - Master Admin Bootstrap');

  loadEnvIfPresent();
  const creds = validateAdminCredentials();
  console.log(`   Target Email: ${creds.email}`);

  const prisma = new PrismaClient();

  try {
    // Hash password using bcryptjs with 10 salt rounds
    const passwordHash = await bcrypt.hash(creds.password, 10);

    // Execute atomic transaction for single-teacher guarantee
    await prisma.$transaction(async (tx) => {
      // 1. Check if a TEACHER account already exists
      const existingTeacher = await tx.user.findFirst({
        where: { role: Role.TEACHER },
        select: { id: true, email: true, fullName: true, role: true },
      });

      if (existingTeacher) {
        if (existingTeacher.email === creds.email) {
          console.log(
            `ℹ️ Master Admin account already exists: ${existingTeacher.email} (ID: ${existingTeacher.id}). No changes made.`
          );
        } else {
          console.log(
            `⚠️ Another TEACHER account exists: ${existingTeacher.email} (ID: ${existingTeacher.id}). Ràng buộc 'idx_single_teacher' cấm tạo thêm Teacher thứ hai. No changes made.`
          );
        }
        return;
      }

      // 2. Check if email is already taken by a non-TEACHER role
      const existingUserWithEmail = await tx.user.findUnique({
        where: { email: creds.email },
        select: { id: true, email: true, role: true },
      });

      if (existingUserWithEmail) {
        throw new Error(
          `CONFLICT ERROR: Email '${creds.email}' is already registered with role '${existingUserWithEmail.role}'! Cannot overwrite.`
        );
      }

      // 3. Create the unique Master Admin (Role.TEACHER)
      const newAdmin = await tx.user.create({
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

      console.log('✅ Master Admin account successfully created:');
      console.log(`   - ID: ${newAdmin.id}`);
      console.log(`   - Email: ${newAdmin.email}`);
      console.log(`   - Full Name: ${newAdmin.fullName}`);
      console.log(`   - Role: ${newAdmin.role}`);
      console.log(`   - Active: ${newAdmin.isActive}`);
      console.log(`   - Created At: ${newAdmin.createdAt.toISOString()}`);
    });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      console.log(
        'ℹ️ Handled P2002 (Unique constraint violation): Admin or Email already exists. No duplicate record created.'
      );
    } else {
      console.error('❌ Admin bootstrap failed:', error.message || error);
      process.exitCode = 1;
    }
  } finally {
    await prisma.$disconnect();
  }
}

// Allow direct execution via CLI
if (require.main === module) {
  bootstrapAdmin().catch((err) => {
    console.error('❌ Unhandled bootstrap error:', err.message || err);
    process.exit(1);
  });
}
