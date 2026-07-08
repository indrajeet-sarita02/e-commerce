'use client';

import { useQuery } from '@tanstack/react-query';
import { clientApi } from '@/lib/api';
import { useState } from 'react';
import { Loader } from '@/components/shared/Loader';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { toast } from 'sonner';

export default function ContactPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['cms', 'contact'],
    queryFn: () => clientApi.get('cms/contact').json<any>(),
  });

  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await clientApi.post('contact', { json: form }).json();
      toast.success('Message sent successfully!');
      setForm({ name: '', email: '', message: '' });
    } catch {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (isLoading) return <Loader />;

  const page = data?.data;

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Contact Us' }]} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-6">{page?.title || 'Contact Us'}</h1>
          <div className="prose prose-gray max-w-none mb-8" dangerouslySetInnerHTML={{ __html: page?.content || '' }} />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Send us a message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-sm text-sm outline-none focus:border-yellow-500" required />
            <input type="email" placeholder="Your Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-sm text-sm outline-none focus:border-yellow-500" required />
            <textarea placeholder="Your Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-sm text-sm outline-none focus:border-yellow-500 min-h-[120px]" required />
            <button type="submit" disabled={sending} className="bg-[#fed700] text-gray-900 px-8 py-2.5 text-sm font-semibold uppercase hover:bg-yellow-500 transition-colors rounded-sm disabled:opacity-50">
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
