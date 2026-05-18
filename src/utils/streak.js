const Student = require('../models/Student');

// Returns today's date as YYYY-MM-DD in the given IANA timezone (e.g. 'America/New_York')
function localDateStr(timezone) {
  try {
    return new Date().toLocaleDateString('en-CA', { timeZone: timezone });
  } catch {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'UTC' });
  }
}

// Difference in calendar days between two YYYY-MM-DD strings (b - a)
function daysBetween(a, b) {
  return Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 86400000);
}

// Returns { current, longest, justIncremented } — never throws
async function updateStreak(studentId, timezone = 'UTC') {
  try {
    const student = await Student.findById(studentId).select('streak');
    if (!student) return null;

    const today = localDateStr(timezone);
    const last  = student.streak?.lastActiveDateStr;

    if (last === today) return { current: student.streak.current, longest: student.streak.longest, justIncremented: false };

    const diff    = last ? daysBetween(last, today) : null;
    const current = diff === 1 ? (student.streak.current || 0) + 1 : 1;
    const longest = Math.max(current, student.streak.longest || 0);

    await Student.findByIdAndUpdate(studentId, {
      'streak.current':           current,
      'streak.longest':           longest,
      'streak.lastActiveDateStr': today,
    });

    return { current, longest, justIncremented: diff === 1 || (last == null && current === 1) };
  } catch {
    return null;
  }
}

module.exports = { updateStreak };
