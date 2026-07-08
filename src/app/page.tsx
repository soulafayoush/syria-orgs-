'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Building2, FolderKanban, Users, FileText,
  MapPin, DollarSign, Search, Bell, Menu, ChevronLeft,
  Globe, TrendingUp, Activity, Shield, Heart, Target,
  BarChart3, ArrowUpRight, ArrowDownRight,
  Calendar, Plus, Edit, Trash2, Eye, Download,
  LogIn, LogOut, Sun, Moon, History, CheckCircle, AlertCircle,
  Briefcase, GraduationCap, Stethoscope, HandHelping, Scale, Hammer,
  Lock, User, Mail, Key, X, ChevronDown, RefreshCw,
  Settings, UserCog, FileSpreadsheet, ShieldCheck, UserPlus,
  Monitor, Save, CircleUser, Ban, ToggleLeft, ToggleRight
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ScrollArea } from '@/components/ui/scroll-area'
import { toast } from 'sonner'
import { Textarea } from '@/components/ui/textarea'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts'

// ─── Types ──────────────────────────────────────────────
interface User { id: string; name: string; email: string; role: string; avatar?: string | null }
interface SystemUser extends User { isActive?: boolean; lastLogin?: string | null; createdAt?: string; updatedAt?: string }
interface Organization { id: string; name: string; nameEn: string; type: string; sector: string; description: string; headquarters: string; establishedDate: string; website: string; email: string; phone: string; status: string; governorate: string | null; address: string | null; budget: number | null; staffCount: number; _count?: { projects: number; employees: number; donations: number; reports: number } }
interface Project { id: string; title: string; titleEn: string; description: string; organizationId: string; sector: string; status: string; startDate: string; endDate: string | null; budget: number; spentBudget: number; beneficiaries: number; governorate: string; progress: number; organization?: { name: string; nameEn: string } }
interface Employee { id: string; name: string; nameEn: string; position: string; organizationId: string; email: string; phone: string; nationality: string; gender: string; startDate: string; contractType: string; status: string; organization?: { name: string; nameEn: string } }
interface Report { id: string; title: string; description: string; organizationId: string; type: string; status: string; date: string; organization?: { name: string; nameEn: string } }
interface Donation { id: string; donorName: string; donorCountry: string; organizationId: string; amount: number; currency: string; purpose: string; date: string; status: string; organization?: { name: string; nameEn: string } }
interface Governorate { id: string; name: string; nameEn: string; region: string; population: number; capital: string; description: string; projects: number; organizations: number }
interface ActLog { id: string; userName: string; action: string; entity: string; entityId?: string; details?: string | null; createdAt: string }
interface DashboardStats { totalOrganizations: number; totalProjects: number; activeProjects: number; completedProjects: number; plannedProjects: number; stoppedProjects: number; totalEmployees: number; totalReports: number; totalDonations: number; totalBeneficiaries: number; totalBudget: number; totalSpent: number; totalStaffCount: number; orgGrowth: string; projGrowth: string; spentPercent: string }
interface DashboardData { stats: DashboardStats; orgByType: { type: string; _count: { id: number } }[]; orgBySector: { sector: string; _count: { id: number } }[]; projectsByStatus: { status: string; _count: { id: number } }[]; projectsByGovernorate: { governorate: string; _count: { id: number } }[]; topDonors: { donorName: string; _sum: { amount: number } }[]; recentProjects: (Project & { organization?: { name: string; nameEn: string } })[]; recentDonations: (Donation & { organization?: { name: string; nameEn: string } })[]; employeeNationality?: { nationality: string; _count: { id: number } }[]; monthlyFunding?: { date: string; _sum: { amount: number } }[]; employeeByGender?: { gender: string; _count: { id: number } }[]; employeeByContract?: { contractType: string; _count: { id: number } }[]; budgetBySector?: { sector: string; _sum: { budget: number; spentBudget: number; beneficiaries: number } }[] }

type PageKey = 'dashboard' | 'organizations' | 'projects' | 'employees' | 'reports' | 'donations' | 'map' | 'governorates' | 'analytics' | 'budgets' | 'users' | 'activity-logs' | 'settings'

