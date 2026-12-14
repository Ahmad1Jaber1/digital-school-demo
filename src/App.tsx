import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { Toaster } from '@/components/ui/Toaster';
import { PresenterPanel } from '@/components/presenter/PresenterPanel';
import { Assistant } from '@/components/assistant/Assistant';
import { LandingPage } from '@/features/landing/LandingPage';
import { AdultLogin } from '@/features/auth/AdultLogin';
import { StudentLogin } from '@/features/auth/StudentLogin';
import { StudentLayout } from '@/features/student/StudentLayout';
import { StudentHome } from '@/features/student/StudentHome';
import { Library } from '@/features/student/Library';
import { BookReader } from '@/features/student/BookReader';
import { LessonPage } from '@/features/student/Lesson';
import { AssignmentDo, AssignmentsList } from '@/features/student/Assignments';
import { Rewards } from '@/features/student/Rewards';
import { Marks } from '@/features/student/Marks';
import { IdCard } from '@/features/student/IdCard';
import { TeacherLayout } from '@/features/teacher/TeacherLayout';
import { TeacherClass } from '@/features/teacher/TeacherClass';
import { Planner, PlanEditor } from '@/features/teacher/Planner';
import { AssignmentBuilder } from '@/features/teacher/AssignmentBuilder';
import { GradingDetail, GradingQueue } from '@/features/teacher/Grading';
import { Gradebook } from '@/features/teacher/Gradebook';
import { TeacherMessages } from '@/features/teacher/Messages';
import { Behavior } from '@/features/teacher/Behavior';
import { PrincipalLayout } from '@/features/principal/PrincipalLayout';
import { PrincipalOverview } from '@/features/principal/Overview';
import { Campus } from '@/features/principal/Campus';
import { ClassDetail, ClassesList, StudentProfile } from '@/features/principal/Classes';
import { TeachersList } from '@/features/principal/Teachers';
import { ApprovalDetail, Approvals } from '@/features/principal/Approvals';
import { Reports } from '@/features/principal/Reports';
import { Announcements } from '@/features/principal/Announcements';
import { PrincipalSettings } from '@/features/principal/Settings';
import { AuditLogPage } from '@/features/principal/Audit';
import { ParentLayout } from '@/features/parent/ParentLayout';
import { ParentHome } from '@/features/parent/ParentHome';
import { ParentAttendance, ParentHomework, ParentMarks } from '@/features/parent/ParentPages';
import { ParentWallet } from '@/features/parent/Wallet';
import { ParentMessages, ParentSettings } from '@/features/parent/MessagesSettings';
import { ClosingSlide } from '@/features/closing/ClosingSlide';
import { useDemo } from '@/store/demoStore';
import { useLocale } from '@/lib/useLocale';
import { applyBrand } from '@/lib/brand';
import { useMediaQuery } from '@/lib/useMediaQuery';

function ThemeApplier() {
  const color = useDemo((s) => s.tenant.primaryColor);
  const name = useDemo((s) => s.tenant.name);
  const { t, l } = useLocale();
  useEffect(() => {
    applyBrand(color);
  }, [color]);
  useEffect(() => {
    document.title = `${t('app.product')} — ${l(name)}`;
  }, [t, l, name]);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function LoginRouter() {
  const { role } = useParams();
  if (role === 'student') return <StudentLogin />;
  if (role === 'teacher' || role === 'principal' || role === 'parent') return <AdultLogin role={role} />;
  return <Navigate to="/" replace />;
}

/** Hide the floating assistant on full-screen child/parent device views (it would cover the tab bar). */
function AssistantGate() {
  const { pathname } = useLocation();
  const wide = useMediaQuery('(min-width: 1200px)');
  const deviceView = pathname.startsWith('/student') || pathname.startsWith('/parent') || pathname === '/login/student';
  if (deviceView && !wide) return null;
  if (pathname === '/closing') return null;
  return <Assistant />;
}

export default function App() {
  return (
    <HashRouter>
      <ThemeApplier />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login/:role" element={<LoginRouter />} />

        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<StudentHome />} />
          <Route path="library" element={<Library />} />
          <Route path="book/:bookId" element={<BookReader />} />
          <Route path="lesson" element={<LessonPage />} />
          <Route path="assignments" element={<AssignmentsList />} />
          <Route path="assignments/:id" element={<AssignmentDo />} />
          <Route path="rewards" element={<Rewards />} />
          <Route path="marks" element={<Marks />} />
          <Route path="id-card" element={<IdCard />} />
          <Route path="*" element={<Navigate to="home" replace />} />
        </Route>

        <Route path="/teacher" element={<TeacherLayout />}>
          <Route index element={<Navigate to="class" replace />} />
          <Route path="class" element={<TeacherClass />} />
          <Route path="planner" element={<Planner />} />
          <Route path="planner/:id" element={<PlanEditor />} />
          <Route path="assignments/new" element={<AssignmentBuilder />} />
          <Route path="grading" element={<GradingQueue />} />
          <Route path="grading/:id" element={<GradingDetail />} />
          <Route path="gradebook" element={<Gradebook />} />
          <Route path="messages" element={<TeacherMessages />} />
          <Route path="behavior" element={<Behavior />} />
          <Route path="*" element={<Navigate to="class" replace />} />
        </Route>

        <Route path="/principal" element={<PrincipalLayout />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<PrincipalOverview />} />
          <Route path="campus" element={<Campus />} />
          <Route path="classes" element={<ClassesList />} />
          <Route path="classes/:id" element={<ClassDetail />} />
          <Route path="students/:id" element={<StudentProfile />} />
          <Route path="teachers" element={<TeachersList />} />
          <Route path="approvals" element={<Approvals />} />
          <Route path="approvals/:id" element={<ApprovalDetail />} />
          <Route path="reports" element={<Reports />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="settings" element={<PrincipalSettings />} />
          <Route path="audit" element={<AuditLogPage />} />
          <Route path="*" element={<Navigate to="overview" replace />} />
        </Route>

        <Route path="/parent" element={<ParentLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<ParentHome />} />
          <Route path="attendance" element={<ParentAttendance />} />
          <Route path="marks" element={<ParentMarks />} />
          <Route path="homework" element={<ParentHomework />} />
          <Route path="wallet" element={<ParentWallet />} />
          <Route path="messages" element={<ParentMessages />} />
          <Route path="settings" element={<ParentSettings />} />
          <Route path="*" element={<Navigate to="home" replace />} />
        </Route>

        <Route path="/closing" element={<ClosingSlide />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <AssistantGate />
      <PresenterPanel />
      <Toaster />
    </HashRouter>
  );
}
