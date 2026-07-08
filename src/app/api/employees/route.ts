import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
import { getSession, requireAuth, requireEdit, requireAdmin } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession(request)
    if (!user) return requireAuth(request)

    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const organizationId = searchParams.get('organizationId') || ''
    const gender = searchParams.get('gender') || ''
    const contractType = searchParams.get('contractType') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: Record<string, unknown> = {}
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { nameEn: { contains: search } },
        { position: { contains: search } },
      ]
    }
    if (organizationId) where.organizationId = organizationId
    if (gender) where.gender = gender
    if (contractType) where.contractType = contractType

    const [employees, total] = await Promise.all([
      db.employee.findMany({
        where,
        include: { organization: { select: { name: true, nameEn: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.employee.count({ where }),
    ])

    return NextResponse.json({ employees, total, page, limit, totalPages: Math.ceil(total / limit) })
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
    const employee = await db.employee.create({ data: body })
    return NextResponse.json(employee, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في إنشاء الموظف' }, { status: 500 })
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
    const employee = await db.employee.update({ where: { id }, data })
    return NextResponse.json(employee)
  } catch (error) {
    return NextResponse.json({ error: 'فشل في تحديث الموظف' }, { status: 500 })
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
    if (!id) return NextResponse.json({ error: 'معرف الموظف مطلوب' }, { status: 400 })
    await db.employee.delete({ where: { id } })
    return NextResponse.json({ message: 'تم حذف الموظف بنجاح' })
  } catch (error) {
    return NextResponse.json({ error: 'فشل في حذف الموظف' }, { status: 500 })
  }
}