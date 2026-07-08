import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import { getSession, requireAuth, requireEdit, requireAdmin } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)

    const searchParams = request.nextUrl.searchParams
    const organizationId = searchParams.get('organizationId') || ''
    const type = searchParams.get('type') || ''
    const status = searchParams.get('status') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: Record<string, unknown> = {}
    if (organizationId) where.organizationId = organizationId
    if (type) where.type = type
    if (status) where.status = status

    const [reports, total] = await Promise.all([
      db.report.findMany({
        where,
        include: { organization: { select: { name: true, nameEn: true } } },
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.report.count({ where }),
    ])

    return NextResponse.json({ reports, total, page, limit, totalPages: Math.ceil(total / limit) })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في جلب البيانات' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)
    const editCheck = requireEdit(user)
    if (editCheck) return editCheck

    const body = await request.json()
    const report = await db.report.create({ data: body })
    return NextResponse.json(report, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في إنشاء التقرير' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)
    const editCheck = requireEdit(user)
    if (editCheck) return editCheck

    const body = await request.json()
    const { id, ...data } = body
    const report = await db.report.update({ where: { id }, data })
    return NextResponse.json({ report, message: 'تم تحديث التقرير بنجاح' })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في تحديث التقرير' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)
    const adminCheck = requireAdmin(user)
    if (adminCheck) return adminCheck

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'معرف التقرير مطلوب' }, { status: 400 })
    await db.report.delete({ where: { id } })
    return NextResponse.json({ message: 'تم حذف التقرير بنجاح' })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في حذف التقرير' }, { status: 500 })
  }
}