// ─── Constants ──────────────────────────────────────────
const SECTOR_COLORS: Record<string, string> = { 'الصحة': '#059669', 'التعليم': '#0891b2', 'الإغاثة': '#dc2626', 'الحماية': '#7c3aed', 'التنمية': '#d97706' }
const TYPE_LABELS: Record<string, string> = { 'UN': 'أممي', 'NGO': 'منظمة محلية', 'INGO': 'منظمة دولية', 'RedCross': 'صليب أحمر/هلال', 'Government': 'حكومي' }
const TYPE_ICONS: Record<string, React.ReactNode> = { 'UN': <Globe className="w-4 h-4" />, 'NGO': <Building2 className="w-4 h-4" />, 'INGO': <Globe className="w-4 h-4" />, 'RedCross': <Heart className="w-4 h-4" />, 'Government': <Shield className="w-4 h-4" /> }
const SECTOR_ICONS: Record<string, React.ReactNode> = { 'الصحة': <Stethoscope className="w-4 h-4" />, 'التعليم': <GraduationCap className="w-4 h-4" />, 'الإغاثة': <HandHelping className="w-4 h-4" />, 'الحماية': <Scale className="w-4 h-4" />, 'التنمية': <Hammer className="w-4 h-4" /> }
const STATUS_COLORS: Record<string, string> = {
  'نشط': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  'متوقف': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  'قيد التقييم': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  'قيد التنفيذ': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  'مكتمل': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  'مخطط': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  'مستلم': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  'قيد المعالجة': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  'معتمد': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  'منشور': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  'معلق': 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
}
const PIE_COLORS = ['#059669', '#0891b2', '#d97706', '#dc2626', '#7c3aed', '#2563eb', '#ec4899', '#f97316']
const ROLE_LABELS: Record<string, string> = { 'مسؤول': 'مدير النظام', 'محرر': 'محرر بيانات', 'مشاهد': 'مشاهد فقط' }
const ROLE_COLORS: Record<string, string> = { 'مسؤول': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', 'محرر': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', 'مشاهد': 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400' }
const ROLE_DOT: Record<string, string> = { 'مسؤول': 'bg-red-500', 'محرر': 'bg-blue-500', 'مشاهد': 'bg-gray-400' }

const NAV_ITEMS: { key: PageKey; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
  { key: 'dashboard', label: 'لوحة التحكم', icon: <LayoutDashboard className="w-5 h-5" /> },
  { key: 'organizations', label: 'المنظمات الدولية', icon: <Building2 className="w-5 h-5" /> },
  { key: 'projects', label: 'المشاريع والبرامج', icon: <FolderKanban className="w-5 h-5" /> },
  { key: 'employees', label: 'الموظفون', icon: <Users className="w-5 h-5" /> },
  { key: 'reports', label: 'التقارير', icon: <FileText className="w-5 h-5" /> },
  { key: 'donations', label: 'التمويل والتبرعات', icon: <DollarSign className="w-5 h-5" /> },
  { key: 'governorates', label: 'المحافظات السورية', icon: <MapPin className="w-5 h-5" /> },
  { key: 'analytics', label: 'التحليلات المتقدمة', icon: <BarChart3 className="w-5 h-5" /> },
  { key: 'budgets', label: 'إدارة الميزانيات', icon: <TrendingUp className="w-5 h-5" /> },
  { key: 'map', label: 'خريطة سوريا', icon: <Globe className="w-5 h-5" /> },
  { key: 'users', label: 'إدارة المستخدمين', icon: <UserCog className="w-5 h-5" />, adminOnly: true },
  { key: 'activity-logs', label: 'سجل النشاطات', icon: <History className="w-5 h-5" /> },
  { key: 'settings', label: 'الإعدادات', icon: <Settings className="w-5 h-5" /> },
]

function fmt(n: number): string {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + ' مليار'
  if (n >= 1e6) return (n / 1e6).toFixed(1) + ' مليون'
  if (n >= 1e3) return (n / 1e3).toFixed(1) + ' ألف'
  return n.toLocaleString('ar')
}
function fmtC(n: number): string { return '$' + fmt(n) }

// ─── CSV Export ─────────────────────────────────────────
function exportToCSV(data: Record<string, unknown>[], filename: string, columns: { key: string; label: string }[]) {
  const BOM = '\uFEFF'
  const header = columns.map(c => c.label).join(',')
  const rows = data.map(row =>
    columns.map(c => {
      const val = String(row[c.key] ?? '').replace(/"/g, '""')
      return `"${val}"`
    }).join(',')
  )
  const csv = BOM + header + '\n' + rows.join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  toast.success(`تم تصدير ${filename} بنجاح`, { description: `${data.length} سجل` })
}

const ACTION_ICONS: Record<string, React.ReactNode> = {
  'إنشاء': <Plus className="w-3.5 h-3.5 text-emerald-500" />,
  'تعديل': <Edit className="w-3.5 h-3.5 text-blue-500" />,
  'حذف': <Trash2 className="w-3.5 h-3.5 text-red-500" />,
  'تسجيل دخول': <LogIn className="w-3.5 h-3.5 text-primary" />,
}

// ─── LOGIN PAGE ─────────────────────────────────────────
function LoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState('admin@syria-orgs.gov')
  const [password, setPassword] = useState('admin123')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'حدث خطأ'); return }
      onLogin(data.user)
      toast.success(`مرحباً ${data.user.name}!`, { description: `تم تسجيل الدخول بصلاحية: ${data.user.role}` })
    } catch { setError('خطأ في الاتصال بالخادم') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-background via-emerald-50/30 to-background dark:from-background dark:via-emerald-950/10 dark:to-background">
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md">
          <Card className="border-0 shadow-2xl overflow-hidden">
            <div className="h-2 bg-gradient-to-l from-primary via-emerald-500 to-teal-500" />
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-2xl font-bold">نظام إدارة المنظمات الدولية</h1>
                <p className="text-sm text-muted-foreground mt-1">سوريا — مشروع تخرج</p>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm mb-6">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">البريد الإلكتروني</label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input value={email} onChange={e => setEmail(e.target.value)} className="pr-10" placeholder="admin@syria-orgs.gov" required />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">كلمة المرور</label>
                  <div className="relative">
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input type="password" value={password} onChange={e => setPassword(e.target.value)} className="pr-10" placeholder="••••••••" required />
                  </div>
                </div>
                <Button type="submit" className="w-full gap-2 h-11" disabled={loading}>
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                  {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
                </Button>
              </form>

              <Separator className="my-6" />

              <div>
                <p className="text-xs text-muted-foreground mb-3 font-medium">حسابات تجريبية للفحص:</p>
                <div className="space-y-2">
                  {[
                    { email: 'admin@syria-orgs.gov', pass: 'admin123', role: 'مسؤول', desc: 'صلاحيات كاملة: إنشاء، تعديل، حذف، إدارة المستخدمين' },
                    { email: 'sara@syria-orgs.gov', pass: 'sara123', role: 'محرر', desc: 'إنشاء وتعديل فقط، بدون حذف أو إدارة مستخدمين' },
                    { email: 'mohammed@syria-orgs.gov', pass: 'mohammed123', role: 'مشاهد', desc: 'عرض فقط، بدون أي تعديل أو إضافة' },
                  ].map((acc) => (
                    <button key={acc.email} type="button" onClick={() => { setEmail(acc.email); setPassword(acc.pass) }} className="w-full text-right p-2.5 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-xs">{acc.email}</span>
                        <Badge variant="outline" className={`text-[10px] ${ROLE_COLORS[acc.role]}`}>{acc.role}</Badge>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{acc.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-center text-xs text-muted-foreground mt-6">Next.js 16 + TypeScript + Prisma + SQLite + Tailwind CSS + shadcn/ui + Recharts</p>
        </motion.div>
      </div>

      <div className="hidden lg:flex flex-1 items-center justify-center p-12 bg-sidebar text-sidebar-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-sidebar/80" />
        <div className="relative z-10 max-w-md text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold leading-tight">إدارة شاملة للمنظمات<br />الدولية العاملة في سوريا</h2>
            <p className="text-sidebar-foreground/70 leading-relaxed">نظام متكامل لتتبع ومراقبة وإدارة المنظمات الإنسانية الدولية ومشاريعها وتمويلها وموظفيها عبر جميع المحافظات السورية</p>
          </div>
          <div className="grid grid-cols-3 gap-6">
            {[{ n: '12+', l: 'منظمة دولية' }, { n: '14', l: 'محافظة سورية' }, { n: '12+', l: 'مشروع إنساني' }].map((s, i) => (
              <div key={i} className="text-center">
                <p className="text-3xl font-bold text-sidebar-primary">{s.n}</p>
                <p className="text-xs text-sidebar-foreground/60 mt-1">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── MAIN APP ───────────────────────────────────────────
export default function HomePage() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [currentPage, setCurrentPage] = useState<PageKey>('dashboard')
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [donations, setDonations] = useState<Donation[]>([])
  const [governorates, setGovernorates] = useState<Governorate[]>([])
  const [activityLogs, setActivityLogs] = useState<ActLog[]>([])
  const [allUsers, setAllUsers] = useState<SystemUser[]>([])
  const [notifOpen, setNotifOpen] = useState(false)
  const seededRef = useRef(false)

  // Persistent dark mode
  useEffect(() => {
    const saved = localStorage.getItem('darkMode')
    if (saved !== null) {
      const isDark = saved === 'true'
      setDarkMode(isDark)
      document.documentElement.classList.toggle('dark', isDark)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('darkMode', String(darkMode))
  }, [darkMode])

  // Check auth on mount
  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(data => {
      if (data.user) { setUser(data.user); setAuthLoading(false) }
      else setAuthLoading(false)
    }).catch(() => setAuthLoading(false))
  }, [])

  // Fetch all data
  const fetchAllData = useCallback(async () => {
    setLoading(true)
    try {
      const [dashRes, orgRes, projRes, empRes, repRes, donRes, govRes, logRes, usersRes] = await Promise.all([
        fetch('/api/dashboard').then(r => r.json()),
        fetch('/api/organizations?limit=50').then(r => r.json()),
        fetch('/api/projects?limit=50').then(r => r.json()),
        fetch('/api/employees?limit=50').then(r => r.json()),
        fetch('/api/reports?limit=50').then(r => r.json()),
        fetch('/api/donations?limit=50').then(r => r.json()),
        fetch('/api/governorates').then(r => r.json()),
        fetch('/api/activity-logs?limit=50').then(r => r.json()),
        fetch('/api/users').then(r => r.json()).catch(() => ({ users: [] })),
      ])
      setDashboardData(dashRes)
      setOrganizations(orgRes.organizations || [])
      setProjects(projRes.projects || [])
      setEmployees(empRes.employees || [])
      setReports(repRes.reports || [])
      setDonations(donRes.donations || [])
      setGovernorates(govRes || [])
      setActivityLogs(logRes.logs || [])
      setAllUsers(usersRes.users || [])
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [])

  // Seed + fetch on login
  useEffect(() => {
    if (!user) return
    let cancelled = false
    const init = async () => {
      await fetch('/api/seed', { method: 'POST' }).catch(() => {})
      if (cancelled) return
      await fetchAllData()
    }
    if (!seededRef.current) { seededRef.current = true; init() }
    return () => { cancelled = true }
  }, [user, fetchAllData])

  // Logout
  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    toast.success('تم تسجيل الخروج بنجاح')
  }

  // Log activity helper
  const logActivity = useCallback(async (action: string, entity: string, entityId?: string, details?: string) => {
    try {
      await fetch('/api/activity-logs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userName: user?.name || 'غير معروف', action, entity, entityId, details }) })
    } catch { }
  }, [user])

  // CRUD helpers
  const handleDelete = async (url: string, label: string, entity: string, entityId: string) => {
    if (!confirm(`هل أنت متأكد من حذف ${label}؟`)) return
    const res = await fetch(url, { method: 'DELETE' })
    const data = await res.json()
    if (res.ok) {
      toast.success(data.message || `تم حذف ${label} بنجاح`)
      logActivity('حذف', entity, entityId, `تم حذف: ${label}`)
      fetchAllData()
    } else toast.error(data.error || 'فشل في الحذف')
  }

  const handlePageChange = (page: PageKey) => { setCurrentPage(page); setMobileSidebar(false) }

  // ─── Auth Loading / Login ────────────────────────────
  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto" />
        <p className="text-sm text-muted-foreground">جاري التحقق من الجلسة...</p>
      </div>
    </div>
  )

  if (!user) return <LoginPage onLogin={setUser} />

  const isAdmin = user.role === 'مسؤول'
  const canEdit = isAdmin || user.role === 'محرر'
  const canDelete = isAdmin
  const visibleNav = NAV_ITEMS.filter(item => !item.adminOnly || isAdmin)

  // ─── DASHBOARD ─────────────────────────────────────────
  const DASH = () => {
    if (!dashboardData) return null
    const { stats, orgByType, orgBySector, projectsByStatus, projectsByGovernorate, topDonors, recentProjects, recentDonations, employeeNationality, monthlyFunding } = dashboardData
    const kpiCards = [
      { label: 'المنظمات الدولية', value: stats.totalOrganizations, icon: <Building2 className="w-6 h-6" />, color: 'from-emerald-500 to-teal-600', change: stats.orgGrowth, up: true },
      { label: 'المشاريع النشطة', value: stats.activeProjects, icon: <FolderKanban className="w-6 h-6" />, color: 'from-cyan-500 to-blue-600', change: stats.projGrowth, up: true },
      { label: 'المستفيدون', value: fmt(stats.totalBeneficiaries), icon: <Users className="w-6 h-6" />, color: 'from-amber-500 to-orange-600', change: `${fmt(stats.totalBeneficiaries)} مستفيد`, up: true },
      { label: 'إجمالي التمويل', value: fmtC(stats.totalDonations), icon: <DollarSign className="w-6 h-6" />, color: 'from-violet-500 to-purple-600', change: `نسبة الصرف: ${stats.spentPercent}`, up: true },
    ]
    const sectorData = orgBySector.map(s => ({ name: s.sector, value: s._count.id, color: SECTOR_COLORS[s.sector] || '#6b7280' }))
    const statusData = projectsByStatus.map(s => ({ name: s.status, value: s._count.id }))
    const govData = projectsByGovernorate.slice(0, 8).map(g => ({ name: g.governorate, مشاريع: g._count.id }))
    const natData = (employeeNationality || []).map(n => ({ name: n.nationality, value: n._count.id }))
    const fundingData = (monthlyFunding || []).map(f => ({ name: f.date?.slice(0, 10) || '', amount: f._sum.amount || 0 }))

    // Budget utilization radar data
    const budgetRadar = orgBySector.map(s => {
      const sectorProjects = projects.filter(p => p.sector === s.sector)
      const totalB = sectorProjects.reduce((a, p) => a + p.budget, 0)
      const totalS = sectorProjects.reduce((a, p) => a + p.spentBudget, 0)
      return { sector: s.sector, ميزانية: totalB, مصروف: totalS, نسبة_الصرف: totalB > 0 ? Math.round((totalS / totalB) * 100) : 0 }
    })

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((kpi, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
                <div className="h-1" style={{ background: 'linear-gradient(to left, #059669, #0891b2)' }} />
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground font-medium">{kpi.label}</p>
                      <p className="text-2xl lg:text-3xl font-bold">{kpi.value}</p>
                      <div className="flex items-center gap-1 text-xs">
                        {kpi.up ? <ArrowUpRight className="w-3 h-3 text-emerald-500" /> : <ArrowDownRight className="w-3 h-3 text-red-500" />}
                        <span className={kpi.up ? 'text-emerald-600' : 'text-red-600'}>{kpi.change}</span>
                        <span className="text-muted-foreground">من الشهر الماضي</span>
                      </div>
                    </div>
                    <div className={`p-3 rounded-2xl bg-gradient-to-br ${kpi.color} text-white shadow-lg`}>{kpi.icon}</div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'إجمالي الموظفين', value: fmt(stats.totalStaffCount), icon: <Briefcase className="w-4 h-4" /> },
            { label: 'المشاريع المكتملة', value: stats.completedProjects, icon: <Target className="w-4 h-4" /> },
            { label: 'إجمالي الميزانيات', value: fmtC(stats.totalBudget), icon: <BarChart3 className="w-4 h-4" /> },
            { label: 'نسبة الصرف', value: stats.spentPercent, icon: <TrendingUp className="w-4 h-4" /> },
            { label: 'مشاريع متوقفة', value: stats.stoppedProjects || 0, icon: <AlertCircle className="w-4 h-4" /> },
            { label: 'مشاريع مخططة', value: stats.plannedProjects || 0, icon: <Target className="w-4 h-4" /> },
          ].map((s, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">{s.icon}</div>
                <div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-lg font-bold">{s.value}</p></div>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-base">المشاريع حسب المحافظة</CardTitle><CardDescription>توزيع المشاريع الإنسانية على المحافظات السورية</CardDescription></CardHeader>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={govData} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="var(--muted-foreground)" fontSize={12} width={75} />
                <RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="مشاريع" fill="#059669" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-base">القطاعات الإنسانية</CardTitle><CardDescription>توزيع المنظمات حسب القطاع</CardDescription></CardHeader>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={sectorData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                  {sectorData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} />
                <Legend verticalAlign="bottom" formatter={(v: string) => <span className="text-xs">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-base">أكبر المانحين</CardTitle></CardHeader>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topDonors.map(d => ({ name: d.donorName, amount: d._sum.amount }))} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={10} angle={-20} textAnchor="end" height={60} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickFormatter={v => fmt(v)} />
                <RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} formatter={(v: number) => [fmtC(v), 'المبلغ']} />
                <Bar dataKey="amount" fill="#d97706" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-base">حالة المشاريع</CardTitle></CardHeader>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}>
                  {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* NEW: Employee Nationality & Budget Radar */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-base">جنسيات الموظفين</CardTitle><CardDescription>توزيع الموظفين حسب الجنسية</CardDescription></CardHeader>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={natData} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="var(--muted-foreground)" fontSize={11} width={55} />
                <RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="value" fill="#7c3aed" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-base">نسبة صرف الميزانيات حسب القطاع</CardTitle><CardDescription>مقارنة الميزانية المصروفة لكل قطاع</CardDescription></CardHeader>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={budgetRadar}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="sector" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
                <PolarRadiusAxis tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }} />
                <Radar name="نسبة الصرف %" dataKey="نسبة_الصرف" stroke="#0891b2" fill="#0891b2" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4"><div><h3 className="font-bold text-base">أحدث المشاريع</h3><p className="text-xs text-muted-foreground">آخر المشاريع المضافة</p></div>
              <Button variant="ghost" size="sm" className="gap-1" onClick={() => handlePageChange('projects')}>عرض الكل <ChevronLeft className="w-3.5 h-3.5" /></Button>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {recentProjects.map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                  <div className="p-2 rounded-lg text-white" style={{ backgroundColor: SECTOR_COLORS[p.sector] || '#6b7280' }}>{SECTOR_ICONS[p.sector] || <FolderKanban className="w-4 h-4" />}</div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{p.title}</p><p className="text-xs text-muted-foreground">{p.organization?.name} • {p.governorate}</p></div>
                  <Badge variant="secondary" className={STATUS_COLORS[p.status]}>{p.status}</Badge>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4"><div><h3 className="font-bold text-base">أحدث التبرعات</h3><p className="text-xs text-muted-foreground">آخر عمليات التمويل</p></div>
              <Button variant="ghost" size="sm" className="gap-1" onClick={() => handlePageChange('donations')}>عرض الكل <ChevronLeft className="w-3.5 h-3.5" /></Button>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {recentDonations.map(d => (
                <div key={d.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                  <div className="p-2 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"><DollarSign className="w-4 h-4" /></div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{d.donorName}</p><p className="text-xs text-muted-foreground">{d.organization?.name}</p></div>
                  <div className="text-left"><p className="text-sm font-bold text-emerald-600">{fmtC(d.amount)}</p><p className="text-xs text-muted-foreground">{d.date}</p></div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <CardHeader className="p-0 pb-4"><CardTitle className="text-base">أنواع المنظمات</CardTitle></CardHeader>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {orgByType.map(t => (
              <div key={t.type} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-muted/50">
                <div className="p-3 rounded-xl bg-primary/10 text-primary">{TYPE_ICONS[t.type] || <Building2 className="w-5 h-5" />}</div>
                <p className="text-sm font-bold">{t._count.id}</p>
                <p className="text-xs text-muted-foreground text-center">{TYPE_LABELS[t.type] || t.type}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    )
  }

  // ─── ORGANIZATIONS ────────────────────────────────────
  const ORGS = () => {
    const [search, setSearch] = useState('')
    const [typeF, setTypeF] = useState('all')
    const [sectorF, setSectorF] = useState('all')
    const [sel, setSel] = useState<Organization | null>(null)
    const [editOrg, setEditOrg] = useState<Organization | null>(null)
    const [showAdd, setShowAdd] = useState(false)
    const filtered = organizations.filter(o => (!search || o.name.includes(search) || o.nameEn.toLowerCase().includes(search.toLowerCase())) && (typeF === 'all' || o.type === typeF) && (sectorF === 'all' || o.sector === sectorF))

    const doSave = async (e: React.FormEvent<HTMLFormElement>, isEdit: boolean) => {
      e.preventDefault()
      const fd = new FormData(e.currentTarget)
      const data: Record<string, unknown> = {
        name: fd.get('name'), nameEn: fd.get('nameEn'), type: fd.get('type'), sector: fd.get('sector'),
        description: fd.get('description'), headquarters: fd.get('headquarters'), establishedDate: fd.get('establishedDate'),
        website: fd.get('website'), email: fd.get('email'), phone: fd.get('phone'), status: fd.get('status') || 'نشط',
        governorate: fd.get('governorate'), address: fd.get('address'),
        budget: parseFloat(fd.get('budget') as string) || 0, staffCount: parseInt(fd.get('staffCount') as string) || 0,
      }
      const res = isEdit ? await fetch('/api/organizations', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editOrg?.id, ...data }) }) : await fetch('/api/organizations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      if (res.ok) {
        toast.success(isEdit ? 'تم تعديل المنظمة بنجاح' : 'تم إضافة المنظمة بنجاح')
        logActivity(isEdit ? 'تعديل' : 'إنشاء', 'منظمة', editOrg?.id, data.name as string)
        setShowAdd(false); setEditOrg(null); fetchAllData()
      } else toast.error('فشل في العملية')
    }

    const OrgForm = ({ org }: { org?: Organization | null }) => (
      <form onSubmit={e => doSave(e, !!org)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><label className="text-sm font-medium mb-1 block">الاسم (عربي)</label><Input name="name" defaultValue={org?.name} required /></div>
        <div><label className="text-sm font-medium mb-1 block">الاسم (إنجليزي)</label><Input name="nameEn" defaultValue={org?.nameEn} required /></div>
        <div><label className="text-sm font-medium mb-1 block">النوع</label><Select name="type" defaultValue={org?.type || 'UN'}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(TYPE_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select></div>
        <div><label className="text-sm font-medium mb-1 block">القطاع</label><Select name="sector" defaultValue={org?.sector || 'الإغاثة'}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.keys(SECTOR_COLORS).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
        <div className="md:col-span-2"><label className="text-sm font-medium mb-1 block">الوصف</label><Textarea name="description" defaultValue={org?.description} rows={2} /></div>
        <div><label className="text-sm font-medium mb-1 block">المقر الرئيسي</label><Input name="headquarters" defaultValue={org?.headquarters} /></div>
        <div><label className="text-sm font-medium mb-1 block">تاريخ التأسيس</label><Input name="establishedDate" defaultValue={org?.establishedDate} /></div>
        <div><label className="text-sm font-medium mb-1 block">الموقع الإلكتروني</label><Input name="website" defaultValue={org?.website} /></div>
        <div><label className="text-sm font-medium mb-1 block">البريد</label><Input name="email" defaultValue={org?.email} /></div>
        <div><label className="text-sm font-medium mb-1 block">الهاتف</label><Input name="phone" defaultValue={org?.phone} /></div>
        <div><label className="text-sm font-medium mb-1 block">المحافظة</label><Input name="governorate" defaultValue={org?.governorate || ''} /></div>
        <div><label className="text-sm font-medium mb-1 block">العنوان</label><Input name="address" defaultValue={org?.address || ''} /></div>
        <div><label className="text-sm font-medium mb-1 block">الميزانية ($)</label><Input name="budget" type="number" defaultValue={org?.budget || 0} /></div>
        <div><label className="text-sm font-medium mb-1 block">عدد الموظفين</label><Input name="staffCount" type="number" defaultValue={org?.staffCount || 0} /></div>
        <div><label className="text-sm font-medium mb-1 block">الحالة</label><Select name="status" defaultValue={org?.status || 'نشط'}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['نشط', 'متوقف', 'قيد التقييم'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
        <div className="md:col-span-2"><Button type="submit" className="w-full">{org ? 'حفظ التعديلات' : 'إضافة المنظمة'}</Button></div>
      </form>
    )

    return (
      <div className="space-y-6">
        <Card className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="flex-1 relative w-full md:w-auto"><Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="ابحث عن منظمة..." value={search} onChange={e => setSearch(e.target.value)} className="pr-10" /></div>
            <div className="flex gap-3 flex-wrap">
              <Select value={typeF} onValueChange={setTypeF}><SelectTrigger className="w-36"><SelectValue placeholder="النوع" /></SelectTrigger><SelectContent><SelectItem value="all">كل الأنواع</SelectItem>{Object.entries(TYPE_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select>
              <Select value={sectorF} onValueChange={setSectorF}><SelectTrigger className="w-36"><SelectValue placeholder="القطاع" /></SelectTrigger><SelectContent><SelectItem value="all">كل القطاعات</SelectItem>{Object.keys(SECTOR_COLORS).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
              <Button variant="outline" size="sm" className="gap-1" onClick={() => exportToCSV(filtered.map(o => ({ ...o, nameEn: o.nameEn, type: TYPE_LABELS[o.type] || o.type, _count_projects: o._count?.projects || 0, _count_employees: o._count?.employees || 0, budget: o.budget || 0, staffCount: o.staffCount })), 'المنظمات_الدولية', [{ key: 'name', label: 'الاسم' }, { key: 'nameEn', label: 'الاسم الإنجليزي' }, { key: 'type', label: 'النوع' }, { key: 'sector', label: 'القطاع' }, { key: 'headquarters', label: 'المقر' }, { key: 'governorate', label: 'المحافظة' }, { key: 'budget', label: 'الميزانية' }, { key: 'staffCount', label: 'الموظفون' }, { key: '_count_projects', label: 'المشاريع' }, { key: '_count_employees', label: 'الموظفون المسجلون' }, { key: 'status', label: 'الحالة' }])}><FileSpreadsheet className="w-3.5 h-3.5" /> تصدير CSV</Button>
              {canEdit && <Dialog open={showAdd} onOpenChange={setShowAdd}><DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> إضافة منظمة</Button></DialogTrigger><DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>إضافة منظمة جديدة</DialogTitle></DialogHeader><OrgForm /></DialogContent></Dialog>}
            </div>
          </div>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((org, idx) => (
            <motion.div key={org.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
              <Card className="p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSel(org)}>
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl text-white" style={{ backgroundColor: SECTOR_COLORS[org.sector] || '#6b7280' }}>{TYPE_ICONS[org.type] || <Building2 className="w-5 h-5" />}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1"><h3 className="font-bold text-sm truncate">{org.name}</h3><Badge variant="outline" className="text-[10px]">{TYPE_LABELS[org.type]}</Badge></div>
                    <p className="text-xs text-muted-foreground">{org.nameEn}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground"><MapPin className="w-3 h-3" />{org.headquarters}{org.governorate && ` • ${org.governorate}`}</div>
                  </div>
                  <div className="flex gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" onClick={() => setSel(org)}><Eye className="w-4 h-4" /></Button>
                    {canEdit && <Button variant="ghost" size="icon" onClick={() => setEditOrg(org)}><Edit className="w-4 h-4" /></Button>}
                    {canDelete && <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(`/api/organizations?id=${org.id}`, org.name, 'منظمة', org.id)}><Trash2 className="w-4 h-4" /></Button>}
                  </div>
                </div>
                <Separator className="my-3" />
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {[{ n: org._count?.projects || 0, l: 'مشروع', c: 'text-primary' }, { n: org._count?.employees || 0, l: 'موظف', c: 'text-amber-600' }, { n: org._count?.donations || 0, l: 'تبرع', c: 'text-emerald-600' }, { n: org._count?.reports || 0, l: 'تقرير', c: 'text-blue-600' }].map((s, i) => (
                    <div key={i}><p className={`font-bold ${s.c}`}>{s.n}</p><p className="text-muted-foreground">{s.l}</p></div>
                  ))}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        <Dialog open={!!sel} onOpenChange={() => setSel(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {sel && (<>
              <DialogHeader><DialogTitle className="flex items-center gap-2">{TYPE_ICONS[sel.type]} {sel.name}</DialogTitle><p className="text-sm text-muted-foreground">{sel.nameEn} — {TYPE_LABELS[sel.type]}</p></DialogHeader>
              <div className="space-y-4">
                <p className="text-sm leading-relaxed">{sel.description}</p>
                <div className="grid grid-cols-2 gap-4">
                  {[{ l: 'القطاع', v: sel.sector }, { l: 'المقر', v: sel.headquarters }, { l: 'تأسست', v: sel.establishedDate }, { l: 'المحافظة', v: sel.governorate }, { l: 'الميزانية', v: fmtC(sel.budget || 0) }, { l: 'عدد الموظفين', v: String(sel.staffCount) }, { l: 'البريد', v: sel.email }, { l: 'الهاتف', v: sel.phone }, { l: 'الموقع', v: sel.website }, { l: 'العنوان', v: sel.address || '—' }].map((item, i) => (
                    <div key={i} className="p-3 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">{item.l}</p><p className="text-sm font-medium">{item.v || '—'}</p></div>
                  ))}
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {[{ n: sel._count?.projects || 0, l: 'مشروع', c: 'bg-primary/10 text-primary' }, { n: sel._count?.employees || 0, l: 'موظف', c: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600' }, { n: sel._count?.donations || 0, l: 'تبرع', c: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' }, { n: sel._count?.reports || 0, l: 'تقرير', c: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600' }].map((s, i) => (
                    <div key={i} className={`text-center p-3 rounded-xl ${s.c}`}><p className="text-xl font-bold">{s.n}</p><p className="text-xs">{s.l}</p></div>
                  ))}
                </div>
              </div>
            </>)}
          </DialogContent>
        </Dialog>

        <Dialog open={!!editOrg} onOpenChange={() => setEditOrg(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>تعديل المنظمة</DialogTitle></DialogHeader><OrgForm org={editOrg} /></DialogContent>
        </Dialog>
      </div>
    )
  }

  // ─── PROJECTS ─────────────────────────────────────────
  const PROJS = () => {
    const [search, setSearch] = useState('')
    const [statusF, setStatusF] = useState('all')
    const [sectorF, setSectorF] = useState('all')
    const [showAdd, setShowAdd] = useState(false)
    const [editProj, setEditProj] = useState<Project | null>(null)
    const filtered = projects.filter(p => (!search || p.title.includes(search) || p.titleEn.toLowerCase().includes(search.toLowerCase())) && (statusF === 'all' || p.status === statusF) && (sectorF === 'all' || p.sector === sectorF))

    const doSave = async (e: React.FormEvent<HTMLFormElement>, isEdit: boolean) => {
      e.preventDefault()
      const fd = new FormData(e.currentTarget)
      const data: Record<string, unknown> = { title: fd.get('title'), titleEn: fd.get('titleEn'), description: fd.get('description'), organizationId: fd.get('organizationId'), sector: fd.get('sector'), status: fd.get('status'), startDate: fd.get('startDate'), endDate: fd.get('endDate') || null, budget: parseFloat(fd.get('budget') as string) || 0, spentBudget: isEdit ? editProj?.spentBudget : 0, beneficiaries: parseInt(fd.get('beneficiaries') as string) || 0, governorate: fd.get('governorate'), progress: isEdit ? editProj?.progress : 0 }
      const res = isEdit ? await fetch('/api/projects', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editProj?.id, ...data }) }) : await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      if (res.ok) { toast.success(isEdit ? 'تم تعديل المشروع' : 'تم إضافة المشروع'); logActivity(isEdit ? 'تعديل' : 'إنشاء', 'مشروع', editProj?.id, data.title as string); setShowAdd(false); setEditProj(null); fetchAllData() } else toast.error('فشل في العملية')
    }

    const ProjForm = ({ proj }: { proj?: Project | null }) => (
      <form onSubmit={e => doSave(e, !!proj)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><label className="text-sm font-medium mb-1 block">العنوان</label><Input name="title" defaultValue={proj?.title} required /></div>
        <div><label className="text-sm font-medium mb-1 block">العنوان (إنجليزي)</label><Input name="titleEn" defaultValue={proj?.titleEn} required /></div>
        <div className="md:col-span-2"><label className="text-sm font-medium mb-1 block">الوصف</label><Textarea name="description" defaultValue={proj?.description} rows={2} /></div>
        <div><label className="text-sm font-medium mb-1 block">المنظمة</label><Select name="organizationId" defaultValue={proj?.organizationId}><SelectTrigger><SelectValue placeholder="اختر" /></SelectTrigger><SelectContent>{organizations.map(o => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}</SelectContent></Select></div>
        <div><label className="text-sm font-medium mb-1 block">القطاع</label><Select name="sector" defaultValue={proj?.sector || 'الإغاثة'}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.keys(SECTOR_COLORS).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
        <div><label className="text-sm font-medium mb-1 block">الحالة</label><Select name="status" defaultValue={proj?.status || 'مخطط'}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['قيد التنفيذ', 'مكتمل', 'متوقف', 'مخطط'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
        <div><label className="text-sm font-medium mb-1 block">المحافظة</label><Input name="governorate" defaultValue={proj?.governorate} required /></div>
        <div><label className="text-sm font-medium mb-1 block">تاريخ البدء</label><Input name="startDate" type="date" defaultValue={proj?.startDate} required /></div>
        <div><label className="text-sm font-medium mb-1 block">تاريخ الانتهاء</label><Input name="endDate" type="date" defaultValue={proj?.endDate || ''} /></div>
        <div><label className="text-sm font-medium mb-1 block">الميزانية ($)</label><Input name="budget" type="number" defaultValue={proj?.budget || 0} required /></div>
        <div><label className="text-sm font-medium mb-1 block">المستفيدون</label><Input name="beneficiaries" type="number" defaultValue={proj?.beneficiaries || 0} /></div>
        <div className="md:col-span-2"><Button type="submit" className="w-full">{proj ? 'حفظ التعديلات' : 'إضافة المشروع'}</Button></div>
      </form>
    )

    return (
      <div className="space-y-6">
        <Card className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="flex-1 relative w-full md:w-auto"><Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="ابحث عن مشروع..." value={search} onChange={e => setSearch(e.target.value)} className="pr-10" /></div>
            <div className="flex gap-3 flex-wrap">
              <Select value={statusF} onValueChange={setStatusF}><SelectTrigger className="w-36"><SelectValue placeholder="الحالة" /></SelectTrigger><SelectContent><SelectItem value="all">كل الحالات</SelectItem>{['قيد التنفيذ', 'مكتمل', 'متوقف', 'مخطط'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
              <Select value={sectorF} onValueChange={setSectorF}><SelectTrigger className="w-36"><SelectValue placeholder="القطاع" /></SelectTrigger><SelectContent><SelectItem value="all">كل القطاعات</SelectItem>{Object.keys(SECTOR_COLORS).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
              <Button variant="outline" size="sm" className="gap-1" onClick={() => exportToCSV(filtered.map(p => ({ ...p, orgName: p.organization?.name || '' })), 'المشاريع', [{ key: 'title', label: 'العنوان' }, { key: 'titleEn', label: 'العنوان الإنجليزي' }, { key: 'orgName', label: 'المنظمة' }, { key: 'sector', label: 'القطاع' }, { key: 'status', label: 'الحالة' }, { key: 'governorate', label: 'المحافظة' }, { key: 'budget', label: 'الميزانية' }, { key: 'spentBudget', label: 'المصروف' }, { key: 'beneficiaries', label: 'المستفيدون' }, { key: 'progress', label: 'نسبة التقدم' }, { key: 'startDate', label: 'تاريخ البدء' }])}><FileSpreadsheet className="w-3.5 h-3.5" /> تصدير CSV</Button>
              {canEdit && <Dialog open={showAdd} onOpenChange={setShowAdd}><DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> إضافة مشروع</Button></DialogTrigger><DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>إضافة مشروع جديد</DialogTitle></DialogHeader><ProjForm /></DialogContent></Dialog>}
            </div>
          </div>
        </Card>
        <div className="space-y-4">
          {filtered.map(p => (
            <Card key={p.id} className="p-6 hover:shadow-md transition-shadow">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="p-3 rounded-xl text-white" style={{ backgroundColor: SECTOR_COLORS[p.sector] }}>{SECTOR_ICONS[p.sector] || <FolderKanban className="w-5 h-5" />}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap"><h3 className="font-bold text-sm">{p.title}</h3><Badge variant="outline">{p.sector}</Badge><Badge className={STATUS_COLORS[p.status]}>{p.status}</Badge></div>
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-1">{p.description}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{p.organization?.name}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{p.governorate}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{p.startDate}</span>
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{fmt(p.beneficiaries)} مستفيد</span>
                  </div>
                </div>
                <div className="flex items-center gap-6 lg:min-w-[280px]">
                  <div className="flex-1 lg:w-full">
                    <div className="flex justify-between text-xs mb-1"><span>التقدم</span><span className="font-bold">{p.progress}%</span></div>
                    <Progress value={p.progress} className="h-2" />
                    <div className="flex justify-between text-xs text-muted-foreground mt-2"><span>{fmtC(p.spentBudget)} مصروف</span><span>{fmtC(p.budget)}</span></div>
                  </div>
                  <div className="flex gap-1">
                    {canEdit && <Button variant="ghost" size="icon" onClick={() => setEditProj(p)}><Edit className="w-4 h-4" /></Button>}
                    {canDelete && <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(`/api/projects?id=${p.id}`, p.title, 'مشروع', p.id)}><Trash2 className="w-4 h-4" /></Button>}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
        <Dialog open={!!editProj} onOpenChange={() => setEditProj(null)}><DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>تعديل المشروع</DialogTitle></DialogHeader><ProjForm proj={editProj} /></DialogContent></Dialog>
      </div>
    )
  }

  // ─── EMPLOYEES ────────────────────────────────────────
  const EMPS = () => {
    const [search, setSearch] = useState('')
    const [showAdd, setShowAdd] = useState(false)
    const [editEmp, setEditEmp] = useState<Employee | null>(null)
    const filtered = employees.filter(e => !search || e.name.includes(search) || e.nameEn.toLowerCase().includes(search.toLowerCase()) || e.position.includes(search))

    const doSave = async (e: React.FormEvent<HTMLFormElement>, isEdit: boolean) => {
      e.preventDefault(); const fd = new FormData(e.currentTarget)
      const data: Record<string, unknown> = { name: fd.get('name'), nameEn: fd.get('nameEn'), position: fd.get('position'), organizationId: fd.get('organizationId'), email: fd.get('email'), phone: fd.get('phone'), nationality: fd.get('nationality'), gender: fd.get('gender'), startDate: fd.get('startDate'), contractType: fd.get('contractType'), status: 'نشط' }
      const res = isEdit ? await fetch('/api/employees', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editEmp?.id, ...data }) }) : await fetch('/api/employees', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      if (res.ok) { toast.success(isEdit ? 'تم تعديل الموظف' : 'تم إضافة الموظف'); logActivity(isEdit ? 'تعديل' : 'إنشاء', 'موظف', editEmp?.id, data.name as string); setShowAdd(false); setEditEmp(null); fetchAllData() } else toast.error('فشل في العملية')
    }

    const EmpForm = ({ emp }: { emp?: Employee | null }) => (
      <form onSubmit={e => doSave(e, !!emp)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><label className="text-sm font-medium mb-1 block">الاسم (عربي)</label><Input name="name" defaultValue={emp?.name} required /></div>
        <div><label className="text-sm font-medium mb-1 block">الاسم (إنجليزي)</label><Input name="nameEn" defaultValue={emp?.nameEn} required /></div>
        <div><label className="text-sm font-medium mb-1 block">المنصب</label><Input name="position" defaultValue={emp?.position} required /></div>
        <div><label className="text-sm font-medium mb-1 block">المنظمة</label><Select name="organizationId" defaultValue={emp?.organizationId}><SelectTrigger><SelectValue placeholder="اختر" /></SelectTrigger><SelectContent>{organizations.map(o => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}</SelectContent></Select></div>
        <div><label className="text-sm font-medium mb-1 block">البريد</label><Input name="email" type="email" defaultValue={emp?.email} required /></div>
        <div><label className="text-sm font-medium mb-1 block">الهاتف</label><Input name="phone" defaultValue={emp?.phone} required /></div>
        <div><label className="text-sm font-medium mb-1 block">الجنسية</label><Input name="nationality" defaultValue={emp?.nationality} required /></div>
        <div><label className="text-sm font-medium mb-1 block">الجنس</label><Select name="gender" defaultValue={emp?.gender || 'ذكر'}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ذكر">ذكر</SelectItem><SelectItem value="أنثى">أنثى</SelectItem></SelectContent></Select></div>
        <div><label className="text-sm font-medium mb-1 block">نوع العقد</label><Select name="contractType" defaultValue={emp?.contractType || 'دائم'}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['دائم', 'مؤقت', 'استشاري'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
        <div><label className="text-sm font-medium mb-1 block">تاريخ البدء</label><Input name="startDate" type="date" defaultValue={emp?.startDate} required /></div>
        <div className="md:col-span-2"><Button type="submit" className="w-full">{emp ? 'حفظ التعديلات' : 'إضافة الموظف'}</Button></div>
      </form>
    )

    return (
      <div className="space-y-6">
        <Card className="p-4"><div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          <div className="flex-1 relative w-full md:w-auto"><Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="ابحث عن موظف..." value={search} onChange={e => setSearch(e.target.value)} className="pr-10" /></div>
          <div className="flex gap-3 flex-wrap">
            <Button variant="outline" size="sm" className="gap-1" onClick={() => exportToCSV(filtered.map(e => ({ ...e, orgName: e.organization?.name || '' })), 'الموظفون', [{ key: 'name', label: 'الاسم' }, { key: 'nameEn', label: 'الاسم الإنجليزي' }, { key: 'position', label: 'المنصب' }, { key: 'orgName', label: 'المنظمة' }, { key: 'email', label: 'البريد' }, { key: 'phone', label: 'الهاتف' }, { key: 'nationality', label: 'الجنسية' }, { key: 'gender', label: 'الجنس' }, { key: 'contractType', label: 'نوع العقد' }, { key: 'startDate', label: 'تاريخ البدء' }])}><FileSpreadsheet className="w-3.5 h-3.5" /> تصدير CSV</Button>
            {canEdit && <Dialog open={showAdd} onOpenChange={setShowAdd}><DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> إضافة موظف</Button></DialogTrigger><DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>إضافة موظف جديد</DialogTitle></DialogHeader><EmpForm /></DialogContent></Dialog>}
          </div>
        </div></Card>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(emp => (
            <Card key={emp.id} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <Avatar className="w-12 h-12"><AvatarFallback className="text-sm font-bold bg-primary/10 text-primary">{emp.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
                <div className="flex-1 min-w-0"><h3 className="font-bold text-sm">{emp.name}</h3><p className="text-xs text-muted-foreground">{emp.nameEn}</p><p className="text-xs text-primary font-medium mt-1">{emp.position}</p></div>
                <div className="flex gap-1 shrink-0">
                  {canEdit && <Button variant="ghost" size="icon" onClick={() => setEditEmp(emp)}><Edit className="w-4 h-4" /></Button>}
                  {canDelete && <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(`/api/employees?id=${emp.id}`, emp.name, 'موظف', emp.id)}><Trash2 className="w-4 h-4" /></Button>}
                </div>
              </div>
              <Separator className="my-3" />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-muted-foreground"><Building2 className="w-3 h-3" />{emp.organization?.name}</div>
                <div className="flex items-center gap-1.5 text-muted-foreground"><MapPin className="w-3 h-3" />{emp.nationality}</div>
                <div className="flex items-center gap-1.5 text-muted-foreground"><Briefcase className="w-3 h-3" />{emp.contractType}</div>
                <div className="flex items-center gap-1.5 text-muted-foreground"><Calendar className="w-3 h-3" />{emp.startDate}</div>
              </div>
              <div className="flex items-center gap-2 mt-3"><Badge variant="outline">{emp.gender}</Badge><Badge className={STATUS_COLORS[emp.status]}>{emp.status}</Badge></div>
            </Card>
          ))}
        </div>
        <Dialog open={!!editEmp} onOpenChange={() => setEditEmp(null)}><DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>تعديل الموظف</DialogTitle></DialogHeader><EmpForm emp={editEmp} /></DialogContent></Dialog>
      </div>
    )
  }

  // ─── REPORTS ──────────────────────────────────────────
  const REPS = () => {
    const [typeF, setTypeF] = useState('all')
    const [showAdd, setShowAdd] = useState(false)
    const [editRep, setEditRep] = useState<Report | null>(null)
    const filtered = reports.filter(r => typeF === 'all' || r.type === typeF)

    const handleSave = async (e: React.FormEvent<HTMLFormElement>, isEdit: boolean) => {
      e.preventDefault(); const fd = new FormData(e.currentTarget)
      const data = { title: fd.get('title') as string, description: fd.get('description') as string, organizationId: fd.get('organizationId') as string, type: fd.get('type') as string, status: fd.get('status') as string, date: fd.get('date') as string || new Date().toISOString().split('T')[0] }
      const res = isEdit ? await fetch('/api/reports', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editRep?.id, ...data }) }) : await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, status: 'معلق' }) })
      if (res.ok) { toast.success(isEdit ? 'تم تعديل التقرير' : 'تم إضافة التقرير'); logActivity(isEdit ? 'تعديل' : 'إنشاء', 'تقرير', editRep?.id, data.title); setShowAdd(false); setEditRep(null); fetchAllData() } else toast.error('فشل في العملية')
    }

    const RepForm = ({ rep }: { rep?: Report | null }) => (
      <form onSubmit={e => handleSave(e, !!rep)} className="space-y-4">
        <div><label className="text-sm font-medium mb-1 block">العنوان</label><Input name="title" defaultValue={rep?.title} required /></div>
        <div><label className="text-sm font-medium mb-1 block">الوصف</label><Textarea name="description" defaultValue={rep?.description} rows={3} /></div>
        <div><label className="text-sm font-medium mb-1 block">المنظمة</label><Select name="organizationId" defaultValue={rep?.organizationId} required><SelectTrigger><SelectValue placeholder="اختر" /></SelectTrigger><SelectContent>{organizations.map(o => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}</SelectContent></Select></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm font-medium mb-1 block">النوع</label><Select name="type" defaultValue={rep?.type || 'شهري'}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['شهري', 'ربع سنوي', 'سنوي', 'خاص'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
          {rep && <div><label className="text-sm font-medium mb-1 block">الحالة</label><Select name="status" defaultValue={rep?.status}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['معلق', 'معتمد', 'منشور'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>}
        </div>
        <div><label className="text-sm font-medium mb-1 block">التاريخ</label><Input name="date" type="date" defaultValue={rep?.date || new Date().toISOString().split('T')[0]} /></div>
        <Button type="submit" className="w-full">{rep ? 'حفظ التعديلات' : 'إضافة التقرير'}</Button>
      </form>
    )

    return (
      <div className="space-y-6">
        <Card className="p-4"><div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          <div className="flex-1"><Select value={typeF} onValueChange={setTypeF}><SelectTrigger className="w-48"><SelectValue placeholder="نوع التقرير" /></SelectTrigger><SelectContent><SelectItem value="all">كل الأنواع</SelectItem>{['شهري', 'ربع سنوي', 'سنوي', 'خاص'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
          <div className="flex gap-3 flex-wrap">
            <Button variant="outline" size="sm" className="gap-1" onClick={() => exportToCSV(filtered.map(r => ({ ...r, orgName: r.organization?.name || '' })), 'التقارير', [{ key: 'title', label: 'العنوان' }, { key: 'type', label: 'النوع' }, { key: 'orgName', label: 'المنظمة' }, { key: 'status', label: 'الحالة' }, { key: 'date', label: 'التاريخ' }])}><FileSpreadsheet className="w-3.5 h-3.5" /> تصدير CSV</Button>
            {canEdit && <Dialog open={showAdd} onOpenChange={setShowAdd}><DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> إضافة تقرير</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>إضافة تقرير جديد</DialogTitle></DialogHeader><RepForm /></DialogContent></Dialog>}
          </div>
        </div></Card>
        <div className="space-y-3">
          {filtered.map(r => (
            <Card key={r.id} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"><FileText className="w-5 h-5" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap"><h3 className="font-bold text-sm">{r.title}</h3><Badge variant="outline">{r.type}</Badge><Badge className={STATUS_COLORS[r.status]}>{r.status}</Badge></div>
                  <p className="text-xs text-muted-foreground mb-1">{r.description}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{r.organization?.name}</span><span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{r.date}</span></div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => exportToCSV([{ title: r.title, description: r.description, type: r.type, status: r.status, organization: r.organization?.name || '', date: r.date }], `تقرير_${r.title}`, [{ key: 'title', label: 'العنوان' }, { key: 'description', label: 'الوصف' }, { key: 'type', label: 'النوع' }, { key: 'status', label: 'الحالة' }, { key: 'organization', label: 'المنظمة' }, { key: 'date', label: 'التاريخ' }])}><Download className="w-4 h-4" /></Button>
                  {canEdit && <Button variant="ghost" size="icon" onClick={() => setEditRep(r)}><Edit className="w-4 h-4" /></Button>}
                  {canDelete && <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(`/api/reports?id=${r.id}`, r.title, 'تقرير', r.id)}><Trash2 className="w-4 h-4" /></Button>}
                </div>
              </div>
            </Card>
          ))}
        </div>
        <Dialog open={!!editRep} onOpenChange={() => setEditRep(null)}><DialogContent><DialogHeader><DialogTitle>تعديل التقرير</DialogTitle></DialogHeader><RepForm rep={editRep} /></DialogContent></Dialog>
      </div>
    )
  }

  // ─── DONATIONS ────────────────────────────────────────
  const DONS = () => {
    const [showAdd, setShowAdd] = useState(false)
    const [editDon, setEditDon] = useState<Donation | null>(null)
    const total = donations.reduce((s, d) => s + d.amount, 0)

    const handleSave = async (e: React.FormEvent<HTMLFormElement>, isEdit: boolean) => {
      e.preventDefault(); const fd = new FormData(e.currentTarget)
      const data = { donorName: fd.get('donorName') as string, donorCountry: fd.get('donorCountry') as string, organizationId: fd.get('organizationId') as string, amount: parseFloat(fd.get('amount') as string) || 0, currency: fd.get('currency') as string, purpose: fd.get('purpose') as string, date: fd.get('date') as string || new Date().toISOString().split('T')[0], status: fd.get('status') as string }
      const res = isEdit ? await fetch('/api/donations', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editDon?.id, ...data }) }) : await fetch('/api/donations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, status: 'مستلم' }) })
      if (res.ok) { toast.success(isEdit ? 'تم تعديل التبرع' : 'تم إضافة التبرع'); logActivity(isEdit ? 'تعديل' : 'إنشاء', 'تبرع', editDon?.id, `${data.donorName}: ${fmtC(data.amount)}`); setShowAdd(false); setEditDon(null); fetchAllData() } else toast.error('فشل في العملية')
    }

    const DonForm = ({ don }: { don?: Donation | null }) => (
      <form onSubmit={e => handleSave(e, !!don)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><label className="text-sm font-medium mb-1 block">المانح</label><Input name="donorName" defaultValue={don?.donorName} required /></div>
        <div><label className="text-sm font-medium mb-1 block">البلد</label><Input name="donorCountry" defaultValue={don?.donorCountry} required /></div>
        <div><label className="text-sm font-medium mb-1 block">المنظمة</label><Select name="organizationId" defaultValue={don?.organizationId} required><SelectTrigger><SelectValue placeholder="اختر" /></SelectTrigger><SelectContent>{organizations.map(o => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}</SelectContent></Select></div>
        <div><label className="text-sm font-medium mb-1 block">المبلغ</label><Input name="amount" type="number" defaultValue={don?.amount} required /></div>
        <div><label className="text-sm font-medium mb-1 block">العملة</label><Select name="currency" defaultValue={don?.currency || 'USD'}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['USD', 'EUR', 'GBP', 'SAR', 'KWD', 'QAR', 'CAD', 'SEK', 'JPY'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
        <div><label className="text-sm font-medium mb-1 block">التاريخ</label><Input name="date" type="date" defaultValue={don?.date || new Date().toISOString().split('T')[0]} /></div>
        {don && <div><label className="text-sm font-medium mb-1 block">الحالة</label><Select name="status" defaultValue={don?.status}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['مستلم', 'قيد المعالجة', 'مرفوض'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>}
        <div className="md:col-span-2"><label className="text-sm font-medium mb-1 block">الغرض</label><Textarea name="purpose" defaultValue={don?.purpose} rows={2} /></div>
        <div className="md:col-span-2"><Button type="submit" className="w-full">{don ? 'حفظ التعديلات' : 'إضافة التبرع'}</Button></div>
      </form>
    )

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[{ label: 'إجمالي التبرعات', val: fmtC(total), icon: <DollarSign className="w-6 h-6" />, cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' }, { label: 'عدد الدول المانحة', val: String(new Set(donations.map(d => d.donorCountry)).size), icon: <Globe className="w-6 h-6" />, cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' }, { label: 'متوسط التبرع', val: fmtC(donations.length > 0 ? total / donations.length : 0), icon: <TrendingUp className="w-6 h-6" />, cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' }].map((s, i) => (
            <Card key={i} className="p-6"><div className="flex items-center gap-3"><div className={`p-3 rounded-xl ${s.cls}`}>{s.icon}</div><div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-xl font-bold">{s.val}</p></div></div></Card>
          ))}
        </div>
        <Card className="p-4"><div className="flex justify-end">
          <div className="flex gap-3">
            <Button variant="outline" size="sm" className="gap-1" onClick={() => exportToCSV(donations.map(d => ({ ...d, orgName: d.organization?.name || '' })), 'التبرعات', [{ key: 'donorName', label: 'المانح' }, { key: 'donorCountry', label: 'البلد' }, { key: 'orgName', label: 'المنظمة' }, { key: 'amount', label: 'المبلغ' }, { key: 'currency', label: 'العملة' }, { key: 'purpose', label: 'الغرض' }, { key: 'date', label: 'التاريخ' }, { key: 'status', label: 'الحالة' }])}><FileSpreadsheet className="w-3.5 h-3.5" /> تصدير CSV</Button>
            {canEdit && <Dialog open={showAdd} onOpenChange={setShowAdd}><DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> إضافة تبرع</Button></DialogTrigger><DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>إضافة تبرع جديد</DialogTitle></DialogHeader><DonForm /></DialogContent></Dialog>}
          </div>
        </div></Card>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/50">
              <th className="text-right p-4 font-medium text-muted-foreground">المانح</th><th className="text-right p-4 font-medium text-muted-foreground">البلد</th><th className="text-right p-4 font-medium text-muted-foreground">المنظمة</th><th className="text-right p-4 font-medium text-muted-foreground">المبلغ</th><th className="text-right p-4 font-medium text-muted-foreground">الغرض</th><th className="text-right p-4 font-medium text-muted-foreground">التاريخ</th><th className="text-right p-4 font-medium text-muted-foreground">الحالة</th><th className="text-right p-4 font-medium text-muted-foreground"></th>
            </tr></thead>
            <tbody>{donations.map(d => (
              <tr key={d.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="p-4 font-medium">{d.donorName}</td><td className="p-4 text-muted-foreground">{d.donorCountry}</td><td className="p-4 text-muted-foreground">{d.organization?.name}</td><td className="p-4 font-bold text-emerald-600">{fmtC(d.amount)}</td><td className="p-4 text-muted-foreground max-w-[200px] truncate">{d.purpose}</td><td className="p-4 text-muted-foreground">{d.date}</td><td className="p-4"><Badge className={STATUS_COLORS[d.status]}>{d.status}</Badge></td>
                <td className="p-4"><div className="flex gap-1">{canEdit && <Button variant="ghost" size="icon" onClick={() => setEditDon(d)}><Edit className="w-4 h-4" /></Button>}{canDelete && <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(`/api/donations?id=${d.id}`, d.donorName, 'تبرع', d.id)}><Trash2 className="w-4 h-4" /></Button>}</div></td>
            </tr>
          ))}</tbody>
          </table></div>
        </Card>
        <Dialog open={!!editDon} onOpenChange={() => setEditDon(null)}><DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>تعديل التبرع</DialogTitle></DialogHeader><DonForm don={editDon} /></DialogContent></Dialog>
      </div>
    )
  }

  // ─── MAP ──────────────────────────────────────────────
  const MAP_VIEW = () => {
    const regionStats = governorates.reduce((acc, g) => { if (!acc[g.region]) acc[g.region] = { projects: 0, organizations: 0, population: 0 }; acc[g.region].projects += g.projects; acc[g.region].organizations += g.organizations; acc[g.region].population += g.population; return acc }, {} as Record<string, { projects: number; organizations: number; population: number }>)
    const regionColors: Record<string, string> = { 'شمال': '#059669', 'جنوب': '#0891b2', 'شرق': '#d97706', 'غرب': '#7c3aed', 'وسط': '#dc2626' }
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(regionStats).map(([region, stats]) => (
            <Card key={region} className="p-4 border-t-4" style={{ borderTopColor: regionColors[region] }}>
              <h3 className="font-bold text-base mb-2">{region} سوريا</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-muted-foreground">المشاريع</span><span className="font-bold">{stats.projects}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">المنظمات</span><span className="font-bold">{stats.organizations}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">السكان</span><span className="font-bold">{fmt(stats.population)}</span></div>
              </div>
            </Card>
          ))}
        </div>
        <Card className="overflow-hidden">
          <CardHeader className="p-6 pb-0"><CardTitle>تفاصيل المحافظات</CardTitle><CardDescription>المحافظات السورية وعدد المشاريع والمنظمات</CardDescription></CardHeader>
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/50"><th className="text-right p-4 font-medium text-muted-foreground">المحافظة</th><th className="text-right p-4 font-medium text-muted-foreground">المنطقة</th><th className="text-right p-4 font-medium text-muted-foreground">العاصمة</th><th className="text-right p-4 font-medium text-muted-foreground">السكان</th><th className="text-right p-4 font-medium text-muted-foreground">المشاريع</th><th className="text-right p-4 font-medium text-muted-foreground">المنظمات</th><th className="text-right p-4 font-medium text-muted-foreground">النشاط</th></tr></thead>
            <tbody>{governorates.map(g => (
              <tr key={g.id} className="border-b border-border/50 hover:bg-muted/30">
                <td className="p-4 font-medium">{g.name}</td><td className="p-4"><Badge variant="outline" style={{ borderColor: regionColors[g.region], color: regionColors[g.region] }}>{g.region}</Badge></td><td className="p-4 text-muted-foreground">{g.capital}</td><td className="p-4 text-muted-foreground">{fmt(g.population)}</td><td className="p-4 font-bold text-primary">{g.projects}</td><td className="p-4 font-bold text-amber-600">{g.organizations}</td>
                <td className="p-4"><div className="w-full max-w-[100px]"><Progress value={Math.min((g.projects / 70) * 100, 100)} className="h-2" /></div></td>
              </tr>
            ))}</tbody>
          </table></div>
        </Card>
        <Card className="p-6">
          <CardHeader className="p-0 pb-4"><CardTitle className="text-base">التوزيع الجغرافي</CardTitle></CardHeader>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={governorates.map(g => ({ name: g.name, مشاريع: g.projects, منظمات: g.organizations }))} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} angle={-30} textAnchor="end" height={80} /><YAxis stroke="var(--muted-foreground)" fontSize={12} /><RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} /><Legend /><Bar dataKey="مشاريع" fill="#059669" radius={[4, 4, 0, 0]} /><Bar dataKey="منظمات" fill="#0891b2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    )
  }

  // ─── ACTIVITY LOGS ────────────────────────────────────
  const LOGS = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'إجمالي العمليات', val: activityLogs.length, icon: <Activity className="w-5 h-5" />, c: 'bg-primary/10 text-primary' },
          { label: 'عمليات اليوم', val: activityLogs.filter(l => new Date(l.createdAt).toDateString() === new Date().toDateString()).length, icon: <Calendar className="w-5 h-5" />, c: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
          { label: 'المستخدمون النشطون', val: new Set(activityLogs.map(l => l.userName)).size, icon: <Users className="w-5 h-5" />, c: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
        ].map((s, i) => (
          <Card key={i} className="p-5"><div className="flex items-center gap-3"><div className={`p-3 rounded-xl ${s.c}`}>{s.icon}</div><div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-xl font-bold">{s.val}</p></div></div></Card>
        ))}
      </div>
      <Card className="p-4">
        <div className="flex justify-end">
          <Button variant="outline" size="sm" className="gap-1" onClick={() => exportToCSV(activityLogs.map(l => ({ action: l.action, entity: l.entity, userName: l.userName, details: l.details || '', date: new Date(l.createdAt).toLocaleString('ar-SY') })), 'سجل_النشاطات', [{ key: 'action', label: 'الإجراء' }, { key: 'entity', label: 'الكيان' }, { key: 'userName', label: 'المستخدم' }, { key: 'details', label: 'التفاصيل' }, { key: 'date', label: 'التاريخ' }])}><FileSpreadsheet className="w-3.5 h-3.5" /> تصدير CSV</Button>
        </div>
      </Card>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-muted/50"><th className="text-right p-4 font-medium text-muted-foreground">الإجراء</th><th className="text-right p-4 font-medium text-muted-foreground">الكيان</th><th className="text-right p-4 font-medium text-muted-foreground">المستخدم</th><th className="text-right p-4 font-medium text-muted-foreground">التفاصيل</th><th className="text-right p-4 font-medium text-muted-foreground">التاريخ</th></tr></thead>
          <tbody>{activityLogs.map(l => (
            <tr key={l.id} className="border-b border-border/50 hover:bg-muted/30">
              <td className="p-4"><div className="flex items-center gap-2">{ACTION_ICONS[l.action] || <Activity className="w-3.5 h-3.5 text-muted-foreground" />}<span className="font-medium">{l.action}</span></div></td>
              <td className="p-4"><Badge variant="outline">{l.entity}</Badge></td><td className="p-4 text-muted-foreground">{l.userName}</td><td className="p-4 text-muted-foreground max-w-[300px] truncate">{l.details || '—'}</td><td className="p-4 text-muted-foreground text-xs">{new Date(l.createdAt).toLocaleString('ar-SY')}</td>
            </tr>
          ))}</tbody>
        </table></div>
      </Card>
    </div>
  )

  // ─── USER MANAGEMENT ──────────────────────────────────
  const USERS_VIEW = () => {
    const [showAdd, setShowAdd] = useState(false)
    const [editUser, setEditUser] = useState<SystemUser | null>(null)

    const handleAddUser = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      const fd = new FormData(e.currentTarget)
      const data = { name: fd.get('name') as string, email: fd.get('email') as string, password: fd.get('password') as string, role: fd.get('role') as string }
      const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      const result = await res.json()
      if (res.ok) { toast.success('تم إنشاء المستخدم بنجاح'); logActivity('إنشاء', 'مستخدم', result.user?.id, data.name); setShowAdd(false); fetchAllData() }
      else toast.error(result.error || 'فشل في إنشاء المستخدم')
    }

    const handleEditUser = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      const fd = new FormData(e.currentTarget)
      const data: Record<string, unknown> = { id: editUser?.id, name: fd.get('name'), email: fd.get('email'), role: fd.get('role') }
      const newPass = fd.get('password') as string
      if (newPass) data.password = newPass
      const res = await fetch('/api/users', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      const result = await res.json()
      if (res.ok) { toast.success('تم تحديث المستخدم'); logActivity('تعديل', 'مستخدم', editUser?.id, data.name as string); setEditUser(null); fetchAllData() }
      else toast.error(result.error || 'فشل في التحديث')
    }

    const handleToggleActive = async (u: SystemUser) => {
      const res = await fetch('/api/users', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id, isActive: !u.isActive }) })
      if (res.ok) { toast.success(u.isActive ? 'تم تعطيل الحساب' : 'تم تفعيل الحساب'); logActivity('تعديل', 'مستخدم', u.id, `${u.isActive ? 'تعطيل' : 'تفعيل'} حساب: ${u.name}`); fetchAllData() }
      else toast.error('فشل في العملية')
    }

    const rolePermissions: Record<string, string[]> = {
      'مسؤول': ['عرض البيانات', 'إنشاء سجلات', 'تعديل سجلات', 'حذف سجلات', 'إدارة المستخدمين', 'تصدير البيانات', 'الإعدادات'],
      'محرر': ['عرض البيانات', 'إنشاء سجلات', 'تعديل سجلات', 'تصدير البيانات'],
      'مشاهد': ['عرض البيانات فقط'],
    }

    return (
      <div className="space-y-6">
        {/* Permissions Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(rolePermissions).map(([role, perms], i) => (
            <Card key={role} className="p-5 border-t-4" style={{ borderTopColor: role === 'مسؤول' ? '#dc2626' : role === 'محرر' ? '#2563eb' : '#6b7280' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-3 h-3 rounded-full ${ROLE_DOT[role]}`} />
                <h3 className="font-bold text-sm">{ROLE_LABELS[role]}</h3>
                <Badge className={ROLE_COLORS[role]}>{role}</Badge>
              </div>
              <div className="space-y-1.5">
                {perms.map((p, j) => (
                  <div key={j} className="flex items-center gap-2 text-xs text-muted-foreground"><CheckCircle className="w-3 h-3 text-emerald-500" />{p}</div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-4">
          <div className="flex justify-between items-center">
            <div><h3 className="font-bold">قائمة المستخدمين ({allUsers.length})</h3><p className="text-xs text-muted-foreground">إدارة حسابات المستخدمين والصلاحيات</p></div>
            <Dialog open={showAdd} onOpenChange={setShowAdd}>
              <DialogTrigger asChild><Button className="gap-2"><UserPlus className="w-4 h-4" /> إضافة مستخدم</Button></DialogTrigger>
              <DialogContent><DialogHeader><DialogTitle>إضافة مستخدم جديد</DialogTitle></DialogHeader>
                <form onSubmit={handleAddUser} className="space-y-4">
                  <div><label className="text-sm font-medium mb-1 block">الاسم الكامل</label><Input name="name" required /></div>
                  <div><label className="text-sm font-medium mb-1 block">البريد الإلكتروني</label><Input name="email" type="email" required /></div>
                  <div><label className="text-sm font-medium mb-1 block">كلمة المرور</label><div className="relative"><Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input name="password" type="password" className="pr-10" required minLength={6} /></div></div>
                  <div><label className="text-sm font-medium mb-1 block">الدور / الصلاحية</label><Select name="role" defaultValue="مشاهد"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(ROLE_LABELS).map(([k, v]) => <SelectItem key={k} value={k}><div className="flex items-center gap-2"><div className={`w-2 h-2 rounded-full ${ROLE_DOT[k]}`} />{v}</div></SelectItem>)}</SelectContent></Select></div>
                  <Button type="submit" className="w-full">إنشاء المستخدم</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {allUsers.map(u => (
            <Card key={u.id} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <Avatar className="w-12 h-12">
                  <AvatarFallback className={`text-sm font-bold ${u.isActive ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>{u.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-sm truncate">{u.name}</h3>
                    {!u.isActive && <Badge variant="outline" className="text-red-500 border-red-300 dark:border-red-800">معطل</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className={ROLE_COLORS[u.role]}>{u.role}</Badge>
                    {u.lastLogin && <span className="text-[10px] text-muted-foreground">آخر دخول: {new Date(u.lastLogin).toLocaleDateString('ar-SY')}</span>}
                  </div>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  {u.id !== user.id && (
                    <>
                      <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditUser(u)}><Edit className="w-3.5 h-3.5" /></Button></TooltipTrigger><TooltipContent>تعديل</TooltipContent></Tooltip>
                      <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleToggleActive(u)}>{u.isActive ? <Ban className="w-3.5 h-3.5 text-red-500" /> : <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}</Button></TooltipTrigger><TooltipContent>{u.isActive ? 'تعطيل' : 'تفعيل'}</TooltipContent></Tooltip>
                      <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleDelete(`/api/users?id=${u.id}`, u.name, 'مستخدم', u.id)}><Trash2 className="w-3.5 h-3.5" /></Button></TooltipTrigger><TooltipContent>حذف</TooltipContent></Tooltip>
                    </>
                  )}
                  {u.id === user.id && <Badge variant="outline" className="text-[10px]">أنت</Badge>}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Edit User Dialog */}
        <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
          <DialogContent><DialogHeader><DialogTitle>تعديل المستخدم</DialogTitle></DialogHeader>
            <form onSubmit={handleEditUser} className="space-y-4">
              <div><label className="text-sm font-medium mb-1 block">الاسم</label><Input name="name" defaultValue={editUser?.name} required /></div>
              <div><label className="text-sm font-medium mb-1 block">البريد</label><Input name="email" type="email" defaultValue={editUser?.email} required /></div>
              <div><label className="text-sm font-medium mb-1 block">الدور</label><Select name="role" defaultValue={editUser?.role}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(ROLE_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select></div>
              <div><label className="text-sm font-medium mb-1 block">كلمة المرور الجديدة (اتركها فارغة للإبقاء)</label><div className="relative"><Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input name="password" type="password" className="pr-10" minLength={6} /></div></div>
              <Button type="submit" className="w-full">حفظ التعديلات</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // ─── SETTINGS ─────────────────────────────────────────
  const SETTINGS_VIEW = () => {
    const [profileName, setProfileName] = useState(user.name)
    const [saved, setSaved] = useState(false)

    const handleSaveProfile = async () => {
      if (!profileName.trim()) { toast.error('الاسم مطلوب'); return }
      setSaved(true)
      const res = await fetch('/api/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: profileName.trim() }) })
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
        toast.success('تم حفظ الإعدادات')
      } else toast.error('فشل في حفظ الإعدادات')
      setTimeout(() => setSaved(false), 2000)
    }

    return (
      <div className="space-y-6 max-w-3xl">
        {/* Profile Section */}
        <Card className="p-6">
          <CardHeader className="p-0 pb-6"><CardTitle className="flex items-center gap-2"><CircleUser className="w-5 h-5" />الملف الشخصي</CardTitle><CardDescription>معلومات حسابك الشخصي</CardDescription></CardHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/50">
              <Avatar className="w-16 h-16"><AvatarFallback className="text-xl font-bold bg-primary text-primary-foreground">{user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
              <div>
                <h3 className="font-bold text-lg">{user.name}</h3>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className={ROLE_COLORS[user.role]}>{user.role}</Badge>
                  <div className="flex items-center gap-1 text-xs text-emerald-600"><div className="w-2 h-2 rounded-full bg-emerald-500" />متصل</div>
                </div>
              </div>
            </div>
            <div><label className="text-sm font-medium mb-1.5 block">الاسم</label><Input value={profileName} onChange={e => setProfileName(e.target.value)} /></div>
            <div><label className="text-sm font-medium mb-1.5 block">البريد الإلكتروني</label><Input value={user.email} disabled className="opacity-60" /></div>
            <Button onClick={handleSaveProfile} className="gap-2" disabled={saved}>{saved ? <><CheckCircle className="w-4 h-4" /> تم الحفظ</> : <><Save className="w-4 h-4" /> حفظ التغييرات</>}</Button>
          </div>
        </Card>

        {/* Permissions Section */}
        <Card className="p-6">
          <CardHeader className="p-0 pb-6"><CardTitle className="flex items-center gap-2"><ShieldCheck className="w-5 h-5" />الصلاحيات الحالية</CardTitle><CardDescription>الصلاحيات الممنوحة لحسابك</CardDescription></CardHeader>
          <div className="space-y-3">
            {[
              { label: 'عرض البيانات والإحصائيات', allowed: true },
              { label: 'إنشاء سجلات جديدة (منظمات، مشاريع، موظفين...)', allowed: canEdit },
              { label: 'تعديل السجلات الموجودة', allowed: canEdit },
              { label: 'حذف السجلات', allowed: canDelete },
              { label: 'إدارة المستخدمين والصلاحيات', allowed: isAdmin },
              { label: 'تصدير البيانات (CSV)', allowed: true },
              { label: 'الوصول لإعدادات النظام', allowed: true },
            ].map((perm, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                <span className="text-sm">{perm.label}</span>
                {perm.allowed ? (
                  <div className="flex items-center gap-1.5 text-emerald-600 text-sm"><CheckCircle className="w-4 h-4" /><span className="text-xs font-medium">مفعل</span></div>
                ) : (
                  <div className="flex items-center gap-1.5 text-red-500 text-sm"><X className="w-4 h-4" /><span className="text-xs font-medium">معطل</span></div>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Appearance */}
        <Card className="p-6">
          <CardHeader className="p-0 pb-6"><CardTitle className="flex items-center gap-2"><Monitor className="w-5 h-5" />المظهر</CardTitle><CardDescription>تخصيص مظهر النظام</CardDescription></CardHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
              <div className="flex items-center gap-3">
                {darkMode ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-amber-500" />}
                <div><p className="text-sm font-medium">الوضع الداكن</p><p className="text-xs text-muted-foreground">{darkMode ? 'مفعّل حالياً' : 'معطّل حالياً'}</p></div>
              </div>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {darkMode ? 'تبديل للفاتح' : 'تبديل للداكن'}
              </Button>
            </div>
          </div>
        </Card>

        {/* System Info */}
        <Card className="p-6">
          <CardHeader className="p-0 pb-6"><CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5" />معلومات النظام</CardTitle></CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { l: 'الإصدار', v: '2.0.0' }, { l: 'إطار العمل', v: 'Next.js 16' }, { l: 'اللغة', v: 'TypeScript' },
              { l: 'قاعدة البيانات', v: 'SQLite + Prisma' }, { l: 'الواجهة', v: 'Tailwind CSS 4 + shadcn/ui' },
              { l: 'الرسوم البيانية', v: 'Recharts' }, { l: 'الحركات', v: 'Framer Motion' }, { l: 'المستخدمون', v: `${allUsers.length} حساب` },
              { l: 'المنظمات', v: `${organizations.length} منظمة` }, { l: 'المشاريع', v: `${projects.length} مشروع` },
            ].map((item, i) => (
              <div key={i} className="p-3 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">{item.l}</p><p className="text-sm font-medium">{item.v}</p></div>
            ))}
          </div>
        </Card>
      </div>
    )
  }

  // ─── GOVERNORATES ──────────────────────────────────
  const GOVS_VIEW = () => {
    const [search, setSearch] = useState('')
    const [regionF, setRegionF] = useState('all')
    const [selGov, setSelGov] = useState<Governorate | null>(null)
    const filtered = governorates.filter(g => (!search || g.name.includes(search) || g.nameEn.toLowerCase().includes(search.toLowerCase())) && (regionF === 'all' || g.region === regionF))
    const regionColors: Record<string, string> = { 'شمال': '#059669', 'جنوب': '#0891b2', 'شرق': '#d97706', 'غرب': '#7c3aed', 'وسط': '#dc2626' }
    const totalPop = governorates.reduce((s, g) => s + g.population, 0)
    const totalProj = governorates.reduce((s, g) => s + g.projects, 0)
    const totalOrgs = governorates.reduce((s, g) => s + g.organizations, 0)
    const govProjects = governorates.map(g => ({ name: g.name, مشاريع: g.projects, منظمات: g.organizations, سكان: Math.round(g.population / 1000) }))

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[{ l: 'إجمالي المحافظات', v: governorates.length, c: 'text-primary' }, { l: 'إجمالي السكان', v: fmt(totalPop), c: 'text-amber-600' }, { l: 'إجمالي المشاريع', v: totalProj, c: 'text-emerald-600' }, { l: 'إجمالي المنظمات', v: totalOrgs, c: 'text-blue-600' }].map((s, i) => (
            <Card key={i} className="p-5"><p className="text-xs text-muted-foreground">{s.l}</p><p className={`text-2xl font-bold mt-1 ${s.c}`}>{s.v}</p></Card>
          ))}
        </div>
        <Card className="p-6">
          <CardHeader className="p-0 pb-4"><CardTitle className="text-base">المشاريع والمنظمات حسب المحافظة</CardTitle></CardHeader>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={govProjects} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={10} angle={-30} textAnchor="end" height={80} /><YAxis stroke="var(--muted-foreground)" fontSize={11} /><RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} /><Legend /><Bar dataKey="مشاريع" fill="#059669" radius={[4, 4, 0, 0]} /><Bar dataKey="منظمات" fill="#0891b2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-4"><div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          <div className="flex-1 relative w-full md:w-auto"><Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="ابحث عن محافظة..." value={search} onChange={e => setSearch(e.target.value)} className="pr-10" /></div>
          <Select value={regionF} onValueChange={setRegionF}><SelectTrigger className="w-36"><SelectValue placeholder="المنطقة" /></SelectTrigger><SelectContent><SelectItem value="all">كل المناطق</SelectItem>{['شمال', 'جنوب', 'شرق', 'غرب', 'وسط'].map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent></Select>
          <Button variant="outline" size="sm" className="gap-1" onClick={() => exportToCSV(governorates.map(g => ({ name: g.name, nameEn: g.nameEn, region: g.region, capital: g.capital, population: g.population, projects: g.projects, organizations: g.organizations })), 'المحافظات_السورية', [{ key: 'name', label: 'المحافظة' }, { key: 'nameEn', label: 'الاسم الإنجليزي' }, { key: 'region', label: 'المنطقة' }, { key: 'capital', label: 'العاصمة' }, { key: 'population', label: 'السكان' }, { key: 'projects', label: 'المشاريع' }, { key: 'organizations', label: 'المنظمات' }])}><FileSpreadsheet className="w-3.5 h-3.5" /> تصدير CSV</Button>
        </div></Card>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(g => (
            <motion.div key={g.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 }}>
              <Card className="p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelGov(g)}>
                <div className="flex items-start justify-between mb-3">
                  <div><h3 className="font-bold text-base">{g.name}</h3><p className="text-xs text-muted-foreground">{g.nameEn}</p></div>
                  <Badge variant="outline" style={{ borderColor: regionColors[g.region], color: regionColors[g.region] }}>{g.region}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{g.description}</p>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-2 rounded-lg bg-primary/10"><p className="text-lg font-bold text-primary">{g.projects}</p><p className="text-[10px] text-muted-foreground">مشروع</p></div>
                  <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20"><p className="text-lg font-bold text-amber-600">{g.organizations}</p><p className="text-[10px] text-muted-foreground">منظمة</p></div>
                  <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20"><p className="text-lg font-bold text-blue-600">{fmt(g.population)}</p><p className="text-[10px] text-muted-foreground">نسمة</p></div>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground"><span>العاصمة: {g.capital}</span><Progress value={Math.min((g.projects / 70) * 100, 100)} className="w-20 h-1.5" /></div>
              </Card>
            </motion.div>
          ))}
        </div>
        <Dialog open={!!selGov} onOpenChange={() => setSelGov(null)}>
          <DialogContent><DialogHeader><DialogTitle>{selGov?.name} - {selGov?.nameEn}</DialogTitle></DialogHeader>
            {selGov && <div className="space-y-4">
              <p className="text-sm">{selGov.description}</p>
              <div className="grid grid-cols-2 gap-3">
                {[{ l: 'المنطقة', v: selGov.region }, { l: 'العاصمة', v: selGov.capital }, { l: 'السكان', v: fmt(selGov.population) }, { l: 'المشاريع', v: String(selGov.projects) }, { l: 'المنظمات', v: String(selGov.organizations) }, { l: 'الكثافة', v: `${((selGov.population / (selGov.projects || 1))).toFixed(0)} نسمة/مشروع` }].map((item, i) => (
                  <div key={i} className="p-3 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">{item.l}</p><p className="text-sm font-bold">{item.v}</p></div>
                ))}
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">المشاريع في هذه المحافظة:</p>
                {projects.filter(p => p.governorate === selGov.name).map(p => (
                  <div key={p.id} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 text-xs"><div className="p-1.5 rounded text-white" style={{ backgroundColor: SECTOR_COLORS[p.sector] }}>{SECTOR_ICONS[p.sector]}</div><span className="font-medium">{p.title}</span><Badge variant="outline" className="mr-auto">{p.status}</Badge></div>
                ))}
                {projects.filter(p => p.governorate === selGov.name).length === 0 && <p className="text-xs text-muted-foreground">لا توجد مشاريع مسجلة</p>}
              </div>
            </div>}
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // ─── ANALYTICS ────────────────────────────────────
  const ANALYTICS_VIEW = () => {
    if (!dashboardData) return null
    const { orgBySector, projectsByStatus, employeeNationality, employeeByGender, employeeByContract, budgetBySector } = dashboardData
    const genderData = (employeeByGender || []).map(g => ({ name: g.gender === 'ذكر' ? 'ذكور' : 'إناث', value: g._count.id }))
    const contractData = (employeeByContract || []).map(c => ({ name: c.contractType, value: c._count.id }))
    const budgetData = (budgetBySector || []).map(b => ({ sector: b.sector, ميزانية: b._sum.budget, مصروف: b._sum.spentBudget, مستفيدون: b._sum.beneficiaries }))

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-base">توزيع الجنسيات</CardTitle><CardDescription>تنوع الجنسيات بين موظفي المنظمات</CardDescription></CardHeader>
            <ResponsiveContainer width="100%" height={300}><PieChart><Pie data={(employeeNationality || []).map(n => ({ name: n.nationality, value: n._count.id }))} cx="50%" cy="50%" outerRadius={100} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}><RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} />{PIE_COLORS.map((c, i) => <Cell key={i} fill={c} />)}</Pie></PieChart></ResponsiveContainer>
          </Card>
          <Card className="p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-base">توزيع الجنس</CardTitle></CardHeader>
            <ResponsiveContainer width="100%" height={300}><PieChart><Pie data={genderData} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}><RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} /><Cell fill="#0891b2" /><Cell fill="#ec4899" /></Pie><Legend verticalAlign="bottom" /></PieChart></ResponsiveContainer>
          </Card>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-base">أنواع العقود</CardTitle><CardDescription>توزيع موظفي المنظمات حسب نوع العقد</CardDescription></CardHeader>
            <ResponsiveContainer width="100%" height={280}><BarChart data={contractData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} /><YAxis stroke="var(--muted-foreground)" fontSize={12} /><RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} /><Bar dataKey="value" fill="#7c3aed" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
          </Card>
          <Card className="p-6">
            <CardHeader className="p-0 pb-4"><CardTitle className="text-base">الميزانية مقابل المصروف حسب القطاع</CardTitle><CardDescription>مقارنة الميزانية المخصصة مع المصروف الفعلي</CardDescription></CardHeader>
            <ResponsiveContainer width="100%" height={280}><BarChart data={budgetData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="sector" stroke="var(--muted-foreground)" fontSize={10} /><YAxis stroke="var(--muted-foreground)" fontSize={11} tickFormatter={v => fmt(v)} /><RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} formatter={(v: number) => [fmtC(v), '']} /><Legend /><Bar dataKey="ميزانية" fill="#0891b2" radius={[4, 4, 0, 0]} /><Bar dataKey="مصروف" fill="#d97706" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>
          </Card>
        </div>
        <Card className="p-6">
          <CardHeader className="p-0 pb-4"><CardTitle className="text-base">عدد المستفيدين حسب القطاع</CardTitle></CardHeader>
          <ResponsiveContainer width="100%" height={300}><BarChart data={budgetData} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickFormatter={v => fmt(v)} /><YAxis dataKey="sector" type="category" stroke="var(--muted-foreground)" fontSize={11} width={55} /><RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} formatter={(v: number) => [fmt(v), 'مستفيد']} /><Bar dataKey="مستفيدون" fill="#059669" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {orgBySector.map((s, i) => {
            const bData = budgetBySector?.find(b => b.sector === s.sector)
            const budget = bData?._sum.budget || 0
            const spent = bData?._sum.spentBudget || 0
            const bene = bData?._sum.beneficiaries || 0
            return (
              <Card key={s.sector} className="p-5 border-t-4" style={{ borderTopColor: SECTOR_COLORS[s.sector] || '#6b7280' }}>
                <div className="flex items-center gap-2 mb-3"><div className="p-1.5 rounded text-white" style={{ backgroundColor: SECTOR_COLORS[s.sector] }}>{SECTOR_ICONS[s.sector]}</div><h3 className="font-bold text-sm">{s.sector}</h3></div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between"><span className="text-muted-foreground">المنظمات</span><span className="font-bold">{s._count.id}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">الميزانية</span><span className="font-bold">{fmtC(budget)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">المصروف</span><span className="font-bold">{fmtC(spent)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">المستفيدون</span><span className="font-bold">{fmt(bene)}</span></div>
                  <Progress value={budget > 0 ? (spent / budget) * 100 : 0} className="h-1.5 mt-1" />
                  <p className="text-[10px] text-muted-foreground text-center">نسبة الصرف: {budget > 0 ? ((spent / budget) * 100).toFixed(0) : 0}%</p>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    )
  }

  // ─── BUDGETS ──────────────────────────────────────
  const BUDGETS_VIEW = () => {
    const totalBudget = projects.reduce((s, p) => s + p.budget, 0)
    const totalSpent = projects.reduce((s, p) => s + p.spentBudget, 0)
    const remaining = totalBudget - totalSpent
    const orgBudgets = organizations.map(o => {
      const orgProjects = projects.filter(p => p.organizationId === o.id)
      const bud = orgProjects.reduce((s, p) => s + p.budget, 0)
      const sp = orgProjects.reduce((s, p) => s + p.spentBudget, 0)
      const ben = orgProjects.reduce((s, p) => s + p.beneficiaries, 0)
      return { ...o, totalBudget: bud, totalSpent: sp, totalBeneficiaries: ben, projectsCount: orgProjects.length, utilization: bud > 0 ? (sp / bud) * 100 : 0 }
    }).sort((a, b) => b.totalBudget - a.totalBudget)

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[{ l: 'إجمالي الميزانيات', v: fmtC(totalBudget), c: 'from-cyan-500 to-blue-600', icon: <DollarSign className="w-5 h-5" /> }, { l: 'إجمالي المصروفات', v: fmtC(totalSpent), c: 'from-amber-500 to-orange-600', icon: <TrendingUp className="w-5 h-5" /> }, { l: 'المتبقي', v: fmtC(remaining), c: 'from-emerald-500 to-teal-600', icon: <Shield className="w-5 h-5" /> }, { l: 'نسبة الاستنفاذ', v: `${totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0}%`, c: 'from-violet-500 to-purple-600', icon: <BarChart3 className="w-5 h-5" /> }].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="overflow-hidden border-0 shadow-lg"><div className="h-1" style={{ background: `linear-gradient(to left, #059669, #0891b2)` }} /><CardContent className="p-5"><div className="flex items-center gap-3"><div className={`p-3 rounded-2xl bg-gradient-to-br ${s.c} text-white`}>{s.icon}</div><div><p className="text-xs text-muted-foreground">{s.l}</p><p className="text-xl font-bold">{s.v}</p></div></div></CardContent></Card>
              </motion.div>
          ))}
        </div>
        <Card className="p-6">
          <CardHeader className="p-0 pb-4"><CardTitle className="text-base">توزيع الميزانيات على المنظمات</CardTitle><CardDescription>الميزانية الكلية لكل منظمة</CardDescription></CardHeader>
          <ResponsiveContainer width="100%" height={350}><BarChart data={orgBudgets.slice(0, 10).map(o => ({ name: o.nameEn || o.name.slice(0, 20), ميزانية: o.totalBudget, مصروف: o.totalSpent }))} margin={{ top: 5, right: 20, left: 20, bottom: 5 }} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} tickFormatter={v => fmt(v)} /><YAxis dataKey="name" type="category" stroke="var(--muted-foreground)" fontSize={10} width={100} /><RTooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px' }} formatter={(v: number) => [fmtC(v), '']} /><Legend /><Bar dataKey="ميزانية" fill="#0891b2" radius={[0, 6, 6, 0]} /><Bar dataKey="مصروف" fill="#d97706" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer>
        </Card>
        <Card className="p-4"><div className="flex justify-end"><Button variant="outline" size="sm" className="gap-1" onClick={() => exportToCSV(orgBudgets.map(o => ({ name: o.name, nameEn: o.nameEn, type: TYPE_LABELS[o.type] || o.type, sector: o.sector, budget: o.totalBudget, spent: o.totalSpent, remaining: o.totalBudget - o.totalSpent, utilization: o.utilization.toFixed(1) + '%', projects: o.projectsCount, beneficiaries: o.totalBeneficiaries })), 'الميزانيات', [{ key: 'name', label: 'المنظمة' }, { key: 'nameEn', label: 'الاسم الإنجليزي' }, { key: 'type', label: 'النوع' }, { key: 'sector', label: 'القطاع' }, { key: 'budget', label: 'الميزانية' }, { key: 'spent', label: 'المصروف' }, { key: 'remaining', label: 'المتبقي' }, { key: 'utilization', label: 'نسبة الاستنفاذ' }, { key: 'projects', label: 'المشاريع' }, { key: 'beneficiaries', label: 'المستفيدون' }])}><FileSpreadsheet className="w-3.5 h-3.5" /> تصدير CSV</Button></div></Card>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/50"><th className="text-right p-4 font-medium text-muted-foreground">المنظمة</th><th className="text-right p-4 font-medium text-muted-foreground">القطاع</th><th className="text-right p-4 font-medium text-muted-foreground">المشاريع</th><th className="text-right p-4 font-medium text-muted-foreground">الميزانية</th><th className="text-right p-4 font-medium text-muted-foreground">المصروف</th><th className="text-right p-4 font-medium text-muted-foreground">المتبقي</th><th className="text-right p-4 font-medium text-muted-foreground">الاستنفاذ</th><th className="text-right p-4 font-medium text-muted-foreground">المستفيدون</th></tr></thead>
            <tbody>{orgBudgets.map(o => (
              <tr key={o.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="p-4 font-medium">{o.name}</td><td className="p-4"><Badge variant="outline">{o.sector}</Badge></td><td className="p-4 text-center">{o.projectsCount}</td><td className="p-4 font-bold">{fmtC(o.totalBudget)}</td><td className="p-4 text-amber-600">{fmtC(o.totalSpent)}</td><td className="p-4 text-emerald-600">{fmtC(o.totalBudget - o.totalSpent)}</td>
                <td className="p-4"><div className="flex items-center gap-2"><Progress value={Math.min(o.utilization, 100)} className="w-20 h-2" /><span className="text-xs font-medium">{o.utilization.toFixed(0)}%</span></div></td>
                <td className="p-4 text-muted-foreground">{fmt(o.totalBeneficiaries)}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </Card>
      </div>
    )
  }

  // ─── RENDER ───────────────────────────────────────────
  return (
    <TooltipProvider>
      <div className="min-h-screen flex bg-background">
        {/* Mobile Overlay */}
        <AnimatePresence>{mobileSidebar && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setMobileSidebar(false)} />}</AnimatePresence>

        {/* Sidebar */}
        <aside className={`fixed top-0 right-0 z-50 h-full w-72 bg-sidebar text-sidebar-foreground transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${mobileSidebar ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
          <div className="flex flex-col h-full">
            <div className="p-6 border-b border-sidebar-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sidebar-primary flex items-center justify-center"><Globe className="w-5 h-5 text-sidebar-primary-foreground" /></div>
                <div><h1 className="text-lg font-bold leading-tight">إدارة المنظمات</h1><p className="text-xs text-sidebar-foreground/60">سوريا — نظام شامل</p></div>
              </div>
            </div>
            <ScrollArea className="flex-1 py-4 px-3">
              <nav className="space-y-1">
                {visibleNav.map(item => (
                  <button key={item.key} onClick={() => handlePageChange(item.key)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${currentPage === item.key ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-lg' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'}`}>
                    {item.icon}<span>{item.label}</span>
                    {item.key === 'activity-logs' && <Badge variant="secondary" className="mr-auto text-xs bg-sidebar-accent text-sidebar-accent-foreground">{activityLogs.length}</Badge>}
                    {item.key === 'users' && <Badge variant="secondary" className="mr-auto text-xs bg-sidebar-accent text-sidebar-accent-foreground">{allUsers.length}</Badge>}
                  </button>
                ))}
              </nav>
            </ScrollArea>
            <div className="p-4 border-t border-sidebar-border space-y-3">
              <div className="flex items-center gap-3 px-2">
                <Avatar className="w-9 h-9"><AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">{user.name.charAt(0)}</AvatarFallback></Avatar>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{user.name}</p><div className="flex items-center gap-1.5"><div className={`w-2 h-2 rounded-full ${ROLE_DOT[user.role]}`} /><p className="text-xs text-sidebar-foreground/50 truncate">{user.role}</p></div></div>
              </div>
              <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={handleLogout}><LogOut className="w-4 h-4" />تسجيل الخروج</Button>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-h-screen overflow-x-hidden">
          <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border">
            <div className="flex items-center justify-between px-4 lg:px-8 h-16">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileSidebar(true)}><Menu className="w-5 h-5" /></Button>
                <div><h2 className="text-lg font-bold">{visibleNav.find(n => n.key === currentPage)?.label}</h2><p className="text-xs text-muted-foreground">{
                  currentPage === 'dashboard' && 'نظرة عامة على نشاط المنظمات الدولية في سوريا' ||
                  currentPage === 'organizations' && 'إدارة وتتبع المنظمات الدولية العاملة في سوريا' ||
                  currentPage === 'projects' && 'المشاريع والبرامج الإنسانية المنفذة' ||
                  currentPage === 'employees' && 'موظفو المنظمات الدولية' ||
                  currentPage === 'reports' && 'التقارير والوثائق الصادرة عن المنظمات' ||
                  currentPage === 'donations' && 'التمويل والتبرعات للمنظمات' ||
                  currentPage === 'governorates' && 'المحافظات السورية الـ 14 مع إحصائيات تفصيلية' ||
                  currentPage === 'analytics' && 'تحليلات متقدمة للبيانات والرسوم البيانية' ||
                  currentPage === 'budgets' && 'إدارة وتتبع ميزانيات المشاريع والمنظمات' ||
                  currentPage === 'map' && 'التوزيع الجغرافي للمنظمات عبر المحافظات' ||
                  currentPage === 'users' && 'إدارة حسابات المستخدمين والصلاحيات' ||
                  currentPage === 'activity-logs' && 'سجل جميع العمليات المنفذة في النظام' ||
                  currentPage === 'settings' && 'إعدادات النظام والملف الشخصي'
                }</p></div>
              </div>
              <div className="flex items-center gap-2">
                <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" onClick={() => { setDarkMode(!darkMode); toast.success(darkMode ? 'الوضع الفاتح' : 'الوضع الداكن') }}>{darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</Button></TooltipTrigger><TooltipContent>{darkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}</TooltipContent></Tooltip>
                <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="relative" onClick={() => { setNotifOpen(!notifOpen) }}>
                  <Bell className="w-5 h-5" />
                  {activityLogs.length > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />}
                </Button></TooltipTrigger><TooltipContent>الإشعارات</TooltipContent></Tooltip>
                <Button variant="outline" size="sm" className="hidden sm:flex gap-2" onClick={fetchAllData}><RefreshCw className="w-3.5 h-3.5" />تحديث</Button>
              </div>
            </div>

            {/* Notifications Dropdown */}
            <AnimatePresence>
              {notifOpen && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute left-4 lg:left-8 top-16 w-80 bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="p-4 border-b border-border flex items-center justify-between"><h3 className="font-bold text-sm">الإشعارات الأخيرة</h3><Button variant="ghost" size="sm" onClick={() => setNotifOpen(false)}><X className="w-4 h-4" /></Button></div>
                  <div className="max-h-64 overflow-y-auto">
                    {activityLogs.length === 0 ? <p className="p-4 text-sm text-muted-foreground text-center">لا توجد إشعارات</p> :
                      activityLogs.slice(0, 8).map(l => (
                        <div key={l.id} className="flex items-center gap-3 p-3 hover:bg-muted/50 border-b border-border/50 last:border-0">
                          {ACTION_ICONS[l.action] || <Activity className="w-3.5 h-3.5 text-muted-foreground" />}
                          <div className="flex-1 min-w-0"><p className="text-xs font-medium truncate">{l.details || l.action}</p><p className="text-[10px] text-muted-foreground">{l.userName} • {new Date(l.createdAt).toLocaleTimeString('ar-SY')}</p></div>
                        </div>
                      ))
                    }
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          <div className="p-4 lg:p-8">
            {loading ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <Card key={i} className="p-6"><Skeleton className="h-24 w-full rounded-lg" /></Card>)}</div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">{[...Array(2)].map((_, i) => <Card key={i} className="p-6"><Skeleton className="h-80 w-full rounded-lg" /></Card>)}</div>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div key={currentPage} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
                  {currentPage === 'dashboard' && <DASH />}
                  {currentPage === 'organizations' && <ORGS />}
                  {currentPage === 'projects' && <PROJS />}
                  {currentPage === 'employees' && <EMPS />}
                  {currentPage === 'reports' && <REPS />}
                  {currentPage === 'donations' && <DONS />}
                  {currentPage === 'governorates' && <GOVS_VIEW />}
                  {currentPage === 'analytics' && <ANALYTICS_VIEW />}
                  {currentPage === 'budgets' && <BUDGETS_VIEW />}
                  {currentPage === 'map' && <MAP_VIEW />}
                  {currentPage === 'activity-logs' && <LOGS />}
                  {currentPage === 'users' && isAdmin && <USERS_VIEW />}
                  {currentPage === 'settings' && <SETTINGS_VIEW />}
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {/* Footer */}
          <footer className="border-t border-border mt-auto">
            <div className="px-4 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
              <p>نظام إدارة المنظمات الدولية في سوريا — مشروع تخرج 2025</p>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="text-[10px] gap-1"><Shield className="w-3 h-3" />{user.role}</Badge>
                <span>Next.js 16 + TypeScript + Prisma + Tailwind CSS</span>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </TooltipProvider>
  )
}