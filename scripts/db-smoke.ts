import 'dotenv/config';

import { setCourseRule, getCourseRule, getDb, closeDb } from '../server/db';

async function main() {
  try {
    const db = await getDb();
    if (!db) {
      console.error('[db-smoke] Database is not available. Make sure DATABASE_URL is set and the DB is running.');
      process.exit(1);
    }

    console.log('[db-smoke] Upserting demo course rule...');

    await setCourseRule(
      'demo-course',
      'Demo Course',
      60,
      [60, 70, 80, 90],
      [
        { id: 'hw', name: 'Homework', weight: 0.5, drop_lowest: 1 },
        { id: 'exam', name: 'Exams', weight: 0.5 },
      ],
      'v1'
    );

    const rule = await getCourseRule('demo-course');
    if (!rule) {
      console.error('[db-smoke] Failed to read back the demo course rule');
      process.exit(2);
    }

    console.log('[db-smoke] OK:', rule.courseId);
  } catch (err) {
    console.error('[db-smoke] Error:', err);
    process.exit(10);
  } finally {
    await closeDb();
  }
}

main();
