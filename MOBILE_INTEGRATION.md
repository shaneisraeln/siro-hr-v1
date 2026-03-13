# Mobile App Integration Guide

## 📱 HR Dashboard Mobile Integration

The HR Dashboard now supports full integration with mobile time tracking applications. Your existing mobile app can sync data in real-time with the HR monitoring system.

## 🔗 API Endpoints for Mobile Integration

### 1. Sync Data
**POST** `/api/mobile/sync`
```json
{
  "userId": "user_id_or_email",
  "timeEntries": [
    {
      "id": "entry_id",
      "project_id": "project_id", 
      "category": "Work",
      "description": "Task description",
      "start_time": 1773350000000,
      "end_time": 1773353600000,
      "duration": 3600,
      "created_at": 1773350000000
    }
  ],
  "userActivity": true
}
```

**GET** `/api/mobile/sync?userId=user_id`
- Returns user data and recent time entries for mobile app

### 2. Activity Updates
**POST** `/api/mobile/activity`
```json
{
  "userId": "user_id_or_email",
  "isActive": true,
  "currentApp": "Mobile Time Tracker",
  "location": "Office"
}
```

### 3. Procrastination Reports
**POST** `/api/mobile/procrastination`
```json
{
  "userId": "user_id_or_email", 
  "wastedMinutes": 15,
  "distractingApps": ["Instagram", "YouTube"],
  "reason": "Social media distraction"
}
```

## 🔄 Real-time Integration

### Mobile App → HR Dashboard
1. **Time Tracking**: Mobile app sends time entries to `/api/mobile/sync`
2. **Activity Updates**: Mobile app reports user activity to `/api/mobile/activity`
3. **Procrastination Detection**: Mobile app can trigger voice calls via `/api/mobile/procrastination`

### HR Dashboard → Mobile App
1. **Employee Status**: HR dashboard shows real-time mobile activity
2. **Voice Calls**: Twilio calls are triggered when mobile reports procrastination
3. **Analytics**: Mobile data appears in HR productivity reports

## 📊 Current Integration Status

✅ **Database Connected**: Using existing Neon database with mobile data  
✅ **User Sync**: Employee "Jam" synced between mobile and HR systems  
✅ **Time Tracking**: Mobile time entries appear in HR dashboard  
✅ **Twilio Integration**: Voice calls triggered by mobile procrastination reports  
✅ **Real-time Updates**: Activity updates from mobile show in HR dashboard  

## 🛠 Mobile App Requirements

### Required Changes in Mobile App:
1. **Add API calls** to sync data with HR dashboard
2. **Update activity tracking** to report to HR system
3. **Add procrastination detection** that triggers voice calls

### Example Mobile Integration Code:

```javascript
// Sync time entry from mobile app
async function syncTimeEntry(timeEntry) {
  const response = await fetch('http://localhost:3002/api/mobile/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: 'jam@gmail.com',
      timeEntries: [timeEntry],
      userActivity: true
    })
  });
  
  const result = await response.json();
  console.log('Synced with HR dashboard:', result);
}

// Report user activity
async function reportActivity(isActive) {
  await fetch('http://localhost:3002/api/mobile/activity', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: 'jam@gmail.com',
      isActive: isActive,
      currentApp: 'Mobile Time Tracker'
    })
  });
}

// Report procrastination (triggers voice call)
async function reportProcrastination(wastedMinutes, apps) {
  await fetch('http://localhost:3002/api/mobile/procrastination', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: 'jam@gmail.com',
      wastedMinutes: wastedMinutes,
      distractingApps: apps
    })
  });
}
```

## 🎯 Integration Benefits

1. **Unified Monitoring**: HR managers see mobile and desktop activity in one dashboard
2. **Automatic Voice Calls**: Mobile procrastination triggers immediate Twilio calls
3. **Real-time Analytics**: Mobile productivity data feeds into HR reports
4. **Seamless Sync**: Time tracking data syncs automatically between systems

## 📞 Voice Call Integration

When mobile app reports procrastination:
1. Mobile calls `/api/mobile/procrastination`
2. HR system triggers Twilio voice call within 2 minutes
3. Call uses configured phone number: **+12534654393**
4. HR dashboard shows call statistics and response rates

## 🔧 No Changes Needed From You

The HR dashboard is ready to receive mobile data. Your mobile app just needs to:
1. Make HTTP requests to the new API endpoints
2. Send time tracking data and activity updates
3. Report procrastination events for voice call triggers

**The integration is plug-and-play!** 🚀