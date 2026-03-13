-- HR Dashboard Database Schema for Neon
-- Paste this into your Neon SQL editor

-- Create users table (employees)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    company_name VARCHAR(255),
    phone_number VARCHAR(20),
    department VARCHAR(255),
    position VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create time_entries table
CREATE TABLE IF NOT EXISTS time_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    duration INTEGER DEFAULT 0, -- in seconds
    project_name VARCHAR(255),
    task_description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT false,
    priority VARCHAR(50) DEFAULT 'medium',
    due_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    description TEXT,
    total_time INTEGER DEFAULT 0, -- in seconds
    employee_count INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create procrastination_reports table
CREATE TABLE IF NOT EXISTS procrastination_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    report_date DATE DEFAULT CURRENT_DATE,
    voice_agent_alerts INTEGER DEFAULT 0,
    app_switches INTEGER DEFAULT 0,
    time_wasted_minutes INTEGER DEFAULT 0,
    calls_answered INTEGER DEFAULT 0,
    calls_ignored INTEGER DEFAULT 0,
    productivity_improved BOOLEAN DEFAULT false,
    distracting_apps JSON DEFAULT '[]'::json,
    productive_apps JSON DEFAULT '[]'::json,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, report_date)
);

-- Create user_settings table
CREATE TABLE IF NOT EXISTS user_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    setting_key VARCHAR(255) NOT NULL,
    setting_value TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, setting_key)
);

-- Create running_timers table
CREATE TABLE IF NOT EXISTS running_timers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    project_name VARCHAR(255),
    task_description TEXT,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    is_running BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_company_name ON users(company_name);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_updated_at ON users(updated_at);

CREATE INDEX IF NOT EXISTS idx_time_entries_user_id ON time_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_time_entries_start_time ON time_entries(start_time);
CREATE INDEX IF NOT EXISTS idx_time_entries_project_name ON time_entries(project_name);

CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);

CREATE INDEX IF NOT EXISTS idx_projects_company_name ON projects(company_name);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);

CREATE INDEX IF NOT EXISTS idx_procrastination_reports_user_id ON procrastination_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_procrastination_reports_date ON procrastination_reports(report_date);

CREATE INDEX IF NOT EXISTS idx_running_timers_user_id ON running_timers(user_id);
CREATE INDEX IF NOT EXISTS idx_running_timers_is_running ON running_timers(is_running);

-- Insert sample data for testing
INSERT INTO users (name, email, company_name, phone_number, department, position) VALUES
('John Smith', 'john@company.com', 'Your Company Name', '+1234567890', 'Engineering', 'Software Developer'),
('Sarah Johnson', 'sarah@company.com', 'Your Company Name', '+1234567891', 'Design', 'UI/UX Designer'),
('Alex Chen', 'alex@company.com', 'Your Company Name', '+1234567892', 'Marketing', 'Marketing Manager'),
('Emily Davis', 'emily@company.com', 'Your Company Name', '+1234567893', 'Engineering', 'Senior Developer'),
('Michael Brown', 'michael@company.com', 'Your Company Name', '+1234567894', 'Sales', 'Sales Representative')
ON CONFLICT (email) DO NOTHING;

-- Insert sample projects
INSERT INTO projects (name, company_name, description, total_time, employee_count, status) VALUES
('Website Redesign', 'Your Company Name', 'Complete redesign of company website', 144000, 3, 'active'),
('Mobile App Development', 'Your Company Name', 'New mobile application for customers', 216000, 4, 'active'),
('Marketing Campaign Q4', 'Your Company Name', 'Fourth quarter marketing initiatives', 72000, 2, 'active')
ON CONFLICT DO NOTHING;

-- Insert sample time entries for today
INSERT INTO time_entries (user_id, start_time, end_time, duration, project_name, task_description, is_active) 
SELECT 
    u.id,
    NOW() - INTERVAL '4 hours',
    NOW() - INTERVAL '1 hour',
    10800, -- 3 hours in seconds
    'Website Redesign',
    'Working on homepage layout',
    false
FROM users u 
WHERE u.email = 'john@company.com'
ON CONFLICT DO NOTHING;

INSERT INTO time_entries (user_id, start_time, end_time, duration, project_name, task_description, is_active) 
SELECT 
    u.id,
    NOW() - INTERVAL '6 hours',
    NOW() - INTERVAL '2 hours',
    14400, -- 4 hours in seconds
    'Mobile App Development',
    'API integration work',
    false
FROM users u 
WHERE u.email = 'sarah@company.com'
ON CONFLICT DO NOTHING;

-- Insert sample tasks
INSERT INTO tasks (user_id, title, description, completed, priority, due_date)
SELECT 
    u.id,
    'Complete homepage design',
    'Finish the new homepage design mockups',
    true,
    'high',
    NOW() + INTERVAL '2 days'
FROM users u 
WHERE u.email = 'john@company.com'
ON CONFLICT DO NOTHING;

INSERT INTO tasks (user_id, title, description, completed, priority, due_date)
SELECT 
    u.id,
    'Review API documentation',
    'Review and update API documentation',
    false,
    'medium',
    NOW() + INTERVAL '3 days'
FROM users u 
WHERE u.email = 'sarah@company.com'
ON CONFLICT DO NOTHING;

-- Insert sample procrastination reports
INSERT INTO procrastination_reports (
    user_id, 
    report_date, 
    voice_agent_alerts, 
    app_switches, 
    time_wasted_minutes, 
    calls_answered, 
    calls_ignored, 
    productivity_improved,
    distracting_apps,
    productive_apps
)
SELECT 
    u.id,
    CURRENT_DATE,
    2,
    15,
    25,
    1,
    1,
    true,
    '["Instagram", "YouTube"]'::json,
    '["VS Code", "Figma"]'::json
FROM users u 
WHERE u.email = 'alex@company.com'
ON CONFLICT (user_id, report_date) DO NOTHING;

-- Update users table with recent activity
UPDATE users SET updated_at = NOW() - INTERVAL '10 minutes' WHERE email = 'john@company.com';
UPDATE users SET updated_at = NOW() - INTERVAL '5 minutes' WHERE email = 'sarah@company.com';
UPDATE users SET updated_at = NOW() - INTERVAL '2 minutes' WHERE email = 'emily@company.com';
UPDATE users SET updated_at = NOW() - INTERVAL '30 minutes' WHERE email = 'alex@company.com';
UPDATE users SET updated_at = NOW() - INTERVAL '2 hours' WHERE email = 'michael@company.com';

-- Create a function to update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_procrastination_reports_updated_at BEFORE UPDATE ON procrastination_reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Verify the setup
SELECT 'Database setup completed successfully!' as status;
SELECT 'Users created: ' || COUNT(*) as user_count FROM users;
SELECT 'Projects created: ' || COUNT(*) as project_count FROM projects;
SELECT 'Time entries created: ' || COUNT(*) as time_entry_count FROM time_entries;
SELECT 'Tasks created: ' || COUNT(*) as task_count FROM tasks;