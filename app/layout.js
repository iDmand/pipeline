import './globals.css';

export const metadata = {
  title: 'Investment Pipeline',
  description: 'A private look at the opportunities I am evaluating.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
