import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import { getSession, requireAuth, requireEdit, requireAdmin } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)

    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const type = searchParams.get('type') || ''
    const sector = searchParams.get('sector') || ''
    const status = searchParams.get('status') || ''
    const governorate = searchParams.get('governorate') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: Record<string, unknown> = {}
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { nameEn: { contains: search } },
      ]
    }
    if (type) where.type = type
    if (sector) where.sector = sector
    if (status) where.status = status
    if (governorate) where.governorate = governorate

    const [organizations, total] = await Promise.all([
      db.organization.findMany({
        where,
        include: {
          _count: { select: { projects: true, employees: true, donations: true, reports: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.organization.count({ where }),
    ])

    return NextResponse.json({ organizations, total, page, limit, totalPages: Math.ceil(total / limit) })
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
    const organization = await db.organization.create({ data: body })
    return NextResponse.json(organization, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في إنشاء المنظمة' }, { status: 500 })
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
    const organization = await db.organization.update({ where: { id }, data })
    return NextResponse.json(organization)
  } catch (error) {
    return NextResponse.json({ error: 'فشل في تحديث المنظمة' }, { status: 500 })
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
    if (!id) return NextResponse.json({ error: 'معرف المنظمة مطلوب' }, { status: 400 })

    await db.project.deleteMany({ where: { organizationId: id } })
    await db.employee.deleteMany({ where: { organizationId: id } })
    await db.report.deleteMany({ where: { organizationId: id } })
    await db.donation.deleteMany({ where: { organizationId: id } })
    await db.organization.delete({ where: { id } })
    return NextResponse.json({ message: 'تم حذف المنظمة بنجاح' })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في حذف المنظمة' }, { status: 500 })
  }
}