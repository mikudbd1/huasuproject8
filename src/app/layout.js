import './globals.css'

// Font Awesome CSS
const fontAwesomeLink = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';

// Google Fonts
const googleFontLink = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap';

export const metadata = {
  title: '花苏论坛',
  description: '花苏论坛 - 分享交流的社区',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href={googleFontLink} rel="stylesheet" />
        <link rel="stylesheet" href={fontAwesomeLink} />
      </head>
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}