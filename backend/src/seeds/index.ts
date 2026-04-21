import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import config from '../config';
import User from '../models/User';
import Ticket from '../models/Ticket';
import KnowledgeBaseArticle from '../models/KnowledgeBaseArticle';
import ChatSession from '../models/ChatSession';
import CannedResponse from '../models/CannedResponse';
import SLAPolicy from '../models/SLAPolicy';

async function seed(): Promise<void> {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Ticket.deleteMany({}),
      KnowledgeBaseArticle.deleteMany({}),
      ChatSession.deleteMany({}),
      CannedResponse.deleteMany({}),
      SLAPolicy.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Create users
    const hashedPassword = await bcrypt.hash('password123', 10);

    const users = await User.insertMany([
      { name: 'Admin User', email: 'admin@example.com', password: hashedPassword, role: 'admin', department: 'Management', isOnline: true },
      { name: 'Agent Smith', email: 'agent1@example.com', password: hashedPassword, role: 'agent', department: 'Technical Support', isOnline: true },
      { name: 'Agent Johnson', email: 'agent2@example.com', password: hashedPassword, role: 'agent', department: 'Billing Support', isOnline: false },
      { name: 'John Customer', email: 'customer1@example.com', password: hashedPassword, role: 'customer', isOnline: true },
      { name: 'Jane Customer', email: 'customer2@example.com', password: hashedPassword, role: 'customer', isOnline: false },
      { name: 'Bob Customer', email: 'customer3@example.com', password: hashedPassword, role: 'customer', isOnline: false },
    ]);

    const [admin, agent1, agent2, customer1, customer2, customer3] = users;
    console.log(`Created ${users.length} users`);

    // Create SLA Policies
    const slaPolicies = await SLAPolicy.insertMany([
      { name: 'Low Priority SLA', priority: 'low', responseTime: 480, resolutionTime: 2880, isActive: true },
      { name: 'Medium Priority SLA', priority: 'medium', responseTime: 240, resolutionTime: 1440, isActive: true },
      { name: 'High Priority SLA', priority: 'high', responseTime: 60, resolutionTime: 480, isActive: true },
      { name: 'Urgent Priority SLA', priority: 'urgent', responseTime: 15, resolutionTime: 120, isActive: true },
    ]);
    console.log(`Created ${slaPolicies.length} SLA policies`);

    // Create Canned Responses
    const cannedResponses = await CannedResponse.insertMany([
      { title: 'Greeting', content: 'Hello! Thank you for contacting our support team. How can I assist you today?', category: 'General', shortcut: '/greeting', createdBy: admin._id, isGlobal: true },
      { title: 'Thank You', content: 'Thank you for your patience. Is there anything else I can help you with?', category: 'General', shortcut: '/thanks', createdBy: admin._id, isGlobal: true },
      { title: 'Escalation Notice', content: 'I am escalating this issue to our senior team for further investigation. You will receive an update within 24 hours.', category: 'General', shortcut: '/escalate', createdBy: admin._id, isGlobal: true },
      { title: 'Password Reset', content: 'To reset your password, please go to the login page and click "Forgot Password". You will receive an email with instructions to create a new password.', category: 'Account', shortcut: '/password-reset', createdBy: agent1._id, isGlobal: true },
      { title: 'Refund Process', content: 'Your refund request has been processed. Please allow 5-10 business days for the amount to appear in your account.', category: 'Billing', shortcut: '/refund', createdBy: agent2._id, isGlobal: true },
      { title: 'Bug Acknowledged', content: 'Thank you for reporting this bug. Our development team has been notified and is working on a fix. We will update you once the issue is resolved.', category: 'Technical', shortcut: '/bug-ack', createdBy: agent1._id, isGlobal: true },
      { title: 'Feature Request Noted', content: 'Thank you for your feature suggestion! We have added it to our product roadmap for consideration. We value your feedback.', category: 'General', shortcut: '/feature-noted', createdBy: admin._id, isGlobal: true },
      { title: 'Closing Ticket', content: 'If you have no further questions, I will be closing this ticket. Feel free to reopen it or create a new one if you need additional help.', category: 'General', shortcut: '/closing', createdBy: admin._id, isGlobal: true },
      { title: 'Working Hours', content: 'Our support team is available Monday-Friday, 9 AM to 6 PM EST. For urgent issues outside these hours, please use our live chat.', category: 'General', shortcut: '/hours', createdBy: admin._id, isGlobal: true },
      { title: 'Documentation Link', content: 'You can find detailed documentation and guides in our Knowledge Base at the Help Center. This might help resolve your issue quickly.', category: 'Technical', shortcut: '/docs', createdBy: agent1._id, isGlobal: true },
    ]);
    console.log(`Created ${cannedResponses.length} canned responses`);

    // Create Knowledge Base Articles
    const kbArticles = await KnowledgeBaseArticle.insertMany([
      {
        title: 'Getting Started with Our Platform',
        slug: 'getting-started',
        content: '# Getting Started\n\nWelcome to our platform! This guide will help you set up your account and get started.\n\n## Step 1: Create an Account\nVisit our signup page and fill in your details.\n\n## Step 2: Verify Your Email\nCheck your inbox for a verification email.\n\n## Step 3: Complete Your Profile\nAdd your company details and preferences.\n\n## Step 4: Explore Features\nTake a tour of our dashboard and key features.',
        excerpt: 'A comprehensive guide to getting started with our platform.',
        category: 'Getting Started',
        tags: ['onboarding', 'setup', 'beginner'],
        author: admin._id,
        status: 'published',
        viewCount: 1523,
        helpfulCount: 234,
        notHelpfulCount: 12,
      },
      {
        title: 'How to Reset Your Password',
        slug: 'reset-password',
        content: '# Password Reset Guide\n\n## Forgot Password\n1. Click "Forgot Password" on the login page\n2. Enter your registered email\n3. Check your inbox for the reset link\n4. Create a new password (minimum 8 characters)\n\n## Change Password\n1. Go to Settings > Security\n2. Enter current password\n3. Enter new password\n4. Confirm and save',
        excerpt: 'Learn how to reset or change your password easily.',
        category: 'FAQ',
        tags: ['password', 'security', 'account'],
        author: agent1._id,
        status: 'published',
        viewCount: 892,
        helpfulCount: 167,
        notHelpfulCount: 5,
      },
      {
        title: 'Understanding Billing and Invoices',
        slug: 'billing-invoices',
        content: '# Billing & Invoices\n\n## Billing Cycle\nBilling occurs on the 1st of each month.\n\n## Payment Methods\nWe accept credit cards, PayPal, and bank transfers.\n\n## Viewing Invoices\nNavigate to Settings > Billing > Invoice History.\n\n## Refund Policy\nRefunds are processed within 5-10 business days.',
        excerpt: 'Everything you need to know about billing, invoices, and payments.',
        category: 'FAQ',
        tags: ['billing', 'invoices', 'payment'],
        author: agent2._id,
        status: 'published',
        viewCount: 654,
        helpfulCount: 89,
        notHelpfulCount: 8,
      },
      {
        title: 'Troubleshooting Login Issues',
        slug: 'troubleshoot-login',
        content: '# Login Troubleshooting\n\n## Common Issues\n\n### Incorrect Password\n- Try resetting your password\n- Check caps lock\n\n### Account Locked\n- Wait 30 minutes or contact support\n\n### Browser Issues\n- Clear cache and cookies\n- Try incognito mode\n- Update your browser\n\n### Two-Factor Authentication\n- Use backup codes if you lost your device\n- Contact support for account recovery',
        excerpt: 'Solutions for common login problems and account access issues.',
        category: 'Troubleshooting',
        tags: ['login', 'troubleshooting', 'access'],
        author: agent1._id,
        status: 'published',
        viewCount: 1201,
        helpfulCount: 198,
        notHelpfulCount: 15,
      },
      {
        title: 'API Documentation Overview',
        slug: 'api-docs-overview',
        content: '# API Documentation\n\n## Authentication\nAll API requests require a Bearer token.\n\n```\nAuthorization: Bearer YOUR_TOKEN\n```\n\n## Base URL\n```\nhttps://api.example.com/v1\n```\n\n## Rate Limits\n- 100 requests per minute for standard plans\n- 1000 requests per minute for enterprise plans\n\n## Endpoints\n- GET /users - List users\n- POST /tickets - Create ticket\n- GET /tickets/:id - Get ticket details',
        excerpt: 'Overview of our REST API endpoints and authentication.',
        category: 'API Docs',
        tags: ['api', 'development', 'integration'],
        author: admin._id,
        status: 'published',
        viewCount: 445,
        helpfulCount: 76,
        notHelpfulCount: 3,
      },
      {
        title: 'Setting Up Email Notifications',
        slug: 'email-notifications',
        content: '# Email Notifications\n\n## Configuration\n1. Go to Settings > Notifications\n2. Toggle email notifications on/off\n3. Choose notification types:\n   - Ticket updates\n   - New messages\n   - Status changes\n   - Weekly reports\n\n## Email Preferences\n- Instant notifications\n- Daily digest\n- Weekly summary',
        excerpt: 'Configure email notifications to stay updated on your tickets.',
        category: 'Getting Started',
        tags: ['email', 'notifications', 'settings'],
        author: agent1._id,
        status: 'published',
        viewCount: 321,
        helpfulCount: 45,
        notHelpfulCount: 2,
      },
      {
        title: 'Integration Guide: Slack',
        slug: 'slack-integration',
        content: '# Slack Integration\n\n## Setup\n1. Install our Slack app from the marketplace\n2. Authorize the connection\n3. Select channels for notifications\n\n## Features\n- Receive ticket notifications in Slack\n- Create tickets from Slack messages\n- Update ticket status from Slack\n\n## Commands\n- `/helpdesk create` - Create a new ticket\n- `/helpdesk status TK-0001` - Check ticket status',
        excerpt: 'Integrate your helpdesk with Slack for seamless communication.',
        category: 'API Docs',
        tags: ['slack', 'integration', 'automation'],
        author: admin._id,
        status: 'published',
        viewCount: 278,
        helpfulCount: 52,
        notHelpfulCount: 4,
      },
      {
        title: 'Mobile App Setup Guide',
        slug: 'mobile-app-setup',
        content: '# Mobile App\n\n## Download\n- iOS: App Store\n- Android: Google Play Store\n\n## Login\nUse the same credentials as the web app.\n\n## Features\n- View and manage tickets\n- Live chat with customers\n- Push notifications\n- Offline access to knowledge base\n\n## Troubleshooting\n- Ensure you have the latest version\n- Check network connection\n- Clear app cache if issues persist',
        excerpt: 'Set up and use our mobile app for on-the-go support.',
        category: 'Getting Started',
        tags: ['mobile', 'app', 'setup'],
        author: agent2._id,
        status: 'published',
        viewCount: 189,
        helpfulCount: 34,
        notHelpfulCount: 6,
      },
      {
        title: 'Data Export and Backup',
        slug: 'data-export',
        content: '# Data Export & Backup\n\n## Export Options\n- CSV export for tickets\n- JSON export for all data\n- PDF reports\n\n## How to Export\n1. Go to Settings > Data\n2. Select export format\n3. Choose date range\n4. Click Export\n\n## Automatic Backups\n- Daily backups at 2 AM UTC\n- 30-day retention\n- Enterprise: custom backup schedules',
        excerpt: 'Learn how to export your data and manage backups.',
        category: 'FAQ',
        tags: ['export', 'backup', 'data'],
        author: admin._id,
        status: 'published',
        viewCount: 156,
        helpfulCount: 28,
        notHelpfulCount: 1,
      },
      {
        title: 'Security Best Practices',
        slug: 'security-best-practices',
        content: '# Security Best Practices\n\n## Password Security\n- Use strong, unique passwords\n- Enable two-factor authentication\n- Change passwords regularly\n\n## Account Security\n- Review login history\n- Set up IP whitelisting\n- Configure session timeouts\n\n## Data Protection\n- All data encrypted at rest (AES-256)\n- TLS 1.3 for data in transit\n- SOC 2 Type II certified',
        excerpt: 'Security guidelines and best practices for your account.',
        category: 'Troubleshooting',
        tags: ['security', 'best-practices', '2fa'],
        author: admin._id,
        status: 'draft',
        viewCount: 0,
        helpfulCount: 0,
        notHelpfulCount: 0,
      },
    ]);
    console.log(`Created ${kbArticles.length} knowledge base articles`);

    // Create Tickets
    const now = new Date();
    const daysAgo = (d: number): Date => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

    const ticketsData = [
      { ticketNumber: 'TK-0001', subject: 'Cannot login to my account', description: 'I am unable to login. It says invalid credentials but I am sure my password is correct.', status: 'resolved', priority: 'high', category: 'technical', channel: 'web', customer: customer1._id, assignedAgent: agent1._id, department: 'Technical Support', tags: ['login', 'urgent'], satisfactionRating: 5, satisfactionComment: 'Great support!', slaDeadline: daysAgo(-1), createdAt: daysAgo(15), messages: [{ sender: customer1._id, content: 'I am unable to login. It says invalid credentials but I am sure my password is correct.', type: 'reply', attachments: [], createdAt: daysAgo(15) }, { sender: agent1._id, content: 'Let me check your account. Could you try clearing your browser cache?', type: 'reply', attachments: [], createdAt: daysAgo(14) }, { sender: customer1._id, content: 'That worked! Thank you so much!', type: 'reply', attachments: [], createdAt: daysAgo(14) }, { sender: agent1._id, content: 'Resolved - browser cache issue', type: 'internal_note', attachments: [], createdAt: daysAgo(14) }] },
      { ticketNumber: 'TK-0002', subject: 'Billing discrepancy on invoice #1234', description: 'I was charged $99 instead of $49 for my plan.', status: 'in_progress', priority: 'high', category: 'billing', channel: 'email', customer: customer2._id, assignedAgent: agent2._id, department: 'Billing Support', tags: ['billing', 'overcharge'], slaDeadline: daysAgo(-2), createdAt: daysAgo(10), messages: [{ sender: customer2._id, content: 'I was charged $99 instead of $49 for my plan.', type: 'reply', attachments: [], createdAt: daysAgo(10) }, { sender: agent2._id, content: 'I can see the discrepancy. Let me process a partial refund for you.', type: 'reply', attachments: [], createdAt: daysAgo(9) }] },
      { ticketNumber: 'TK-0003', subject: 'Feature request: Dark mode', description: 'Would love to have a dark mode option for the dashboard.', status: 'open', priority: 'low', category: 'feature_request', channel: 'web', customer: customer1._id, tags: ['feature', 'ui'], slaDeadline: daysAgo(-10), createdAt: daysAgo(20), messages: [{ sender: customer1._id, content: 'Would love to have a dark mode option for the dashboard.', type: 'reply', attachments: [], createdAt: daysAgo(20) }] },
      { ticketNumber: 'TK-0004', subject: 'API rate limit too low', description: 'Our application needs more than 100 requests per minute.', status: 'waiting', priority: 'medium', category: 'technical', channel: 'web', customer: customer3._id, assignedAgent: agent1._id, department: 'Technical Support', tags: ['api', 'rate-limit'], slaDeadline: daysAgo(-3), createdAt: daysAgo(7), messages: [{ sender: customer3._id, content: 'Our application needs more than 100 requests per minute.', type: 'reply', attachments: [], createdAt: daysAgo(7) }, { sender: agent1._id, content: 'I can upgrade your plan to enterprise for higher limits. Would you like me to proceed?', type: 'reply', attachments: [], createdAt: daysAgo(6) }] },
      { ticketNumber: 'TK-0005', subject: 'Bug: Export CSV has wrong encoding', description: 'When I export tickets to CSV, special characters are garbled.', status: 'open', priority: 'medium', category: 'bug', channel: 'web', customer: customer2._id, assignedAgent: agent1._id, department: 'Technical Support', tags: ['bug', 'export'], slaDeadline: daysAgo(-5), createdAt: daysAgo(5), messages: [{ sender: customer2._id, content: 'When I export tickets to CSV, special characters are garbled.', type: 'reply', attachments: [], createdAt: daysAgo(5) }] },
      { ticketNumber: 'TK-0006', subject: 'How to integrate with Zapier?', description: 'I would like to connect your platform with Zapier for automation.', status: 'resolved', priority: 'low', category: 'general', channel: 'chat', customer: customer1._id, assignedAgent: agent1._id, tags: ['integration', 'zapier'], satisfactionRating: 4, slaDeadline: daysAgo(-1), createdAt: daysAgo(12), messages: [{ sender: customer1._id, content: 'I would like to connect your platform with Zapier for automation.', type: 'reply', attachments: [], createdAt: daysAgo(12) }, { sender: agent1._id, content: 'We have a Zapier integration! Go to Settings > Integrations > Zapier and follow the steps.', type: 'reply', attachments: [], createdAt: daysAgo(11) }, { sender: customer1._id, content: 'Perfect, got it working. Thanks!', type: 'reply', attachments: [], createdAt: daysAgo(11) }] },
      { ticketNumber: 'TK-0007', subject: 'Account suspended without notice', description: 'My account was suspended and I did not receive any notification.', status: 'in_progress', priority: 'urgent', category: 'general', channel: 'phone', customer: customer3._id, assignedAgent: agent2._id, department: 'Management', tags: ['account', 'urgent', 'suspension'], slaDeadline: daysAgo(0), createdAt: daysAgo(1), messages: [{ sender: customer3._id, content: 'My account was suspended and I did not receive any notification.', type: 'reply', attachments: [], createdAt: daysAgo(1) }, { sender: agent2._id, content: 'I apologize for the inconvenience. Let me look into this immediately.', type: 'reply', attachments: [], createdAt: daysAgo(1) }, { sender: agent2._id, content: 'Account flagged by fraud detection. Need admin review.', type: 'internal_note', attachments: [], createdAt: daysAgo(1) }] },
      { ticketNumber: 'TK-0008', subject: 'Need to downgrade my plan', description: 'I want to switch from enterprise to standard plan.', status: 'closed', priority: 'low', category: 'billing', channel: 'web', customer: customer2._id, assignedAgent: agent2._id, department: 'Billing Support', tags: ['billing', 'downgrade'], satisfactionRating: 3, satisfactionComment: 'Took a while but got resolved.', slaDeadline: daysAgo(-5), createdAt: daysAgo(25), messages: [{ sender: customer2._id, content: 'I want to switch from enterprise to standard plan.', type: 'reply', attachments: [], createdAt: daysAgo(25) }, { sender: agent2._id, content: 'I have processed your downgrade. Changes take effect next billing cycle.', type: 'reply', attachments: [], createdAt: daysAgo(24) }] },
      { ticketNumber: 'TK-0009', subject: 'Slow page loading times', description: 'The dashboard takes 10+ seconds to load.', status: 'open', priority: 'high', category: 'bug', channel: 'web', customer: customer1._id, tags: ['performance', 'bug'], slaDeadline: daysAgo(-1), createdAt: daysAgo(2), messages: [{ sender: customer1._id, content: 'The dashboard takes 10+ seconds to load.', type: 'reply', attachments: [], createdAt: daysAgo(2) }] },
      { ticketNumber: 'TK-0010', subject: 'Data export taking too long', description: 'Trying to export 6 months of data and it times out.', status: 'in_progress', priority: 'medium', category: 'technical', channel: 'web', customer: customer3._id, assignedAgent: agent1._id, department: 'Technical Support', tags: ['export', 'performance'], slaDeadline: daysAgo(-3), createdAt: daysAgo(4), messages: [{ sender: customer3._id, content: 'Trying to export 6 months of data and it times out.', type: 'reply', attachments: [], createdAt: daysAgo(4) }, { sender: agent1._id, content: 'We are working on optimizing the export for large datasets. In the meantime, try exporting in smaller date ranges.', type: 'reply', attachments: [], createdAt: daysAgo(3) }] },
      { ticketNumber: 'TK-0011', subject: 'Two-factor authentication not working', description: 'The 2FA codes from my authenticator app are not being accepted.', status: 'resolved', priority: 'high', category: 'technical', channel: 'web', customer: customer2._id, assignedAgent: agent1._id, department: 'Technical Support', tags: ['2fa', 'security'], satisfactionRating: 5, satisfactionComment: 'Quick and effective resolution!', slaDeadline: daysAgo(-2), createdAt: daysAgo(8), messages: [{ sender: customer2._id, content: 'The 2FA codes from my authenticator app are not being accepted.', type: 'reply', attachments: [], createdAt: daysAgo(8) }, { sender: agent1._id, content: 'This usually happens when device time is out of sync. Please check your device time settings.', type: 'reply', attachments: [], createdAt: daysAgo(7) }, { sender: customer2._id, content: 'That was it! Clock was off by 2 minutes. Working now.', type: 'reply', attachments: [], createdAt: daysAgo(7) }] },
      { ticketNumber: 'TK-0012', subject: 'Request for team collaboration features', description: 'We need shared ticket views and team assignments.', status: 'open', priority: 'medium', category: 'feature_request', channel: 'email', customer: customer1._id, tags: ['feature', 'collaboration'], slaDeadline: daysAgo(-5), createdAt: daysAgo(18), messages: [{ sender: customer1._id, content: 'We need shared ticket views and team assignments.', type: 'reply', attachments: [], createdAt: daysAgo(18) }] },
      { ticketNumber: 'TK-0013', subject: 'Invoice not received for October', description: 'I have not received my invoice for October billing cycle.', status: 'closed', priority: 'medium', category: 'billing', channel: 'email', customer: customer3._id, assignedAgent: agent2._id, department: 'Billing Support', tags: ['billing', 'invoice'], satisfactionRating: 4, slaDeadline: daysAgo(-5), createdAt: daysAgo(22), messages: [{ sender: customer3._id, content: 'I have not received my invoice for October billing cycle.', type: 'reply', attachments: [], createdAt: daysAgo(22) }, { sender: agent2._id, content: 'I have resent the invoice to your email. Please check your spam folder as well.', type: 'reply', attachments: [], createdAt: daysAgo(21) }] },
      { ticketNumber: 'TK-0014', subject: 'Webhook delivery failures', description: 'Our webhook endpoint is not receiving payloads from your system.', status: 'in_progress', priority: 'high', category: 'technical', channel: 'web', customer: customer3._id, assignedAgent: agent1._id, department: 'Technical Support', tags: ['webhook', 'api', 'integration'], slaDeadline: daysAgo(-1), slaBreached: true, createdAt: daysAgo(3), messages: [{ sender: customer3._id, content: 'Our webhook endpoint is not receiving payloads from your system.', type: 'reply', attachments: [], createdAt: daysAgo(3) }, { sender: agent1._id, content: 'Checking webhook delivery logs. Can you confirm your endpoint URL and that it returns 200 status?', type: 'reply', attachments: [], createdAt: daysAgo(2) }, { sender: customer3._id, content: 'URL is correct and returns 200 for test requests.', type: 'reply', attachments: [], createdAt: daysAgo(2) }] },
      { ticketNumber: 'TK-0015', subject: 'Mobile app crashing on Android', description: 'The mobile app crashes when opening ticket details on Android 14.', status: 'open', priority: 'urgent', category: 'bug', channel: 'web', customer: customer1._id, tags: ['mobile', 'bug', 'android'], slaDeadline: daysAgo(0), createdAt: daysAgo(1), messages: [{ sender: customer1._id, content: 'The mobile app crashes when opening ticket details on Android 14.', type: 'reply', attachments: [], createdAt: daysAgo(1) }] },
      { ticketNumber: 'TK-0016', subject: 'Custom email template setup', description: 'How do I customize the email templates for ticket notifications?', status: 'resolved', priority: 'low', category: 'general', channel: 'chat', customer: customer2._id, assignedAgent: agent1._id, tags: ['email', 'customization'], satisfactionRating: 4, slaDeadline: daysAgo(-5), createdAt: daysAgo(14), messages: [{ sender: customer2._id, content: 'How do I customize the email templates for ticket notifications?', type: 'reply', attachments: [], createdAt: daysAgo(14) }, { sender: agent1._id, content: 'You can customize templates under Settings > Email > Templates. We have a drag-and-drop editor.', type: 'reply', attachments: [], createdAt: daysAgo(13) }] },
      { ticketNumber: 'TK-0017', subject: 'Bulk import of users failing', description: 'CSV import of 500 users keeps timing out.', status: 'waiting', priority: 'medium', category: 'technical', channel: 'web', customer: customer3._id, assignedAgent: agent1._id, department: 'Technical Support', tags: ['import', 'bulk', 'users'], slaDeadline: daysAgo(-2), createdAt: daysAgo(6), messages: [{ sender: customer3._id, content: 'CSV import of 500 users keeps timing out.', type: 'reply', attachments: [], createdAt: daysAgo(6) }, { sender: agent1._id, content: 'Try splitting into batches of 100 users. We are working on improving the import limit.', type: 'reply', attachments: [], createdAt: daysAgo(5) }, { sender: customer3._id, content: 'Batches of 100 work but very inconvenient. When will the fix be ready?', type: 'reply', attachments: [], createdAt: daysAgo(5) }] },
      { ticketNumber: 'TK-0018', subject: 'SSO integration with Okta', description: 'We need to set up SSO via Okta for our organization.', status: 'open', priority: 'medium', category: 'technical', channel: 'email', customer: customer1._id, assignedAgent: agent1._id, department: 'Technical Support', tags: ['sso', 'okta', 'enterprise'], slaDeadline: daysAgo(-3), createdAt: daysAgo(4), messages: [{ sender: customer1._id, content: 'We need to set up SSO via Okta for our organization.', type: 'reply', attachments: [], createdAt: daysAgo(4) }] },
      { ticketNumber: 'TK-0019', subject: 'Delete my account', description: 'Please delete my account and all associated data.', status: 'in_progress', priority: 'medium', category: 'general', channel: 'web', customer: customer2._id, assignedAgent: agent2._id, department: 'Management', tags: ['account', 'deletion', 'gdpr'], slaDeadline: daysAgo(-2), createdAt: daysAgo(3), messages: [{ sender: customer2._id, content: 'Please delete my account and all associated data.', type: 'reply', attachments: [], createdAt: daysAgo(3) }, { sender: agent2._id, content: 'I understand your request. Per GDPR, we will process this within 30 days. Could you confirm by replying with "CONFIRM DELETE"?', type: 'reply', attachments: [], createdAt: daysAgo(2) }] },
      { ticketNumber: 'TK-0020', subject: 'Report generation not working', description: 'The monthly report generation throws an error.', status: 'open', priority: 'high', category: 'bug', channel: 'web', customer: customer3._id, tags: ['bug', 'reports'], slaDeadline: daysAgo(0), createdAt: daysAgo(1), messages: [{ sender: customer3._id, content: 'The monthly report generation throws an error.', type: 'reply', attachments: [], createdAt: daysAgo(1) }] },
      { ticketNumber: 'TK-0021', subject: 'Need API access for development', description: 'How do I get API keys for development purposes?', status: 'closed', priority: 'low', category: 'general', channel: 'web', customer: customer1._id, assignedAgent: agent1._id, tags: ['api', 'development'], satisfactionRating: 5, satisfactionComment: 'Excellent documentation!', slaDeadline: daysAgo(-5), createdAt: daysAgo(16), messages: [{ sender: customer1._id, content: 'How do I get API keys for development purposes?', type: 'reply', attachments: [], createdAt: daysAgo(16) }, { sender: agent1._id, content: 'Go to Settings > API > Generate Key. I have also shared our API documentation link.', type: 'reply', attachments: [], createdAt: daysAgo(15) }] },
      { ticketNumber: 'TK-0022', subject: 'Chat widget not loading on our site', description: 'The embedded chat widget shows a blank box on our website.', status: 'in_progress', priority: 'high', category: 'technical', channel: 'web', customer: customer2._id, assignedAgent: agent1._id, department: 'Technical Support', tags: ['chat', 'widget', 'embed'], slaDeadline: daysAgo(-1), createdAt: daysAgo(2), messages: [{ sender: customer2._id, content: 'The embedded chat widget shows a blank box on our website.', type: 'reply', attachments: [], createdAt: daysAgo(2) }, { sender: agent1._id, content: 'This might be a CSP issue. Can you share your Content-Security-Policy header?', type: 'reply', attachments: [], createdAt: daysAgo(1) }] },
      { ticketNumber: 'TK-0023', subject: 'Notification sound not working', description: 'I do not hear notification sounds when new tickets arrive.', status: 'open', priority: 'low', category: 'bug', channel: 'web', customer: customer3._id, tags: ['notifications', 'audio', 'bug'], slaDeadline: daysAgo(-10), createdAt: daysAgo(9), messages: [{ sender: customer3._id, content: 'I do not hear notification sounds when new tickets arrive.', type: 'reply', attachments: [], createdAt: daysAgo(9) }] },
      { ticketNumber: 'TK-0024', subject: 'Upgrade to enterprise plan', description: 'We would like to upgrade our team to the enterprise plan.', status: 'resolved', priority: 'medium', category: 'billing', channel: 'phone', customer: customer1._id, assignedAgent: agent2._id, department: 'Billing Support', tags: ['billing', 'upgrade', 'enterprise'], satisfactionRating: 5, slaDeadline: daysAgo(-5), createdAt: daysAgo(11), messages: [{ sender: customer1._id, content: 'We would like to upgrade our team to the enterprise plan.', type: 'reply', attachments: [], createdAt: daysAgo(11) }, { sender: agent2._id, content: 'I have upgraded your plan. The new features are now available. Your next invoice will reflect the change.', type: 'reply', attachments: [], createdAt: daysAgo(10) }] },
      { ticketNumber: 'TK-0025', subject: 'Multi-language support request', description: 'When will multi-language support be available?', status: 'open', priority: 'low', category: 'feature_request', channel: 'web', customer: customer2._id, tags: ['feature', 'i18n', 'language'], slaDeadline: daysAgo(-10), createdAt: daysAgo(13), messages: [{ sender: customer2._id, content: 'When will multi-language support be available?', type: 'reply', attachments: [], createdAt: daysAgo(13) }] },
    ];

    await Ticket.insertMany(ticketsData);
    console.log(`Created ${ticketsData.length} tickets`);

    // Create Chat Sessions
    const chatSessionsData = [
      {
        customer: customer1._id,
        agent: agent1._id,
        status: 'closed',
        department: 'Technical Support',
        rating: 5,
        ratingComment: 'Very helpful!',
        startedAt: daysAgo(10),
        endedAt: daysAgo(10),
        messages: [
          { sender: customer1._id, content: 'Chat started', type: 'system', createdAt: daysAgo(10) },
          { sender: agent1._id, content: 'Agent joined the chat', type: 'system', createdAt: daysAgo(10) },
          { sender: customer1._id, content: 'Hi, I need help with my account settings.', type: 'text', createdAt: daysAgo(10) },
          { sender: agent1._id, content: 'Hello! Thank you for contacting our support team. How can I assist you today?', type: 'canned', createdAt: daysAgo(10) },
          { sender: customer1._id, content: 'I want to change my email address.', type: 'text', createdAt: daysAgo(10) },
          { sender: agent1._id, content: 'Sure! Go to Settings > Profile > Email. You will need to verify the new email.', type: 'text', createdAt: daysAgo(10) },
          { sender: customer1._id, content: 'Got it, thanks!', type: 'text', createdAt: daysAgo(10) },
          { sender: agent1._id, content: 'Chat ended', type: 'system', createdAt: daysAgo(10) },
        ],
      },
      {
        customer: customer2._id,
        agent: agent2._id,
        status: 'closed',
        department: 'Billing Support',
        rating: 4,
        startedAt: daysAgo(8),
        endedAt: daysAgo(8),
        messages: [
          { sender: customer2._id, content: 'Chat started', type: 'system', createdAt: daysAgo(8) },
          { sender: agent2._id, content: 'Agent joined the chat', type: 'system', createdAt: daysAgo(8) },
          { sender: customer2._id, content: 'I have a question about my last invoice.', type: 'text', createdAt: daysAgo(8) },
          { sender: agent2._id, content: 'Of course, I would be happy to help. What is your account number?', type: 'text', createdAt: daysAgo(8) },
          { sender: customer2._id, content: 'ACC-12345', type: 'text', createdAt: daysAgo(8) },
          { sender: agent2._id, content: 'I see your invoice. The $10 extra charge is for the add-on you activated on the 15th.', type: 'text', createdAt: daysAgo(8) },
          { sender: customer2._id, content: 'Ah I see, thank you for clarifying.', type: 'text', createdAt: daysAgo(8) },
          { sender: agent2._id, content: 'Chat ended', type: 'system', createdAt: daysAgo(8) },
        ],
      },
      {
        customer: customer3._id,
        agent: agent1._id,
        status: 'closed',
        department: 'Technical Support',
        rating: 5,
        ratingComment: 'Resolved my issue in minutes!',
        startedAt: daysAgo(5),
        endedAt: daysAgo(5),
        messages: [
          { sender: customer3._id, content: 'Chat started', type: 'system', createdAt: daysAgo(5) },
          { sender: agent1._id, content: 'Agent joined the chat', type: 'system', createdAt: daysAgo(5) },
          { sender: customer3._id, content: 'My API calls keep returning 429 errors.', type: 'text', createdAt: daysAgo(5) },
          { sender: agent1._id, content: 'That indicates rate limiting. How many requests per minute are you making?', type: 'text', createdAt: daysAgo(5) },
          { sender: customer3._id, content: 'About 150/min', type: 'text', createdAt: daysAgo(5) },
          { sender: agent1._id, content: 'Your plan allows 100/min. I can temporarily increase your limit while we discuss an upgrade.', type: 'text', createdAt: daysAgo(5) },
          { sender: customer3._id, content: 'That would be great, thanks!', type: 'text', createdAt: daysAgo(5) },
          { sender: agent1._id, content: 'Done! Your limit is now 200/min for the next 7 days.', type: 'text', createdAt: daysAgo(5) },
          { sender: agent1._id, content: 'Chat ended', type: 'system', createdAt: daysAgo(5) },
        ],
      },
      {
        customer: customer1._id,
        agent: agent2._id,
        status: 'closed',
        department: 'Billing Support',
        rating: 3,
        ratingComment: 'Got the answer but had to wait.',
        startedAt: daysAgo(3),
        endedAt: daysAgo(3),
        messages: [
          { sender: customer1._id, content: 'Chat started', type: 'system', createdAt: daysAgo(3) },
          { sender: agent2._id, content: 'Agent joined the chat', type: 'system', createdAt: daysAgo(3) },
          { sender: customer1._id, content: 'Can I get an annual billing discount?', type: 'text', createdAt: daysAgo(3) },
          { sender: agent2._id, content: 'Yes! Annual billing gives you 20% off. Would you like me to switch your plan?', type: 'text', createdAt: daysAgo(3) },
          { sender: customer1._id, content: 'Yes please!', type: 'text', createdAt: daysAgo(3) },
          { sender: agent2._id, content: 'Done! Your plan has been switched to annual billing with 20% discount.', type: 'text', createdAt: daysAgo(3) },
          { sender: agent2._id, content: 'Chat ended', type: 'system', createdAt: daysAgo(3) },
        ],
      },
      {
        customer: customer2._id,
        agent: agent1._id,
        status: 'closed',
        department: 'Technical Support',
        startedAt: daysAgo(2),
        endedAt: daysAgo(2),
        messages: [
          { sender: customer2._id, content: 'Chat started', type: 'system', createdAt: daysAgo(2) },
          { sender: agent1._id, content: 'Agent joined the chat', type: 'system', createdAt: daysAgo(2) },
          { sender: customer2._id, content: 'Is there an API endpoint for bulk ticket creation?', type: 'text', createdAt: daysAgo(2) },
          { sender: agent1._id, content: 'Yes! Use POST /api/v1/tickets/bulk with an array of ticket objects in the request body.', type: 'text', createdAt: daysAgo(2) },
          { sender: customer2._id, content: 'Perfect, thanks!', type: 'text', createdAt: daysAgo(2) },
          { sender: agent1._id, content: 'Chat ended', type: 'system', createdAt: daysAgo(2) },
        ],
      },
      {
        customer: customer3._id,
        agent: agent2._id,
        status: 'closed',
        department: 'Billing Support',
        rating: 4,
        startedAt: daysAgo(1),
        endedAt: daysAgo(1),
        messages: [
          { sender: customer3._id, content: 'Chat started', type: 'system', createdAt: daysAgo(1) },
          { sender: agent2._id, content: 'Agent joined the chat', type: 'system', createdAt: daysAgo(1) },
          { sender: customer3._id, content: 'I need to add more users to my plan.', type: 'text', createdAt: daysAgo(1) },
          { sender: agent2._id, content: 'How many additional users do you need?', type: 'text', createdAt: daysAgo(1) },
          { sender: customer3._id, content: '10 more', type: 'text', createdAt: daysAgo(1) },
          { sender: agent2._id, content: 'I have added 10 user seats to your plan. Each additional user is $5/month.', type: 'text', createdAt: daysAgo(1) },
          { sender: customer3._id, content: 'Great, thank you!', type: 'text', createdAt: daysAgo(1) },
          { sender: agent2._id, content: 'Chat ended', type: 'system', createdAt: daysAgo(1) },
        ],
      },
      {
        customer: customer1._id,
        status: 'waiting',
        department: 'Technical Support',
        startedAt: new Date(),
        messages: [
          { sender: customer1._id, content: 'Chat started', type: 'system', createdAt: new Date() },
          { sender: customer1._id, content: 'Hello, I need help with the API authentication.', type: 'text', createdAt: new Date() },
        ],
      },
    ];

    await ChatSession.insertMany(chatSessionsData);
    console.log(`Created ${chatSessionsData.length} chat sessions`);

    console.log('\n✅ Seed completed successfully!');
    console.log('\nTest credentials:');
    console.log('  Admin:    admin@example.com / password123');
    console.log('  Agent 1:  agent1@example.com / password123');
    console.log('  Agent 2:  agent2@example.com / password123');
    console.log('  Customer: customer1@example.com / password123');
    console.log('  Customer: customer2@example.com / password123');
    console.log('  Customer: customer3@example.com / password123');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
