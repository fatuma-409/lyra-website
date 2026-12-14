import React from 'react';
import { notFound } from 'next/navigation';
import { createServiceSupabase } from '@/lib/supabase/server';
import DirectiveDetailClient from '@/components/DirectiveDetailClient';

export default async function DirectiveDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = createServiceSupabase();

  const { data: directive } = await supabase
    .from('directives')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .eq('visibility', 'public')
    .single();

  if (!directive) return notFound();

  return <DirectiveDetailClient directive={directive} />;
}
