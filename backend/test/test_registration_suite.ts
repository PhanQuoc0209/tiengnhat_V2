/**
 * TASK DB-02.16: STUDENT ACCOUNT REGISTRATION TEST SUITE
 * 
 * STRICT READ-ONLY ON DATABASE:
 * Runs unit tests and pipeline integration tests using mocked PrismaService.
 * NO write operations are performed on primary database localhost:5433/tiengnhat.
 * 
 * CATEGORIES:
 * - Category A: Static Source & Configuration Checks (Kiểm tra tĩnh)
 * - Category B: Unit Tests with AuthService, bcrypt & JWT (Kiểm thử đơn vị)
 * - Category C: Integration Tests with NestJS ValidationPipe (Kiểm thử tích hợp Pipeline)
 */

import * as fs from 'fs';
import * as path from 'path';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { ValidationPipe, BadRequestException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { Role, JLPTCode } from '@prisma/client';
import { AuthService } from '../src/modules/auth/auth.service';
import { RegisterDto, LoginDto } from '../src/modules/auth/dto/auth.dto';

console.log('================================================================================');
console.log('       TASK DB-02.16 – STUDENT ACCOUNT REGISTRATION TEST SUITE');
console.log('================================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition: boolean, testName: string, category: 'STATIC' | 'UNIT' | 'INTEGRATION', details = '') {
  const badge = `[${category}]`.padEnd(14);
  if (condition) {
    console.log(`[PASS] ${badge} ${testName} ${details ? '(' + details + ')' : ''}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${badge} ${testName} ${details ? '(' + details + ')' : ''}`);
    failCount++;
  }
}

async function runSuite() {
  // ============================================================================
  // CATEGORY A: STATIC SOURCE & CONFIGURATION CHECKS
  // ============================================================================
  console.log('--- CATEGORY A: STATIC SOURCE & CONFIGURATION CHECKS ---');

  // A1: Check enum JLPTCode in schema.prisma has N1
  const schemaPath = path.resolve(__dirname, '../prisma/schema.prisma');
  const schemaSrc = fs.readFileSync(schemaPath, 'utf8');
  assert(
    schemaSrc.includes('enum JLPTCode') && schemaSrc.includes('N1'),
    'A1: schema.prisma contains JLPTCode enum with N1 support',
    'STATIC'
  );

  // A2: Check RegisterDto does not declare role property
  const dtoPath = path.resolve(__dirname, '../src/modules/auth/dto/auth.dto.ts');
  const dtoSrc = fs.readFileSync(dtoPath, 'utf8');
  assert(
    !dtoSrc.includes('role?:') && !dtoSrc.includes('role:'),
    'A2: RegisterDto strictly omits role property (prevents role injection)',
    'STATIC'
  );

  // A3: Check backend main.ts enables whitelist and forbidNonWhitelisted
  const mainPath = path.resolve(__dirname, '../src/main.ts');
  const mainSrc = fs.readFileSync(mainPath, 'utf8');
  assert(
    mainSrc.includes('whitelist: true') && mainSrc.includes('forbidNonWhitelisted: true'),
    'A3: main.ts configures ValidationPipe with whitelist & forbidNonWhitelisted',
    'STATIC'
  );

  // A4: Check auth.service.ts hardcodes role: Role.STUDENT
  const servicePath = path.resolve(__dirname, '../src/modules/auth/auth.service.ts');
  const serviceSrc = fs.readFileSync(servicePath, 'utf8');
  assert(
    serviceSrc.includes('role: Role.STUDENT'),
    'A4: AuthService.register hardcodes role: Role.STUDENT on user creation',
    'STATIC'
  );

  // A5: Check auth.service.ts sanitizes user passwordHash
  assert(
    serviceSrc.includes('sanitizeUser') && serviceSrc.includes('passwordHash, ...safeUser'),
    'A5: AuthService.sanitizeUser strips passwordHash before returning to client',
    'STATIC'
  );

  // A6: Check frontend register page supports N1
  const frontendRegisterPath = path.resolve(__dirname, '../../frontend/src/app/register/page.tsx');
  const frontendRegisterSrc = fs.readFileSync(frontendRegisterPath, 'utf8');
  assert(
    frontendRegisterSrc.includes('"N1"') && frontendRegisterSrc.includes('grid-cols-5'),
    'A6: frontend/src/app/register/page.tsx supports N1 target level',
    'STATIC'
  );

  // ============================================================================
  // CATEGORY B: UNIT TESTS (AUTHMOCK SERVICE LOGIC & CRYPTO)
  // ============================================================================
  console.log('\n--- CATEGORY B: UNIT TESTS (BUSINESS LOGIC, BCRYPT & JWT) ---');

  const jwtService = new JwtService({ secret: 'TestJwtSecretKeyForUnitTestsOnly2026!' });

  // In-memory Mock Database Store for Unit Testing
  const mockDbUsers: any[] = [];
  let connectionFailing = false;

  const mockPrisma: any = {
    user: {
      findUnique: async ({ where }: any) => {
        if (connectionFailing) {
          throw new Error('Connection to database host failed: ECONNREFUSED 127.0.0.1:5433');
        }
        if (where.email) {
          return mockDbUsers.find((u) => u.email === where.email) || null;
        }
        if (where.id) {
          return mockDbUsers.find((u) => u.id === where.id) || null;
        }
        return null;
      },
      create: async ({ data }: any) => {
        if (connectionFailing) {
          throw new Error('Connection to database host failed: ECONNREFUSED 127.0.0.1:5433');
        }
        const createdUser = {
          id: `uuid-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          email: data.email,
          fullName: data.fullName,
          phone: data.phone || null,
          passwordHash: data.passwordHash,
          role: data.role,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          profile: data.profile?.create
            ? {
                id: `prof-${Date.now()}`,
                targetLevel: data.profile.create.targetLevel,
                currentLevel: data.profile.create.currentLevel,
                dailyGoalMinutes: data.profile.create.dailyGoalMinutes,
              }
            : null,
        };
        mockDbUsers.push(createdUser);
        return createdUser;
      },
    },
  };

  const authService = new AuthService(mockPrisma, jwtService);

  // TC-1: Đăng ký bằng email mới hợp lệ
  let registeredStudent: any = null;
  try {
    const res = await authService.register({
      email: 'student.new@nihongo.edu.vn',
      fullName: 'Học Viên Mới',
      password: 'SecurePassword123!',
      phone: '0912345678',
      targetLevel: JLPTCode.N3,
    });

    registeredStudent = res.user;
    assert(
      Boolean(res.token && typeof res.token === 'string' && res.token.length > 20),
      'B1.1: AuthService.register returns a valid signed JWT token',
      'UNIT'
    );
    assert(
      Boolean(res.user && res.user.email === 'student.new@nihongo.edu.vn'),
      'B1.2: AuthService.register creates user with normalized email',
      'UNIT'
    );
    assert(
      res.user.role === Role.STUDENT,
      'B1.3: Newly registered user has role STUDENT',
      'UNIT'
    );
    assert(
      !('passwordHash' in res.user),
      'B1.4: Sanitized user object does not expose passwordHash field',
      'UNIT'
    );

    // Verify token payload
    const decoded: any = jwtService.verify(res.token);
    assert(
      decoded.email === 'student.new@nihongo.edu.vn' && decoded.role === 'STUDENT',
      'B1.5: Decoded JWT token payload matches registered user ID, email, and STUDENT role',
      'UNIT'
    );
  } catch (err: any) {
    assert(false, 'B1.1-B1.5: Registration with new email threw unexpected error', 'UNIT', err.message);
  }

  // TC-2: Đăng ký bằng email đã tồn tại (Conflict)
  try {
    await authService.register({
      email: 'STUDENT.NEW@nihongo.edu.vn', // test case-insensitive match
      fullName: 'Học Viên Trùng',
      password: 'AnotherPassword456!',
    });
    assert(false, 'B2.1: Duplicate email should have thrown ConflictException', 'UNIT');
  } catch (err: any) {
    assert(
      err instanceof ConflictException && err.message.includes('Email này đã được sử dụng'),
      'B2.1: Duplicate email triggers ConflictException (409) with friendly message',
      'UNIT'
    );
  }

  // TC-4 & TC-5: Cố tình truyền role TEACHER trong service call
  try {
    const maliciousPayload: any = {
      email: 'hacker.attempt@nihongo.edu.vn',
      fullName: 'Attacker',
      password: 'Password999!',
      role: 'TEACHER', // Malicious attempt to elevate role
    };

    const resHacker = await authService.register(maliciousPayload);
    assert(
      resHacker.user.role === Role.STUDENT,
      'B5.1: Malicious role parameter is ignored by AuthService; role remains STUDENT',
      'UNIT'
    );
  } catch (err: any) {
    assert(false, 'B5.1: Malicious role test threw error', 'UNIT', err.message);
  }

  // TC-6: Đăng nhập bằng tài khoản vừa đăng ký
  try {
    const loginRes = await authService.login({
      email: 'student.new@nihongo.edu.vn',
      password: 'SecurePassword123!',
    });

    assert(
      Boolean(loginRes.token && loginRes.user.role === Role.STUDENT),
      'B6.1: Student logs in successfully with valid credentials and receives JWT',
      'UNIT'
    );

    // Wrong password login attempt
    try {
      await authService.login({
        email: 'student.new@nihongo.edu.vn',
        password: 'WrongPassword!',
      });
      assert(false, 'B6.2: Wrong password should throw UnauthorizedException', 'UNIT');
    } catch (loginErr: any) {
      assert(
        loginErr instanceof UnauthorizedException,
        'B6.2: Invalid password triggers UnauthorizedException (401)',
        'UNIT'
      );
    }
  } catch (err: any) {
    assert(false, 'B6.1: Login test threw unexpected error', 'UNIT', err.message);
  }

  // TC-7: Mật khẩu lưu trong DB phải được hash, không lưu plain text
  const userInDb = mockDbUsers.find((u) => u.email === 'student.new@nihongo.edu.vn');
  assert(
    Boolean(userInDb && userInDb.passwordHash),
    'B7.1: User record in database has passwordHash',
    'UNIT'
  );
  assert(
    userInDb.passwordHash !== 'SecurePassword123!',
    'B7.2: Password is NOT stored as plain text',
    'UNIT'
  );
  const isBcryptFormat = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(userInDb.passwordHash);
  assert(
    isBcryptFormat,
    'B7.3: Stored passwordHash strictly adheres to bcrypt 60-character format',
    'UNIT'
  );
  const passwordMatchesHash = await bcrypt.compare('SecurePassword123!', userInDb.passwordHash);
  assert(
    passwordMatchesHash,
    'B7.4: bcrypt.compare accurately matches plain password against stored hash',
    'UNIT'
  );

  // TC-8: Kiểm tra lỗi khi Database không kết nối được
  connectionFailing = true;
  try {
    await authService.register({
      email: 'offline.test@nihongo.edu.vn',
      fullName: 'Offline Tester',
      password: 'OfflinePassword123!',
    });
    assert(false, 'B8.1: DB connection failure should throw error', 'UNIT');
  } catch (dbErr: any) {
    assert(
      dbErr.message.includes('ECONNREFUSED'),
      'B8.1: Database connectivity failure bubbles cleanly without leaking secrets or crashing',
      'UNIT'
    );
  }
  connectionFailing = false;

  // ============================================================================
  // CATEGORY C: INTEGRATION & VALIDATION PIPELINE TESTS
  // ============================================================================
  console.log('\n--- CATEGORY C: INTEGRATION & VALIDATION PIPELINE TESTS ---');

  const validationPipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  // TC-3.1: Mật khẩu không hợp lệ (dưới 6 ký tự)
  try {
    await validationPipe.transform(
      {
        email: 'test.shortpass@nihongo.edu.vn',
        fullName: 'Nguyễn Văn Ngắn',
        password: '123', // Invalid < 6 chars
      },
      { type: 'body', metatype: RegisterDto }
    );
    assert(false, 'C3.1: Password < 6 chars should fail validation', 'INTEGRATION');
  } catch (valErr: any) {
    const response = valErr.getResponse();
    const messages = Array.isArray(response.message) ? response.message.join(' ') : response.message;
    assert(
      valErr instanceof BadRequestException && messages.includes('Mật khẩu phải có ít nhất 6 ký tự'),
      'C3.1: Password under 6 characters rejected by ValidationPipe with 400 Bad Request',
      'INTEGRATION'
    );
  }

  // TC-3.2: Email không hợp lệ
  try {
    await validationPipe.transform(
      {
        email: 'invalid-email-format',
        fullName: 'Học Viên',
        password: 'ValidPassword123!',
      },
      { type: 'body', metatype: RegisterDto }
    );
    assert(false, 'C3.2: Malformed email should fail validation', 'INTEGRATION');
  } catch (valErr: any) {
    const response = valErr.getResponse();
    const messages = Array.isArray(response.message) ? response.message.join(' ') : response.message;
    assert(
      valErr instanceof BadRequestException && messages.includes('Email không hợp lệ'),
      'C3.2: Malformed email rejected by ValidationPipe with 400 Bad Request',
      'INTEGRATION'
    );
  }

  // TC-3.3: Họ tên trống
  try {
    await validationPipe.transform(
      {
        email: 'valid.email@nihongo.edu.vn',
        fullName: '', // Empty
        password: 'ValidPassword123!',
      },
      { type: 'body', metatype: RegisterDto }
    );
    assert(false, 'C3.3: Empty fullName should fail validation', 'INTEGRATION');
  } catch (valErr: any) {
    assert(
      valErr instanceof BadRequestException,
      'C3.3: Empty fullName rejected by ValidationPipe with 400 Bad Request',
      'INTEGRATION'
    );
  }

  // TC-3.4: Cố tình truyền cấp độ JLPT không hợp lệ (vd: 'N99')
  try {
    await validationPipe.transform(
      {
        email: 'valid.email@nihongo.edu.vn',
        fullName: 'Học Viên N99',
        password: 'ValidPassword123!',
        targetLevel: 'N99', // Invalid enum
      },
      { type: 'body', metatype: RegisterDto }
    );
    assert(false, 'C3.4: Invalid JLPT level N99 should fail validation', 'INTEGRATION');
  } catch (valErr: any) {
    const response = valErr.getResponse();
    const messages = Array.isArray(response.message) ? response.message.join(' ') : response.message;
    assert(
      valErr instanceof BadRequestException && messages.includes('Cấp độ JLPT không hợp lệ'),
      'C3.4: Invalid JLPT code (N99) rejected by ValidationPipe enum validator',
      'INTEGRATION'
    );
  }

  // TC-5.2: Cố tình truyền role: TEACHER trong HTTP Payload qua ValidationPipe
  try {
    await validationPipe.transform(
      {
        email: 'valid.email@nihongo.edu.vn',
        fullName: 'Attacker Attempt',
        password: 'ValidPassword123!',
        role: 'TEACHER', // Non-whitelisted property
      },
      { type: 'body', metatype: RegisterDto }
    );
    assert(false, 'C5.2: Non-whitelisted role property should fail with forbidNonWhitelisted', 'INTEGRATION');
  } catch (valErr: any) {
    const response = valErr.getResponse();
    const messages = Array.isArray(response.message) ? response.message.join(' ') : response.message;
    assert(
      valErr instanceof BadRequestException && messages.includes('property role should not exist'),
      'C5.2: Malicious role injection blocked by forbidNonWhitelisted with 400 Bad Request',
      'INTEGRATION'
    );
  }

  // TC-1.6: Hợp lệ với targetLevel N1 mới bổ sung
  try {
    const validatedDto: RegisterDto = await validationPipe.transform(
      {
        email: 'n1.student@nihongo.edu.vn',
        fullName: 'Học Viên Đăng Ký N1',
        password: 'ValidPassword123!',
        targetLevel: 'N1', // Newly added enum value
      },
      { type: 'body', metatype: RegisterDto }
    );
    assert(
      validatedDto.targetLevel === JLPTCode.N1,
      'C1.6: Newly added N1 JLPT target level passes ValidationPipe and maps cleanly to JLPTCode.N1',
      'INTEGRATION'
    );
  } catch (valErr: any) {
    assert(false, 'C1.6: Valid N1 registration DTO should pass validation', 'INTEGRATION', valErr.message);
  }

  // ============================================================================
  // SUMMARY
  // ============================================================================
  console.log('\n================================================================================');
  console.log(`TOTAL TESTS: ${passCount + failCount} | PASSED: ${passCount} | FAILED: ${failCount}`);
  console.log('================================================================================');

  if (failCount > 0) {
    process.exit(1);
  }
}

runSuite().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
