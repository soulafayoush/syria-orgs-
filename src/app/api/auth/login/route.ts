import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'
import { autoSeedAll } from '@/lib/seed-data'

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    if (!email || !password) {
      return NextResponse.json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' }, { status: 400 })
    }

    // Auto-seed ALL data if no organizations exist (first run)
    try {
      const orgCount = await db.organization.count()
      if (orgCount === 0) {
        console.log('[Login] No data found, running full auto-seed...')
        await autoSeedAll()
      }
    } catch (seedErr) {
      console.error('[AutoSeed] Skip:', seedErr)
    }

    const user = await db.user.findUnique({ where: { email } })
    if (!user) {
      return NextResponse.json({ error: 'بيانات الدخول غير صحيحة' }, { status: 401 })
    }

    const hashedInput = hashPassword(password)
    if (user.password !== hashedInput) {
      return NextResponse.json({ error: 'بيانات الدخول غير صحيحة' }, { status: 401 })
    }

    if (!user.isActive) {
      return NextResponse.json({ error: 'هذا الحساب معطل. تواصل مع المسؤول.' }, { status: 403 })
    }

    await db.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    })

    const token = createHash('sha256').update(user.id + Date.now().toString()).digest('hex').slice(0, 32)

    const response = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
      token,
    })

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    response.cookies.set('user-id', user.id, {
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'حدث خطأ في تسجيل الدخول' }, { status: 500 })
  }
}