import { Resend } from "resend";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    const { name, email, message } = await request.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    const { error } = await resend.emails.send({
      from: "Sayron's Portfolio <onboarding@resend.dev>",
      to: "sayrondpabilando@gmail.com", 
      replyTo: email,
      subject: `New message from ${name} via portfolio`,
      text: `From: ${name} (${email})\n\n${message}`,
    });

    if (error) return NextResponse.json({ error: "Unable to send message." }, { status: 502 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}