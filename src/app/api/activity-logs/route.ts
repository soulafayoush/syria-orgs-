import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import { getSession, requireAuth, requireEdit } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)

    const searchParams = request.nextUrl.searchParams
    const entity = searchParams.get('entity') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '30')

    const where: Record<string, unknown> = {}
    if (entity) where.entity = entity

    const [logs, total] = await Promise.all([
      db.activityLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.activityLog.count({ where }),
    ])

    return NextResponse.json({ logs, total, page, limit, totalPages: Math.ceil(total / limit) })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في جلب السجلات' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)

    const body = await request.json()
    const log = await db.activityLog.create({ data: body })
    return NextResponse.json(log, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في تسجيل النشاط' }, { status: 500 })
  }
}