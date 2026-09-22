import DoorSaleOrderDetails from '@/components/door-sale/DoorSaleOrderDetails';

interface OrderPageProps {
  params: Promise<{ orderId: string }>;
}

export default async function DoorSaleOrderPage({ params }: OrderPageProps) {
  const { orderId } = await params;

  return (
    <div className="min-h-screen bg-muted/30 py-10 px-4">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="bg-white dark:bg-card rounded-xl shadow-sm border p-6">
          <h1 className="text-xl font-bold mb-6">Your Tickets</h1>
          <DoorSaleOrderDetails orderId={orderId} />
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Order ID: <span className="font-mono">{orderId}</span>
        </p>
      </div>
    </div>
  );
}
