/**
 * Assumptions for the "Paper saved" closing slide (/#/closing).
 * Edit these numbers for each prospect school — the slide recalculates everything.
 * All money values are in JOD.
 */
export const CLOSING = {
  /** Number of students (set to the prospect school's enrolment). */
  students: 65,
  /** Printed sheets per student per school day (worksheets, homework, notes home, handouts). */
  sheetsPerStudentPerDay: 12,
  /** Teachers and the paper each produces per day (lesson plans, attendance, reports, copies). */
  teachers: 8,
  sheetsPerTeacherPerDay: 15,
  /** Office paper per day (circulars, letters to parents, forms, reports). */
  officeSheetsPerDay: 60,
  /** School days per year. */
  schoolDays: 180,
  /** Paper + toner + printer wear per printed sheet. */
  costPerSheetJod: 0.03,
  /** Printed textbooks and workbooks per student per year (replaced by the digital library). */
  booksCostPerStudentJod: 25,
  /** Sheets of office paper made from one tree (common industry estimate). */
  sheetsPerTree: 8333,
  /** Yearly Digital School license for this school. */
  yearlyLicenseJod: 4500,
  /**
   * Contact details shown when "Contact us" is pressed. Lines are shown as-is,
   * e.g. ['+962 7X XXX XXXX', 'sales@example.com']. Leave empty to show only the QR code.
   */
  contact: {
    company: { ar: 'الجادرية للروبوتات', en: 'AL-JADRIYA Robotics' },
    lines: [] as string[],
  },
};

export function closingNumbers(c = CLOSING) {
  const sheets = (c.students * c.sheetsPerStudentPerDay + c.teachers * c.sheetsPerTeacherPerDay + c.officeSheetsPerDay) * c.schoolDays;
  const printing = sheets * c.costPerSheetJod;
  const books = c.students * c.booksCostPerStudentJod;
  const paperTotal = printing + books;
  return {
    sheets,
    trees: sheets / c.sheetsPerTree,
    printing,
    books,
    paperTotal,
    license: c.yearlyLicenseJod,
    saving: paperTotal - c.yearlyLicenseJod,
  };
}
