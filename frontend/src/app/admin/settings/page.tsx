'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    storeName: '',
    storeEmail: '',
    phone: '',
    razorpayKeyId: '',
    razorpayKeySecret: '',
  });

  const handleSave = async (section: string) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    toast.success(`${section} saved successfully`);
    setSaving(false);
  };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>General Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Store Name"
              value={settings.storeName}
              onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
              placeholder="My Store"
            />
            <Input
              label="Store Email"
              type="email"
              value={settings.storeEmail}
              onChange={(e) => setSettings({ ...settings, storeEmail: e.target.value })}
              placeholder="store@example.com"
            />
            <Input
              label="Phone"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              placeholder="+91 1234567890"
            />
            <Button onClick={() => handleSave('General settings')} loading={saving}>Save Settings</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Payment Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Razorpay Key ID"
              value={settings.razorpayKeyId}
              onChange={(e) => setSettings({ ...settings, razorpayKeyId: e.target.value })}
            />
            <Input
              label="Razorpay Key Secret"
              type="password"
              value={settings.razorpayKeySecret}
              onChange={(e) => setSettings({ ...settings, razorpayKeySecret: e.target.value })}
            />
            <Button onClick={() => handleSave('Payment settings')} loading={saving}>Save Payment Settings</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
