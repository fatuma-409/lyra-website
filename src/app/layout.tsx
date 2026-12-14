import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Inter, Noto_Sans_Ethiopic } from 'next/font/google';
import './globals.css';
import AppShell from '@/components/AppShell';
import { createServiceSupabase } from '@/lib/supabase/server';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ['ethiopic'], variable: '--font-ethiopic' });

export const metadata: Metadata = {
  title: 'LYRA Logistics & Trading PLC | Connecting Markets. Moving the World.',
  description:
    'Integrated corporate logistics, freight forwarding, customs coordination, and international trading hub in Addis Ababa, Ethiopia.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServiceSupabase();
  const { data: businesses } = await supabase
    .from('businesses')
    .select('slug, name, type, external_url')
    .eq('is_visible', true)
    .order('display_order');

  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable} ${ethiopic.variable}`}>
      <body className="font-sans antialiased bg-[#F4F7FB] text-[#111827]">
        <AppShell businesses={businesses || []}>{children}</AppShell>
      </body>
    </html>
  );
}
