import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

interface AuthUser {
  id: string
  name: string
  email: string
  role: string
  isActive: boolean
}

export async function getSession(request: NextRequest): Promise<AuthUser | null> {
  const userId = request.cookies.get('user-id')?.value
  if (!userId) return null

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  })

  if (!user || !user.isActive) return null
  return user
}

export function requireAuth(request: NextRequest) {
  return new NextResponse(
    JSON.stringify({ error: 'يجب تسجيل الدخول أولاً' }),
    { status: 401, headers: { 'Content-Type': 'application/json' } }
  )
}

export function requireAdmin(user: AuthUser | null) {
  if (!user) return requireAuth(new NextRequest(new URL('http://localhost')))
  if (user.role !== 'مسؤول') {
    return new NextResponse(
      JSON.stringify({ error: 'صلاحيات غير كافية. هذا الإجراء مخصص للمسؤول فقط.' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    )
  }
  return null
}

export function requireEdit(user: AuthUser | null) {
  if (!user) return requireAuth(new NextRequest(new URL('http://localhost')))
  if (user.role === 'مشاهد') {
    return new NextResponse(
      JSON.stringify({ error: 'صلاحيات غير كافية. دور المشاهد لا يمكنه التعديل.' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    )
  }
  return null
}