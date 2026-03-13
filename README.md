# 🚀 Siro HR Dashboard - Employee Productivity Monitoring System

A comprehensive HR dashboard built with Next.js 14, React 18, and TypeScript for real-time employee productivity monitoring with integrated voice calling capabilities via Exotel.

## ✨ Features

### � **Core Dashboard**
- **Real-time Employee Monitoring** - Live activity tracking and productivity scores
- **Interactive Analytics** - Comprehensive charts and productivity metrics
- **Employee Timeline** - Detailed activity history and task tracking
- **Project Reports** - Team performance and project progress tracking
- **Mobile Integration** - Sync with mobile time tracking applications

### 📞 **Voice Agent Integration (Exotel)**
- **Automatic Procrastination Detection** - Smart monitoring of employee inactivity
- **Automated Voice Calls** - Productivity reminders via Exotel API
- **International Calling** - Support for Indian and US numbers
- **Call Analytics** - Detailed call statistics and response tracking
- **Real-time Monitoring** - Live call status and employee activity

### 🔧 **Technical Features**
- **Database Integration** - PostgreSQL with Neon cloud database
- **Authentication System** - Secure login and session management
- **Responsive Design** - Mobile-first UI with Tailwind CSS
- **Error Handling** - Comprehensive error boundaries and logging
- **API Integration** - RESTful APIs for all operations

## �️ Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: PostgreSQL (Neon Cloud)
- **Voice Services**: Exotel API
- **Authentication**: Custom JWT-based system
- **Deployment**: Vercel-ready configuration

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database (Neon recommended)
- Exotel account with KYC verification

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/shamsundarsk/siro-hr.git
cd siro-hr
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```env
DATABASE_URL=your_neon_database_connection_string
EXOTEL_ACCOUNT_SID=your_exotel_account_sid
EXOTEL_API_KEY=your_exotel_api_key
EXOTEL_API_TOKEN=your_exotel_api_token
EXOTEL_FROM_NUMBER=your_exotel_virtual_number
```

4. **Set up the database**
```bash
# Run the database schema
# Copy contents of database-schema.sql and run in your Neon console
```

5. **Start the development server**
```bash
npm run dev
```

6. **Open your browser**
Navigate to `http://localhost:3000`

## 📞 Exotel Integration

### Current Configuration
- **Account**: porygon2 (Singapore region)
- **Virtual Number**: 04448136212 (UK number)
- **Status**: Ready for production (pending KYC approval)

### Features
- ✅ **No Trial Limitations** (unlike Twilio)
- ✅ **Better Indian Call Rates**
- ✅ **International Calling Support**
- ✅ **No Number Verification Required**
- ✅ **Advanced Call Analytics**

### Setup Requirements
1. Complete KYC verification in Exotel dashboard
2. Enable international calling for US numbers
3. System will work immediately after approval

## 📱 Mobile Integration

The system supports mobile app integration for:
- Time tracking synchronization
- Task management
- Activity monitoring
- Real-time data sync

API endpoints available at `/api/mobile/*`

## �️ Database Schema

The system uses PostgreSQL with the following main tables:
- `users` - Employee information and phone numbers
- `time_entries` - Time tracking data
- `tasks` - Task management
- `projects` - Project information
- `procrastination_reports` - Productivity analytics
- `voice_calls` - Call logs and statistics

## 🔧 API Endpoints

### Employee Management
- `GET /api/hr/employees/[company]` - Get company employees
- `GET /api/hr/analytics/[company]` - Get analytics data
- `GET /api/hr/procrastination/[company]` - Get procrastination reports

### Exotel Integration
- `POST /api/exotel/init` - Initialize Exotel service
- `POST /api/exotel/call-jane` - Call Jane (India)
- `POST /api/exotel/call-shane` - Call Shane (US)
- `GET /api/exotel/call-status` - Get call statistics

### Mobile Sync
- `POST /api/mobile/sync` - Sync mobile app data
- `POST /api/mobile/activity` - Log activity data
- `POST /api/mobile/procrastination` - Report procrastination

## 🎯 Usage

### For HR Managers
1. **Login** with your credentials
2. **Monitor Employees** in real-time on the dashboard
3. **View Analytics** to track productivity trends
4. **Configure Voice Agent** for automatic productivity calls
5. **Review Reports** for detailed insights

### For Developers
1. **API Integration** - Use provided endpoints for custom integrations
2. **Mobile Apps** - Sync data via mobile API endpoints
3. **Customization** - Extend components and add new features
4. **Deployment** - Deploy to Vercel or any Node.js hosting

## 📊 Screenshots

### Dashboard Overview
- Real-time employee monitoring
- Live activity feeds
- Productivity scores and metrics

### Voice Agent Panel
- Exotel integration status
- Call statistics and analytics
- Manual calling interface

### Mobile Integration
- Sync status and data flow
- Mobile app connectivity
- Real-time updates

## 🔒 Security

- **Environment Variables** - Sensitive data stored securely
- **API Authentication** - Protected endpoints
- **Input Validation** - Sanitized user inputs
- **Error Handling** - Secure error messages

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm run build
vercel --prod
```

### Manual Deployment
```bash
npm run build
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **Developer**: Sham Sundar Senthil Kumar
- **Email**: shaneisrael2006@gmail.com
- **GitHub**: [@shamsundarsk](https://github.com/shamsundarsk)

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Email: shaneisrael2006@gmail.com
- Check the documentation in `/docs`

## 🎉 Acknowledgments

- **Exotel** for voice calling services
- **Neon** for database hosting
- **Vercel** for deployment platform
- **Next.js** team for the amazing framework

---

**Built with ❤️ for better workplace productivity monitoring**