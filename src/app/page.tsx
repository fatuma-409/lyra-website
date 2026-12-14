import React from 'react';
import { createServiceSupabase } from '@/lib/supabase/server';
import HomeClient from '@/components/HomeClient';

export const revalidate = 60;

export default async function HomePage() {
  const supabase = createServiceSupabase();

  const [{ data: businesses }, { data: directives }, { data: partners }] = await Promise.all([
    supabase.from('businesses').select('*').eq('is_visible', true).order('display_order'),
    supabase
      .from('directives')
      .select('id, slug, title, category, effective_date, summary')
      .eq('is_published', true)
      .eq('visibility', 'public')
      .order('publication_date', { ascending: false })
      .limit(3),
    supabase.from('partners').select('*').eq('is_visible', true).order('display_order'),
  ]);

  return (
    <HomeClient
      businesses={businesses || []}
      directives={directives || []}
      partners={partners || []}
    />
  );
}
