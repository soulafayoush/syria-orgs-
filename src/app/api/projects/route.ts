import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import { getSession, requireAuth, requireEdit, requireAdmin } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)

    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const sector = searchParams.get('sector') || ''
    const status = searchParams.get('status') || ''
    const governorate = searchParams.get('governorate') || ''
    const organizationId = searchParams.get('organizationId') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: Record<string, unknown> = {}
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { titleEn: { contains: search } },
      ]
    }
    if (sector) where.sector = sector
    if (status) where.status = status
    if (governorate) where.governorate = governorate
    if (organizationId) where.organizationId = organizationId

    const [projects, total] = await Promise.all([
      db.project.findMany({
        where,
        include: { organization: { select: { name: true, nameEn: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.project.count({ where }),
    ])

    return NextResponse.json({ projects, total, page, limit, totalPages: Math.ceil(total / limit) })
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
    const project = await db.project.create({ data: body })
    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في إنشاء المشروع' }, { status: 500 })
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
    const project = await db.project.update({ where: { id }, data })
    return NextResponse.json(project)
  } catch (error) {
    return NextResponse.json({ error: 'فشل في تحديث المشروع' }, { status: 500 })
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
    if (!id) return NextResponse.json({ error: 'معرف المشروع مطلوب' }, { status: 400 })
    await db.project.delete({ where: { id } })
    return NextResponse.json({ message: 'تم حذف المشروع بنجاح' })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في حذف المشروع' }, { status: 500 })
  }
}