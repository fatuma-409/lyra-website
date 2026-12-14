import React from 'react';
import { notFound } from 'next/navigation';
import { createServiceSupabase } from '@/lib/supabase/server';
import BusinessDetailClient from '@/components/BusinessDetailClient';

export default async function BusinessDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = createServiceSupabase();

  const [{ data: business }, { data: allBusinesses }] = await Promise.all([
    supabase.from('businesses').select('*').eq('slug', slug).eq('is_visible', true).single(),
    supabase.from('businesses').select('id, name').eq('is_visible', true).order('display_order'),
  ]);

  if (!business) return notFound();

  return <BusinessDetailClient business={business} allBusinesses={allBusinesses || []} />;
}
