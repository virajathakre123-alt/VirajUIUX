import nodemailer from 'nodemailer'
import { NextResponse } from 'next/server'
import { SITE } from '@/data/site'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json()
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    }

    const { name, email, message, website } = body as Record<string, unknown>
    // Quietly accept bot submissions without sending mail.
    if (typeof website === 'string' && website.trim()) {
      return NextResponse.json({ ok: true })
    }

    if (
      typeof name !== 'string' || name.trim().length < 1 || name.length > 120 ||
      typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email) || email.length > 254 ||
      typeof message !== 'string' || message.trim().length < 1 || message.length > 5000
    ) {
      return NextResponse.json({ error: 'Please check the form fields.' }, { status: 400 })
    }

    const gmailUser = process.env.GMAIL_USER || SITE.email
    const appPassword = process.env.GMAIL_APP_PASSWORD
    if (!appPassword) {
      console.error('Contact mail is not configured: GMAIL_APP_PASSWORD is missing.')
      return NextResponse.json({ error: 'Message delivery is not configured.' }, { status: 503 })
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: gmailUser, pass: appPassword },
    })

    await transporter.sendMail({
      from: `Portfolio Contact <${gmailUser}>`,
      to: SITE.email,
      replyTo: { name: name.trim(), address: email.trim() },
      subject: `Portfolio enquiry from ${name.trim()}`,
      text: `${message.trim()}\n\nFrom: ${name.trim()} (${email.trim()})`,
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Contact form delivery failed.', error)
    return NextResponse.json({ error: 'Unable to send your message right now.' }, { status: 500 })
  }
}
