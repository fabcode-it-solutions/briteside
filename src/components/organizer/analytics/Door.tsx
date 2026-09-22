import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { useDoorSales } from '@/hooks/useDoorSales';
import type { DoorTicketTier } from '@/types/doorSale';
import { DollarSign, DoorOpen, Download, Loader2, QrCode, RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

interface TierRow {
  id: string;
  name: string;
  onlinePrice: number;
  doorSalePrice: number;
  quantityAvailable: number;
}

interface DoorProps {
  eventId: string | null;
}

const Door = ({ eventId }: DoorProps) => {
  const {
    fetchConfig,
    enable,
    disable,
    regenerateQR,
    savePrices,
    configLoading,
    toggleLoading,
    savePricesLoading,
    regenerateLoading,
  } = useDoorSales();

  const [doorSalesEnabled, setDoorSalesEnabled] = useState(false);
  const [doorSalesUrl, setDoorSalesUrl] = useState<string | null>(null);
  const [doorTiers, setDoorTiers] = useState<TierRow[]>([]);

  useEffect(() => {
    if (!eventId) return;
    fetchConfig(eventId).then(config => {
      if (!config) return;
      setDoorSalesEnabled(config.event.doorSalesEnabled);
      setDoorSalesUrl(config.doorSalesUrl);
      setDoorTiers(
        config.tiers.map((t: DoorTicketTier) => ({
          id: t.id,
          name: t.name,
          onlinePrice: Number(t.price),
          doorSalePrice: t.doorSalePrice !== null ? Number(t.doorSalePrice) : Number(t.price),
          quantityAvailable: t.quantityAvailable,
        }))
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const handleToggle = async (enabled: boolean) => {
    if (!eventId) return;
    if (enabled) {
      const result = await enable(eventId);
      if (result) {
        setDoorSalesEnabled(true);
        setDoorSalesUrl(result.doorSalesUrl || null);
      }
    } else {
      const ok = await disable(eventId);
      if (ok) {
        setDoorSalesEnabled(false);
        setDoorSalesUrl(null);
      }
    }
  };

  const handleRegenerateQR = async () => {
    if (!eventId) return;
    const result = await regenerateQR(eventId);
    if (result) {
      setDoorSalesUrl(result.doorSalesUrl);
    }
  };

  const handleSavePrices = async () => {
    if (!eventId) return;
    await savePrices(
      eventId,
      doorTiers.map(t => ({ id: t.id, doorSalePrice: t.doorSalePrice }))
    );
  };

  const updateDoorTier = (index: number, value: number) => {
    setDoorTiers(prev => prev.map((t, i) => (i === index ? { ...t, doorSalePrice: value } : t)));
  };

  const qrImageUrl = doorSalesUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(doorSalesUrl)}`
    : null;

  return (
    <div className="flex gap-4 flex-col">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <DoorOpen className="h-5 w-5" />
                Door Sales
              </CardTitle>
              <CardDescription className="mt-1">
                Enable door sales to allow patrons to purchase tickets at the venue by scanning a QR
                code.
              </CardDescription>
            </div>
            <div className="flex items-center gap-3">
              {configLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              ) : (
                <span className="text-sm font-medium text-muted-foreground">
                  {doorSalesEnabled ? 'Enabled' : 'Disabled'}
                </span>
              )}
              <Switch
                checked={doorSalesEnabled}
                onCheckedChange={handleToggle}
                disabled={configLoading || toggleLoading}
              />
            </div>
          </div>
        </CardHeader>
      </Card>

      {doorSalesEnabled ? (
        <>
          {/* Door Ticket Tiers */}
          <Card>
            <CardHeader>
              <CardTitle>Door Pricing</CardTitle>
              <CardDescription>
                Adjust pricing for tickets sold at the door. These can differ from online pricing.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {doorTiers.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No ticket tiers configured for this event.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-4 gap-4 text-sm font-medium text-muted-foreground px-1">
                    <span>Tier</span>
                    <span>Online Price</span>
                    <span>Door Price</span>
                    <span>Available</span>
                  </div>
                  {doorTiers.map((tier, index) => (
                    <div key={tier.id} className="grid grid-cols-4 gap-4 items-start">
                      <div>
                        <p className="font-medium text-sm">{tier.name}</p>
                      </div>
                      <div className="text-muted-foreground text-sm pt-2">
                        {formatCurrency(tier.onlinePrice)}
                      </div>
                      <div className="relative">
                        <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="number"
                          value={tier.doorSalePrice}
                          onChange={e => updateDoorTier(index, Number(e.target.value))}
                          className="pl-8"
                          min={0}
                          step={0.01}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground pt-2">
                        {tier.quantityAvailable}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex justify-end mt-6">
                <Button
                  onClick={handleSavePrices}
                  disabled={savePricesLoading || doorTiers.length === 0}
                >
                  {savePricesLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving…
                    </>
                  ) : (
                    'Save Door Pricing'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* QR Code */}
          {doorSalesUrl ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5" />
                  Door QR Code
                </CardTitle>
                <CardDescription>
                  Save to a check-in device or print and display this QR code at your venue
                  entrance. Patrons can scan it to view door pricing and purchase tickets on their
                  phone.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                <div className="border rounded-lg p-4 bg-white">
                  <img src={qrImageUrl!} alt="Door Sales QR Code" className="w-48 h-48" />
                </div>
                <p className="text-sm text-muted-foreground text-center max-w-md break-all">
                  {doorSalesUrl}
                </p>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={handleRegenerateQR}
                    disabled={regenerateLoading}
                  >
                    {regenerateLoading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4 mr-2" />
                    )}
                    Regenerate QR
                  </Button>
                  <Button variant="outline" asChild>
                    <a href={qrImageUrl!} download={`door-qr-${eventId}.png`}>
                      <Download className="h-4 w-4 mr-2" />
                      Download QR Code
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </>
      ) : null}
    </div>
  );
};

export default Door;
