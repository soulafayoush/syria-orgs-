import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import { getSession, requireAuth, requireAdmin } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)
    const adminCheck = requireAdmin(user)
    if (adminCheck) return adminCheck

    const users = await db.user.findMany({
      select: { id: true, name: true, email: true, role: true, avatar: true, isActive: true, lastLogin: true, createdAt: true, updatedAt: true },
      orderBy: { createdAt: 'asc' },
    })
    return NextResponse.json({ users })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في جلب المستخدمين' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)
    const adminCheck = requireAdmin(user)
    if (adminCheck) return adminCheck

    const { name, email, password, role } = await request.json()
    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'جميع الحقول مطلوبة' }, { status: 400 })
    }

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'البريد الإلكتروني مستخدم مسبقاً' }, { status: 400 })
    }

    const crypto = await import('crypto')
    const userRecord = await db.user.create({
      data: {
        name,
        email,
        password: crypto.createHash('sha256').update(password).digest('hex'),
        role,
        isActive: true,
      },
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    })

    return NextResponse.json({ user: userRecord, message: 'تم إنشاء المستخدم بنجاح' }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في إنشاء المستخدم' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)
    const adminCheck = requireAdmin(user)
    if (adminCheck) return adminCheck

    const { id, name, email, role, isActive, password } = await request.json()
    if (!id) {
      return NextResponse.json({ error: 'معرف المستخدم مطلوب' }, { status: 400 })
    }

    const data: Record<string, unknown> = {}
    if (name) data.name = name
    if (email) data.email = email
    if (role) data.role = role
    if (isActive !== undefined) data.isActive = isActive
    if (password) {
      const crypto = await import('crypto')
      data.password = crypto.createHash('sha256').update(password).digest('hex')
    }

    const updatedUser = await db.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, role: true, isActive: true, updatedAt: true },
    })

    return NextResponse.json({ user: updatedUser, message: 'تم تحديث المستخدم بنجاح' })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في تحديث المستخدم' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)
    const adminCheck = requireAdmin(user)
    if (adminCheck) return adminCheck

    const id = request.nextUrl.searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'معرف المستخدم مطلوب' }, { status: 400 })
    }

    await db.user.delete({ where: { id } })
    return NextResponse.json({ message: 'تم حذف المستخدم بنجاح' })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في حذف المستخدم' }, { status: 500 })
  }
}