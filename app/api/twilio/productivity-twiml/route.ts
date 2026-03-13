import { NextResponse } from 'next/server';

export async function POST() {
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="alice" language="en-US">
        Hello! This is an automated productivity reminder from your HR team.
        
        We noticed you may have been away from your work tasks for a while. 
        
        This is a friendly reminder to help you stay focused and productive during work hours.
        
        Please return to your assigned tasks and continue with your productive work.
        
        If you're taking a scheduled break, please ignore this message.
        
        If you need assistance with your tasks or have any work-related concerns, 
        please contact your supervisor or HR department.
        
        Remember, staying focused helps you achieve your goals and contributes to team success.
        
        Thank you for your attention, and have a productive day!
        
        This call will now end. Please return to work.
    </Say>
    <Pause length="2"/>
    <Say voice="alice" language="en-US">
        Goodbye!
    </Say>
</Response>`;

  return new NextResponse(twiml, {
    headers: {
      'Content-Type': 'text/xml',
    },
  });
}