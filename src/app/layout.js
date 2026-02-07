import { Outfit } from 'next/font/google';
import './globals.css';
import StepTracker from '@/components/StepTracker';
import Navbar from '@/components/Navbar';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata = {
  title: 'EthoSync - Ethical Delivery Network',
  description: 'Aligning package prioritization with human ethical values.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={outfit.variable}>
        <Navbar />
        <StepTracker />
        <main className="container" style={{ paddingBottom: '4rem', paddingTop: '1rem' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
