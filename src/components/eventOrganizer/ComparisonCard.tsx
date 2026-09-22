import { CheckCircle } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';

interface ComparisonCardProps {
  title: string;
  price: string;
  subtitle: string;
  features: string[];
  highlighted?: boolean;
  recommended?: boolean;
}

export const ComparisonCard = ({
  title,
  price,
  subtitle,
  features,
  highlighted = false,
  recommended = false,
}: ComparisonCardProps) => {
  return (
    <Card
      className={`relative overflow-hidden ${
        highlighted ? 'border-2 border-primary' : 'opacity-75'
      }`}
    >
      {highlighted && <div className="absolute top-0 left-0 right-0 h-1 bg-primary" />}

      <CardContent className="p-6">
        <div className="text-center space-y-3">
          {recommended ? (
            <div className="inline-flex items-center gap-2 bg-primary/10  text-primary dark:text-white px-3 py-1 rounded-full text-xs font-medium">
              Recommended
            </div>
          ) : (
            <div className="h-6" />
          )}

          <h3 className={`text-xl font-bold ${highlighted ? '' : 'text-muted-foreground'}`}>
            {title}
          </h3>

          <div
            className={`text-5xl font-bold ${
              highlighted ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            {price}
          </div>

          <div className="text-sm text-muted-foreground">{subtitle}</div>

          <div
            className={`pt-3 space-y-2 text-left text-sm ${
              highlighted ? '' : 'text-muted-foreground'
            }`}
          >
            {features.map(feature => (
              <div key={feature} className="flex items-center gap-2">
                {highlighted ? (
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white flex-shrink-0" />
                ) : (
                  <span className="h-4 w-4 flex items-center justify-center text-destructive flex-shrink-0">
                    ✕
                  </span>
                )}
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
