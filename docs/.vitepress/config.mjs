import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Backend Docs',
  description: 'Backend Documentation',
  themeConfig: {
    search: {
      provider: 'local',
    },
    nav: [
      { text: 'Home', link: '/' },
    ],
    sidebar: [
      {
        text: '👣 Beginner\'s Guide (เริ่มต้น)',
        items: [
          { text: '🌐 ระบบนี้ทำงานยังไง?', link: '/21-system-overview' },
          { text: '👤 ตั้งแต่ login ถึงได้ของ', link: '/22-user-journey' },
          { text: '🗺️ แต่ละไฟล์คืออะไร?', link: '/23-code-map' },
          { text: '🛡️ Security Headers (Attack Scenarios)', link: '/24-security-headers' },
          { text: '🤔 Backend คืออะไร? (ไม่ต้องรู้โค้ด)', link: '/25-backend-for-non-devs' },
          { text: '💬 Q&A 43 ข้อ (มีสารบัญ)', link: '/26-qa-easy' },
          { text: '➕ Q&A เพิ่มเติม 100 ข้อ (หมวด A-P)', link: '/27-qa-extra' },
          { text: '🎯 คำถามสัมภาษณ์ Full Stack 50 ข้อ', link: '/28-fullstack-interview' },
        ],
      },
      {
        text: 'Guide',
        items: [
          { text: 'Introduction', link: '/' },
          { text: 'Server Config & Middleware', link: '/01-server-config-middleware' },
          { text: 'Routes', link: '/02-routes' },
          { text: 'User Module', link: '/03-user-module' },
          { text: 'Product & Category Module', link: '/04-product-category-module' },
          { text: 'Cart & Stock Module', link: '/05-cart-stock-module' },
          { text: 'Order Module', link: '/06-order-module' },
          { text: 'Admin Stock Workflow', link: '/07-admin-stock-workflow' },
          { text: '❓ FAQ & Troubleshooting', link: '/08-faq-troubleshooting' },
          { text: '📖 Glossary (คำศัพท์)', link: '/09-glossary' },
          { text: '🚀 Deployment Guide', link: '/10-deployment-guide' },
          { text: '🎯 Use Case Diagram', link: '/11-use-case-diagram' },
          { text: '🗄️ ER Diagram', link: '/12-er-diagram' },
          { text: '🏗️ System Design', link: '/13-system-design-diagram' },
          { text: '⚛️ React Components', link: '/14-react-components-diagram' },
          { text: '📡 API Spec', link: '/15-api-spec' },
          { text: '📦 Data Schemas', link: '/16-data-schemas-models' },
          { text: '❓ Q&A Backend (31 ข้อ)', link: '/17-qa' },
          { text: '⚛️ Q&A Frontend (19 ข้อ)', link: '/18-qa-frontend' },
          { text: '🔗 Q&A Full-Stack (ครบวงจร)', link: '/19-qa-fullstack' },
          { text: '🧪 คู่มือทดสอบระบบ (QA Test)', link: '/20-qa-testing' },
        ],
      },
    ],
  },
})
