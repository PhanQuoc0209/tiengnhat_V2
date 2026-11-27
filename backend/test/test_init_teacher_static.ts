import * as fs from 'fs';
import * as path from 'path';
import * as assert from 'assert';

console.log('🧪 Starting DB-02.16.4.1 Static Verification Suite...');

const filePath = path.resolve(__dirname, '../prisma/init-teacher.ts');
assert(fs.existsSync(filePath), 'backend/prisma/init-teacher.ts must exist');
const code = fs.readFileSync(filePath, 'utf8');

let passedTests = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    passedTests++;
  } catch (err: any) {
    console.error(`  ❌ FAIL: ${name} ->`, err.message);
    process.exitCode = 1;
  }
}

// 1. AST / Pattern Verification
test('1. Must NOT touch Course, Lesson, StudentProfile, Enrollment, Vocabulary models', () => {
  const forbiddenModels = [
    'tx.course',
    'prisma.course',
    'tx.lesson',
    'prisma.lesson',
    'tx.studentProfile',
    'prisma.studentProfile',
    'tx.enrollment',
    'prisma.enrollment',
    'tx.vocabulary',
    'prisma.vocabulary',
    'tx.kanji',
    'prisma.kanji',
    'tx.quizAttempt',
    'prisma.quizAttempt',
    'tx.learningProgress',
    'prisma.learningProgress',
  ];
  for (const model of forbiddenModels) {
    assert(!code.includes(model), `Code must NOT call or reference '${model}'`);
  }
});

test('2. Must use bcrypt.hash with salt round 10', () => {
  assert(
    code.includes('bcrypt.hash(') && code.includes(', 10)'),
    'Must use bcrypt.hash(..., 10)'
  );
});

test('3. Must check Role.TEACHER and single teacher guarantee', () => {
  assert(
    code.includes('role: Role.TEACHER'),
    'Must assign role: Role.TEACHER'
  );
  assert(
    code.includes('where: { role: Role.TEACHER }'),
    'Must query existing teacher with where: { role: Role.TEACHER }'
  );
  assert(
    code.includes('idx_single_teacher'),
    'Must document or handle idx_single_teacher'
  );
});

test('4. Must use Prisma transaction for atomic execution', () => {
  assert(
    code.includes('prisma.$transaction('),
    'Must wrap logic in prisma.$transaction'
  );
});

test('5. Must reject demo credentials list', () => {
  const forbiddenValues = [
    'admin.sensei@nihongo.edu.vn',
    'hocvien.demo@nihongo.edu.vn',
    'Sensei@2026!Master',
    'Student@123',
    'Admin@123',
  ];
  for (const v of forbiddenValues) {
    assert(code.includes(v), `Forbidden list must include '${v}'`);
  }
});

test('6. Must enforce target database tiengnhat_dev and strictly block tiengnhat', () => {
  assert(
    code.includes('tiengnhat_dev'),
    'Must verify target is tiengnhat_dev'
  );
  assert(
    code.includes("dbNameFromDbUrl === 'tiengnhat'") ||
    code.includes("=== 'tiengnhat'"),
    "Must explicitly check and block 'tiengnhat'"
  );
  assert(
    code.includes('SELECT current_database()'),
    'Must check current_database() at runtime'
  );
});

test('7. Must never log passwords or hashes', () => {
  assert(
    !code.includes('console.log(creds.password'),
    'Must not log creds.password'
  );
  assert(
    !code.includes('console.log(passwordHash'),
    'Must not log passwordHash'
  );
  assert(
    !code.includes('console.log(rawPassword'),
    'Must not log rawPassword'
  );
});

test('8. Must handle P2002 unique constraint violation safely', () => {
  assert(
    code.includes("error?.code === 'P2002'") || code.includes("code === 'P2002'"),
    'Must handle P2002 unique constraint violation'
  );
});

test('9. Must require INITIAL_TEACHER_EMAIL and INITIAL_TEACHER_PASSWORD without fallback', () => {
  assert(
    code.includes('INITIAL_TEACHER_EMAIL') && code.includes('INITIAL_TEACHER_PASSWORD'),
    'Must check both INITIAL_TEACHER_EMAIL and INITIAL_TEACHER_PASSWORD'
  );
  // Ensure no fallback like || 'default@...' or || 'defaultPass...'
  assert(
    !code.includes("INITIAL_TEACHER_EMAIL || '"),
    'Must NOT provide fallback string for INITIAL_TEACHER_EMAIL'
  );
  assert(
    !code.includes('INITIAL_TEACHER_PASSWORD || "') && !code.includes("INITIAL_TEACHER_PASSWORD || '"),
    'Must NOT provide fallback string for INITIAL_TEACHER_PASSWORD'
  );
});

console.log(`\n🎉 Verification Completed: ${passedTests}/9 static verification checks passed.`);
