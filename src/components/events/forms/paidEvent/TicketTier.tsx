import React, { useState } from 'react';

import { DollarSign, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

interface TicketTier {
  id?: string;
  name: string;
  description?: string;
  price: number;
  quantityAvailable: number;
}
interface TicketTiersSectionProps {
  tickets: TicketTier[];
  maxAttendees: number;
  onTicketsChange: (tickets: TicketTier[]) => void;
  onOpenModal: () => void;
}

const TicketTiersSection: React.FC<TicketTiersSectionProps> = ({
  tickets,
  maxAttendees,
  onTicketsChange,
  onOpenModal,
}) => {
  const remainingTickets = Math.max(
    0,
    maxAttendees - tickets.reduce((sum, t) => sum + (t.quantityAvailable || 0), 0)
  );

  const handleRemoveTicket = (index: number) => {
    onTicketsChange(tickets.filter((_, i) => i !== index));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-blue-600" />
          Ticket Tiers
        </CardTitle>
        <CardDescription>
          Event max attendees: {maxAttendees} • Remaining tickets: {remainingTickets}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {tickets.map((ticket, index) => (
          <Card key={index} className="p-4">
            <div className="flex justify-between items-start">
              <div>
                <h5 className="font-medium">{ticket.name}</h5>
                <p className="text-sm text-muted-foreground">
                  ${ticket.price} • {ticket.quantityAvailable} available
                </p>
                {ticket.description && (
                  <p className="text-xs text-muted-foreground mt-1">{ticket.description}</p>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleRemoveTicket(index)}
                className="text-destructive hover:text-destructive h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}

        {tickets.length === 0 && (
          <div className="text-center py-8 border-2 border-dashed border-muted-foreground/25 rounded-lg">
            <p className="text-muted-foreground mb-2">No ticket tiers added yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Create different pricing tiers for your event
            </p>
          </div>
        )}

        <Button
          type="button"
          onClick={onOpenModal}
          variant="outline"
          className="w-full"
          disabled={remainingTickets <= 0}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Ticket Tier
        </Button>

        {remainingTickets <= 0 && (
          <p className="text-sm text-destructive text-center">
            All tickets allocated. Increase maximum attendees to add more tiers.
          </p>
        )}
      </CardContent>
    </Card>
  );
};
export default TicketTiersSection;
