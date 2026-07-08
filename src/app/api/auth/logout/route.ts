import { NextResponse } from 'next/server'

export async function POST() {
  const response = NextResponse.json({ message: 'تم تسجيل الخروج بنجاح' })
  response.cookies.set('auth-token', '', { maxAge: 0, path: '/' })
  response.cookies.set('user-id', '', { maxAge: 0, path: '/' })
  return response
}