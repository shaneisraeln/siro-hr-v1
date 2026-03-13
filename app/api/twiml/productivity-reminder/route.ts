import { NextResponse } from 'next/server';

export async function POST() {
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="alice" language="en-US">
        Hello! This is a friendly reminder from your HR team. 
        We noticed you've been away from your work application for a while. 
        Please return to your tasks to maintain productivity. 
        If you need assistance or have any concerns, please contact your supervisor. 
        Thank you for your attention and have a productive day!
    </Say>
    <Pause length="1"/>
    <Say voice="alice" language="en-US">
        This message will now end. Please return to work. Goodbye!
    </Say>
</Response>`;

  return new NextResponse(twiml, {
    headers: {
      'Content-Type': 'text/xml',
    },
  });
}