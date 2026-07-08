import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import { getSession, requireAuth, requireEdit, requireAdmin } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)

    const searchParams = request.nextUrl.searchParams
    const organizationId = searchParams.get('organizationId') || ''
    const status = searchParams.get('status') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: Record<string, unknown> = {}
    if (organizationId) where.organizationId = organizationId
    if (status) where.status = status

    const [donations, total] = await Promise.all([
      db.donation.findMany({
        where,
        include: { organization: { select: { name: true, nameEn: true } } },
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.donation.count({ where }),
    ])

    const totalAmount = await db.donation.aggregate({
      _sum: { amount: true },
      where,
    })

    return NextResponse.json({
      donations, total, page, limit,
      totalPages: Math.ceil(total / limit),
      totalAmount: totalAmount._sum.amount || 0,
    })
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
    const donation = await db.donation.create({ data: body })
    return NextResponse.json(donation, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في إنشاء التبرع' }, { status: 500 })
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
    const donation = await db.donation.update({ where: { id }, data })
    return NextResponse.json({ donation, message: 'تم تحديث التبرع بنجاح' })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في تحديث التبرع' }, { status: 500 })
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
    if (!id) return NextResponse.json({ error: 'معرف التبرع مطلوب' }, { status: 400 })
    await db.donation.delete({ where: { id } })
    return NextResponse.json({ message: 'تم حذف التبرع بنجاح' })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في حذف التبرع' }, { status: 500 })
  }
}