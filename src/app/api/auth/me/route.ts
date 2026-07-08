import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const userId = request.cookies.get('user-id')?.value
    if (!userId) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, avatar: true, isActive: true },
    })

    if (!user || !user.isActive) {
      const response = NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
      response.cookies.set('auth-token', '', { maxAge: 0, path: '/' })
      response.cookies.set('user-id', '', { maxAge: 0, path: '/' })
      return response
    }

    return NextResponse.json({ user })
  } catch (error) {
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 })
  }
}