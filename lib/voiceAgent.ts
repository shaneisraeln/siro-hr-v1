// Voice Agent for calling employees when they're distracted
export interface VoiceCallConfig {
  accountSid: string;
  authToken: string;
  fromNumber: string;
}

export interface EmployeeContact {
  id: string;
  name: string;
  phoneNumber: string;
}

export class VoiceAgent {
  private config: VoiceCallConfig;
  private distractedEmployees: Map<string, number> = new Map();
  private callCooldown: Map<string, number> = new Map();
  private readonly DISTRACTION_THRESHOLD = 5 * 60 * 1000; // 5 minutes
  private readonly CALL_COOLDOWN = 30 * 60 * 1000; // 30 minutes between calls

  constructor(config: VoiceCallConfig) {
    this.config = config;
  }

  // Track employee distraction
  trackEmployeeActivity(employeeId: string, isActive: boolean, lastActivity: number) {
    const now = Date.now();
    
    if (!isActive) {
      // Employee is inactive/distracted
      if (!this.distractedEmployees.has(employeeId)) {
        this.distractedEmployees.set(employeeId, now);
      }
      
      const distractedSince = this.distractedEmployees.get(employeeId)!;
      const distractedDuration = now - distractedSince;
      
      // Check if employee has been distracted for too long
      if (distractedDuration >= this.DISTRACTION_THRESHOLD) {
        this.checkAndMakeCall(employeeId);
      }
    } else {
      // Employee is active, remove from distracted list
      this.distractedEmployees.delete(employeeId);
    }
  }

  private async checkAndMakeCall(employeeId: string) {
    const now = Date.now();
    const lastCall = this.callCooldown.get(employeeId) || 0;
    
    // Check cooldown period
    if (now - lastCall < this.CALL_COOLDOWN) {
      return; // Still in cooldown
    }

    try {
      await this.makeVoiceCall(employeeId);
      this.callCooldown.set(employeeId, now);
      this.distractedEmployees.delete(employeeId); // Reset distraction timer
    } catch (error) {
      console.error('Failed to make voice call:', error);
    }
  }

  private async makeVoiceCall(employeeId: string) {
    // Get employee phone number (you'll need to implement this)
    const employee = await this.getEmployeeContact(employeeId);
    if (!employee || !employee.phoneNumber) {
      console.warn(`No phone number found for employee ${employeeId}`);
      return;
    }

    const callData = {
      to: employee.phoneNumber,
      from: this.config.fromNumber,
      url: this.getTwiMLUrl(), // URL that returns TwiML for the call
      method: 'POST'
    };

    // Make Twilio API call
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${this.config.accountSid}/Calls.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${this.config.accountSid}:${this.config.authToken}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams(callData)
    });

    if (!response.ok) {
      throw new Error(`Twilio API error: ${response.statusText}`);
    }

    console.log(`Voice call initiated for ${employee.name} (${employee.phoneNumber})`);
  }

  private getTwiMLUrl(): string {
    // Return URL to your TwiML endpoint that generates the voice message
    return `${window.location.origin}/api/twiml/productivity-reminder`;
  }

  private async getEmployeeContact(employeeId: string): Promise<EmployeeContact | null> {
    try {
      // Get employee phone number from the employees data passed to voice agent
      // This will be populated from your WorkTrack API or employee management system
      const employeeData = await this.getEmployeeFromStorage(employeeId);
      
      if (employeeData && employeeData.phoneNumber) {
        return {
          id: employeeId,
          name: employeeData.name,
          phoneNumber: employeeData.phoneNumber
        };
      }
      
      console.warn(`No phone number found for employee ${employeeId}`);
      return null;
    } catch (error) {
      console.error('Error getting employee contact:', error);
      return null;
    }
  }

  private async getEmployeeFromStorage(employeeId: string): Promise<any> {
    // This method will get employee data from your storage/cache
    // For now, return null - you'll need to implement this based on your data flow
    const employees = JSON.parse(localStorage.getItem('currentEmployees') || '[]');
    return employees.find((emp: any) => emp.id === employeeId);
  }

  // Get distraction statistics
  getDistractionStats() {
    const now = Date.now();
    const stats = Array.from(this.distractedEmployees.entries()).map(([employeeId, startTime]) => ({
      employeeId,
      distractedDuration: now - startTime,
      willCallSoon: (now - startTime) > (this.DISTRACTION_THRESHOLD * 0.8)
    }));

    return stats;
  }
}

// Singleton instance
let voiceAgentInstance: VoiceAgent | null = null;

export function initializeVoiceAgent(config: VoiceCallConfig): VoiceAgent {
  voiceAgentInstance = new VoiceAgent(config);
  return voiceAgentInstance;
}

export function getVoiceAgent(): VoiceAgent | null {
  return voiceAgentInstance;
}