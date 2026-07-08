import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import { getSession, requireAuth } from '@/lib/auth'

export async function PUT(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)

    const { name } = await request.json()
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'الاسم مطلوب' }, { status: 400 })
    }

    const updated = await db.user.update({
      where: { id: user.id },
      data: { name: name.trim() },
      select: { id: true, name: true, email: true, role: true },
    })

    return NextResponse.json({ user: updated, message: 'تم تحديث الملف الشخصي' })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في تحديث الملف الشخصي' }, { status: 500 })
  }
}