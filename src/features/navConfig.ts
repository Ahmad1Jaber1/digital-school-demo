import {
  BarChart3, Bell, BookOpen, CalendarCheck, ClipboardCheck, ClipboardList, FilePlus2, FileText, GraduationCap, Home,
  LayoutDashboard, Map, Megaphone, MessageCircle, NotebookPen, ScrollText, Settings, Smile, Table2, Users, Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Role } from '@/types';

export interface NavItem { to: string; key: string; icon: LucideIcon }

export const NAV: Record<Exclude<Role, 'student'>, NavItem[]> = {
  principal: [
    { to: '/principal/overview', key: 'nav.overview', icon: LayoutDashboard },
    { to: '/principal/campus', key: 'nav.campus', icon: Map },
    { to: '/principal/classes', key: 'nav.classes', icon: GraduationCap },
    { to: '/principal/teachers', key: 'nav.teachers', icon: Users },
    { to: '/principal/approvals', key: 'nav.approvals', icon: ClipboardCheck },
    { to: '/principal/reports', key: 'nav.reports', icon: BarChart3 },
    { to: '/principal/announcements', key: 'nav.announcements', icon: Megaphone },
    { to: '/principal/audit', key: 'nav.audit', icon: ScrollText },
    { to: '/principal/settings', key: 'nav.settings', icon: Settings },
  ],
  teacher: [
    { to: '/teacher/class', key: 'nav.myClass', icon: LayoutDashboard },
    { to: '/teacher/planner', key: 'nav.planner', icon: NotebookPen },
    { to: '/teacher/assignments/new', key: 'nav.assignmentBuilder', icon: FilePlus2 },
    { to: '/teacher/grading', key: 'nav.grading', icon: ClipboardList },
    { to: '/teacher/gradebook', key: 'nav.gradebook', icon: Table2 },
    { to: '/teacher/messages', key: 'nav.messages', icon: MessageCircle },
    { to: '/teacher/behavior', key: 'nav.behavior', icon: Smile },
  ],
  parent: [
    { to: '/parent/home', key: 'common.home', icon: Home },
    { to: '/parent/attendance', key: 'nav.attendance', icon: CalendarCheck },
    { to: '/parent/marks', key: 'nav.marks', icon: FileText },
    { to: '/parent/homework', key: 'nav.homework', icon: BookOpen },
    { to: '/parent/wallet', key: 'nav.wallet', icon: Wallet },
    { to: '/parent/messages', key: 'nav.messages', icon: MessageCircle },
    { to: '/parent/settings', key: 'nav.settings', icon: Bell },
  ],
};

export const ROLE_HOME: Record<Role, string> = {
  student: '/student/home',
  teacher: '/teacher/class',
  principal: '/principal/overview',
  parent: '/parent/home',
};
