import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import React from 'react';

interface EventCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  points: string[];
  buttonText: string;
  onClick: () => void;
  highlightColor?: string;
  buttonBg?: string;
}

const EventCard: React.FC<EventCardProps> = ({
  icon,
  title,
  description,
  points,
  buttonText,
  onClick,
  highlightColor = 'text-green-500',
  buttonBg = 'bg-primary',
}) => {
  return (
    <Card className="relative overflow-hidden group hover:shadow-lg transition-shadow">
      <CardContent className="p-6 text-center max-sm:p-4">
        <div className="mb-4">
          {icon}
          <h3 className="text-xl font-semibold mb-2">{title}</h3>
          <p className="text-muted-foreground text-sm mb-6">{description}</p>
        </div>
        <div className="space-y-3">
          {points.map((point, index) => (
            <div key={index} className="flex items-center text-sm text-muted-foreground">
              <span
                className={`w-2 h-2 ${highlightColor.replace('text-', 'bg-')} rounded-full mr-2`}
              ></span>
              {point}
            </div>
          ))}
        </div>
        <Button onClick={onClick} className={`w-full mt-6 `}>
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  );
};

export default EventCard;
